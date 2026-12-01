import os
import sys
import json

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from datetime import datetime
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_socketio import SocketIO

from backend.config import Config
from backend.models import db, Alert, ModelMetrics, Device, Report
from backend.log_tailer import start_log_tailer
from backend.mqtt_worker import start_mqtt_worker
from backend.telemetry_engine import start_telemetry_engine
from backend.simulate_attack import trigger_simulation
from backend.ai_report_service import ai_report_generator
from backend.pdf_service import build_pdf_report
from backend.codegen_service import IoTDeviceCodeGenerator, DockerSetupGenerator, CodeGenValidationError
import io

dist_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), '../frontend/dist'))
app = Flask(__name__, static_folder=dist_folder, static_url_path='')
app.config.from_object(Config)

CORS(app, resources={r"/api/*": {"origins": "*"}, r"/socket.io/*": {"origins": "*"}})
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

db.init_app(app)

def seed_database():
    with app.app_context():
        db.create_all()

        # Seed ModelMetrics if empty
        if not ModelMetrics.query.first():
            cm_data = {
                "labels": ["Normal", "Attack"],
                "matrix": [
                    [1420, 22],  # True Normal, False Positive
                    [48, 560]    # False Negative, True Attack
                ],
                "tn": 1420,
                "fp": 22,
                "fn": 48,
                "tp": 560
            }

            fi_data = [
                {"feature": "messages_per_second", "importance": 0.245},
                {"feature": "auth_failures_per_second", "importance": 0.198},
                {"feature": "sys_messages_per_second", "importance": 0.142},
                {"feature": "auth_attempts_per_second", "importance": 0.115},
                {"feature": "payload_size", "importance": 0.089},
                {"feature": "client_change_per_second", "importance": 0.064},
                {"feature": "messages_per_minute", "importance": 0.048},
                {"feature": "sys_bytes_per_second", "importance": 0.035},
                {"feature": "connected_clients", "importance": 0.026},
                {"feature": "client_count_change", "importance": 0.018},
                {"feature": "sys_messages_change", "importance": 0.012},
                {"feature": "sys_bytes_change", "importance": 0.008}
            ]

            metrics = ModelMetrics(
                accuracy=95.47,
                precision=98.44,
                recall=92.21,
                f1_score=95.23,
                confusion_matrix=json.dumps(cm_data),
                feature_importance=json.dumps(fi_data)
            )
            db.session.add(metrics)

        # Seed default monitored IoT Devices if empty
        if not Device.query.first():
            devices = [
                Device(name="Smart Factory Gateway", ip_address="192.168.1.101", topics="factory/sensors/#, factory/telemetry/#", status="ONLINE", last_seen=datetime.utcnow()),
                Device(name="Environmental Sensor Node A1", ip_address="192.168.1.105", topics="env/temp, env/humidity", status="ONLINE", last_seen=datetime.utcnow()),
                Device(name="Industrial PLC Controller", ip_address="192.168.1.112", topics="plc/status, plc/commands", status="ONLINE", last_seen=datetime.utcnow()),
                Device(name="Edge Security Camera Hub", ip_address="192.168.1.130", topics="security/motion, security/status", status="WARNING", last_seen=datetime.utcnow())
            ]
            db.session.add_all(devices)

        # Seed sample historical alerts if empty
        if not Alert.query.first():
            sample_features = {
                'messages_per_second': 485.2,
                'messages_per_minute': 2510.0,
                'payload_size': 1024.0,
                'connected_clients': 15.0,
                'client_count_change': 2.0,
                'client_change_per_second': 2.0,
                'sys_messages_change': 150.0,
                'sys_messages_per_second': 150.0,
                'sys_bytes_change': 12400.0,
                'sys_bytes_per_second': 12400.0,
                'auth_attempts_per_second': 1.0,
                'auth_failures_per_second': 0.0
            }
            alert1 = Alert(
                timestamp=datetime.utcnow(),
                attack_type="DDOS",
                confidence=98.7,
                message_rate=485.2,
                auth_fail_rate=0.0,
                features_json=json.dumps(sample_features)
            )
            db.session.add(alert1)

        db.session.commit()

seed_database()

# Start background workers
log_tailer = start_log_tailer(
    container_name=app.config['DOCKER_CONTAINER_NAME'],
    log_path=app.config['LOG_FILE_PATH']
)
mqtt_worker = start_mqtt_worker(
    host=app.config['MQTT_BROKER_HOST'],
    port=app.config['MQTT_BROKER_PORT']
)
telemetry_engine = start_telemetry_engine(
    socketio=socketio,
    app=app,
    model_path=app.config['MODEL_PATH']
)

# REST API Endpoints

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'HEALTHY',
        'timestamp': datetime.utcnow().isoformat() + 'Z',
        'client': 'TALAN Tunisia',
        'system': 'Real-Time MQTT SOC Dashboard'
    })

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    attack_type = request.args.get('attack_type', None, type=str)

    query = Alert.query.order_by(Alert.timestamp.desc())

    if attack_type and attack_type.upper() != 'ALL':
        query = query.filter(Alert.attack_type == attack_type.upper())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'alerts': [alert.to_dict() for alert in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
        'per_page': pagination.per_page
    })

@app.route('/api/alerts/<int:alert_id>', methods=['GET'])
def get_alert_detail(alert_id):
    alert = Alert.query.get_or_404(alert_id)
    return jsonify(alert.to_dict())

@app.route('/api/model/metrics', methods=['GET'])
def get_model_metrics():
    metrics = ModelMetrics.query.first()
    if not metrics:
        return jsonify({'error': 'Metrics not found'}), 44
    return jsonify(metrics.to_dict())

@app.route('/api/devices', methods=['GET'])
def get_devices():
    devices = Device.query.order_by(Device.last_seen.desc()).all()
    return jsonify([d.to_dict() for d in devices])

@app.route('/api/devices', methods=['POST'])
def add_device():
    data = request.json or {}
    name = data.get('name')
    ip_address = data.get('ip_address')
    topics = data.get('topics', '#')
    status = data.get('status', 'ONLINE')

    if not name or not ip_address:
        return jsonify({'error': 'Name and IP address are required'}), 400

    new_device = Device(
        name=name,
        ip_address=ip_address,
        topics=topics,
        status=status,
        last_seen=datetime.utcnow()
    )
    db.session.add(new_device)
    db.session.commit()
    return jsonify(new_device.to_dict()), 201

@app.route('/api/simulate/attack', methods=['POST'])
def simulate_attack():
    data = request.json or {}
    attack_type = data.get('attack_type', 'DDOS')
    duration = data.get('duration', 10)

    res = trigger_simulation(attack_type, duration_seconds=duration)
    return jsonify(res)

# ----------------------------------------------------
# AI REPORTING SYSTEM & REPORTLAB PDF GENERATION ENDPOINTS
# ----------------------------------------------------

@app.route('/api/alerts/<int:alert_id>/report', methods=['POST'])
def generate_or_get_alert_report(alert_id):
    alert = Alert.query.get_or_404(alert_id)

    # Caching check: Check if report already generated for this alert
    existing_report = Report.query.filter_by(alert_id=alert_id).first()
    if existing_report:
        return jsonify(existing_report.to_dict())

    # Generate Markdown Report using Claude API / AI Synthesizer
    alert_dict = alert.to_dict()
    markdown_content = ai_report_generator.generate_report_markdown(alert_dict)

    # Store Report model record in database
    new_report = Report(
        alert_id=alert_id,
        ai_content=markdown_content,
        created_at=datetime.utcnow()
    )
    db.session.add(new_report)
    db.session.commit()

    return jsonify(new_report.to_dict()), 201

@app.route('/api/alerts/<int:alert_id>/pdf', methods=['GET'])
def download_alert_pdf(alert_id):
    alert = Alert.query.get_or_404(alert_id)

    report = Report.query.filter_by(alert_id=alert_id).first()
    if not report:
        # Auto-generate report if missing
        markdown_content = ai_report_generator.generate_report_markdown(alert.to_dict())
        report = Report(
            alert_id=alert_id,
            ai_content=markdown_content,
            created_at=datetime.utcnow()
        )
        db.session.add(report)
        db.session.commit()

    # Generate ReportLab PDF binary stream
    pdf_bytes = build_pdf_report(alert.to_dict(), report.ai_content)
    return send_file(
        io.BytesIO(pdf_bytes),
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'TALAN_Security_Incident_Report_Alert_{alert_id}.pdf'
    )

@app.route('/api/reports', methods=['GET'])
def get_reports():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    attack_type = request.args.get('attack_type', None, type=str)
    search = request.args.get('search', None, type=str)

    query = Report.query.join(Alert).order_by(Report.created_at.desc())

    if attack_type and attack_type.upper() != 'ALL':
        query = query.filter(Alert.attack_type == attack_type.upper())

    if search:
        query = query.filter(
            (Report.ai_content.ilike(f'%{search}%')) |
            (Alert.attack_type.ilike(f'%{search}%'))
        )

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'reports': [r.to_dict() for r in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
        'per_page': pagination.per_page
    })

@app.route('/api/reports/<int:report_id>', methods=['GET'])
def get_report_detail(report_id):
    report = Report.query.get_or_404(report_id)
    return jsonify(report.to_dict())

@app.route('/api/reports/<int:report_id>/pdf', methods=['GET'])
def download_report_pdf(report_id):
    report = Report.query.get_or_404(report_id)
    alert = report.alert
    pdf_bytes = build_pdf_report(alert.to_dict(), report.ai_content)
    return send_file(
        io.BytesIO(pdf_bytes),
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'TALAN_Security_Incident_Report_{report_id}.pdf'
    )

# ----------------------------------------------------
# CODE GENERATOR HUB API ENDPOINTS
# ----------------------------------------------------

@app.route('/api/codegen/device', methods=['POST'])
def generate_device_code():
    data = request.json or {}
    try:
        code = IoTDeviceCodeGenerator.generate(data)
        lang = data.get('language', 'python').lower()
        ext_map = {'python': 'py', 'nodejs': 'js', 'javascript': 'js', 'go': 'go', 'golang': 'go', 'arduino': 'ino', 'cpp': 'ino'}
        ext = ext_map.get(lang, 'py')
        device_name = data.get('device_name', 'sensor-device')

        return jsonify({
            'code': code,
            'language': lang,
            'filename': f'{device_name}.{ext}'
        })
    except CodeGenValidationError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Code generation failed: {str(e)}'}), 500

@app.route('/api/codegen/docker', methods=['POST'])
def generate_docker_setup():
    data = request.json or {}
    try:
        res = DockerSetupGenerator.generate(data)
        return jsonify(res)
    except CodeGenValidationError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Docker configuration generation failed: {str(e)}'}), 500

@app.route('/api/codegen/docker/download', methods=['POST'])
def download_docker_zip():
    data = request.json or {}
    try:
        zip_bytes = DockerSetupGenerator.create_zip_bundle(data)
        return send_file(
            io.BytesIO(zip_bytes),
            mimetype='application/zip',
            as_attachment=True,
            download_name='mosquitto_docker_bundle.zip'
        )
    except CodeGenValidationError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'ZIP bundle creation failed: {str(e)}'}), 500

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_file(os.path.join(app.static_folder, path))
    else:
        return send_file(os.path.join(app.static_folder, 'index.html'))

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    socketio.run(app, host='0.0.0.0', port=port, debug=False)
