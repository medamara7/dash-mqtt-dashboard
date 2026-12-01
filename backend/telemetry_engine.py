import threading
import time
import json
import joblib
import pickle
import warnings
import numpy as np
from datetime import datetime

# Cleanly suppress Scikit-Learn feature names UserWarning without requiring pandas
warnings.filterwarnings("ignore", category=UserWarning)

from backend.feature_pipeline import pipeline_instance
from backend.models import db, Alert

class TelemetryEngine(threading.Thread):
    def __init__(self, socketio, app, model_path='/home/mohamed-amara/talan-ml-detection/model/mqtt_detector.pkl'):
        super().__init__()
        self.daemon = True
        self.socketio = socketio
        self.app = app
        self.model_path = model_path
        self.model = None
        self.running = True
        self.load_model()

    def load_model(self):
        try:
            print(f"[TelemetryEngine] Loading ML model from {self.model_path} via joblib...")
            self.model = joblib.load(self.model_path)
            print("[TelemetryEngine] Model loaded successfully.")
        except Exception as e:
            print(f"[TelemetryEngine] Joblib error: {e}. Trying pickle...")
            try:
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                print("[TelemetryEngine] Model loaded via pickle.")
            except Exception as e2:
                print(f"[TelemetryEngine] Failed to load model: {e2}. Engine will run with rule-based fallback.")
                self.model = None

    def evaluate_threat(self, feature_dict, feature_vector):
        """
        Runs ML prediction with 12 features and applies the exact 3 ML Heuristic Noise Filters.
        """
        raw_pred = "NORMAL"
        confidence = 99.0

        if self.model:
            try:
                # Reshape 12 feature vector into 2D array
                X = np.array([feature_vector], dtype=float)
                pred_val = self.model.predict(X)[0]
                raw_pred = str(pred_val).upper()

                if hasattr(self.model, 'predict_proba'):
                    probs = self.model.predict_proba(X)[0]
                    confidence = float(np.max(probs) * 100.0)
            except Exception as e:
                msgs_sec = feature_dict.get('messages_per_second', 0)
                auth_fails = feature_dict.get('auth_failures_per_second', 0)
                if msgs_sec > 100:
                    raw_pred = "DDOS"
                    confidence = 95.0
                elif auth_fails > 5:
                    raw_pred = "BRUTEFORCE"
                    confidence = 94.0
                else:
                    raw_pred = "NORMAL"
                    confidence = 99.0

        final_pred = raw_pred
        final_conf = confidence
        heuristic_applied = None

        # ----------------------------------------------------
        # ML HEURISTIC NOISE FILTERS
        # ----------------------------------------------------

        # 1. DDoS Guard: If raw prediction is "DDOS" but msgs_per_sec < 5.0, override to "NORMAL"
        msgs_per_sec = feature_dict.get('messages_per_second', 0.0)
        if raw_pred == "DDOS" and msgs_per_sec < 5.0:
            final_pred = "NORMAL"
            final_conf = 98.5
            heuristic_applied = "DDoS Guard (msgs_per_sec < 5.0)"

        # 2. Brute Force Guard: If raw prediction is "BRUTEFORCE" but auth_failures_per_sec <= 1.0, override to "NORMAL"
        auth_fails_per_sec = feature_dict.get('auth_failures_per_second', 0.0)
        if raw_pred == "BRUTEFORCE" and auth_fails_per_sec <= 1.0:
            final_pred = "NORMAL"
            final_conf = 98.5
            heuristic_applied = "Brute Force Guard (auth_failures_per_sec <= 1.0)"

        # 3. Idle Guard: If msgs_per_sec == 0, auth_failures_per_sec == 0, and client_change == 0, force "NORMAL" at 100%
        client_change = feature_dict.get('client_count_change', 0.0)
        if msgs_per_sec == 0.0 and auth_fails_per_sec == 0.0 and client_change == 0.0:
            final_pred = "NORMAL"
            final_conf = 100.0
            heuristic_applied = "Idle Guard (0 traffic & 0 failures)"

        return final_pred, final_conf, heuristic_applied

    def run(self):
        print("[TelemetryEngine] Telemetry Engine background loop started.")
        while self.running:
            time.sleep(1.0)
            try:
                feature_dict, feature_vector = pipeline_instance.compute_features()
                attack_type, confidence, heuristic_note = self.evaluate_threat(feature_dict, feature_vector)

                timestamp_iso = datetime.utcnow().isoformat() + 'Z'

                telemetry_payload = {
                    'timestamp': timestamp_iso,
                    'status': 'ATTACK_DETECTED' if attack_type != 'NORMAL' else 'SYSTEM_HEALTHY',
                    'attack_type': attack_type,
                    'confidence': round(confidence, 2),
                    'heuristic_note': heuristic_note,
                    'metrics': feature_dict
                }

                self.socketio.emit('telemetry_update', telemetry_payload)

                if attack_type != 'NORMAL':
                    with self.app.app_context():
                        new_alert = Alert(
                            timestamp=datetime.utcnow(),
                            attack_type=attack_type,
                            confidence=round(confidence, 2),
                            message_rate=round(feature_dict.get('messages_per_second', 0.0), 2),
                            auth_fail_rate=round(feature_dict.get('auth_failures_per_second', 0.0), 2),
                            features_json=json.dumps(feature_dict)
                        )
                        db.session.add(new_alert)
                        db.session.commit()

                        alert_dict = new_alert.to_dict()
                        self.socketio.emit('new_alert', alert_dict)
                        print(f"[TelemetryEngine] ALERT DETECTED & SAVED: {attack_type} ({confidence:.1f}% confidence)")

            except Exception as e:
                print(f"[TelemetryEngine] Loop exception: {e}")

    def stop(self):
        self.running = False

def start_telemetry_engine(socketio, app, model_path='/home/mohamed-amara/talan-ml-detection/model/mqtt_detector.pkl'):
    engine = TelemetryEngine(socketio=socketio, app=app, model_path=model_path)
    engine.start()
    return engine
