from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Alert(db.Model):
    __tablename__ = 'alerts'

    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    attack_type = db.Column(db.String(50), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    message_rate = db.Column(db.Float, nullable=False)
    auth_fail_rate = db.Column(db.Float, nullable=False)
    features_json = db.Column(db.Text, nullable=False)

    reports = db.relationship('Report', backref='alert', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'timestamp': self.timestamp.isoformat() + 'Z',
            'attack_type': self.attack_type,
            'confidence': round(self.confidence, 2),
            'message_rate': round(self.message_rate, 2),
            'auth_fail_rate': round(self.auth_fail_rate, 2),
            'features': json.loads(self.features_json) if self.features_json else {},
            'has_report': len(self.reports) > 0
        }

class Report(db.Model):
    __tablename__ = 'reports'

    id = db.Column(db.Integer, primary_key=True)
    alert_id = db.Column(db.Integer, db.ForeignKey('alerts.id'), nullable=False)
    ai_content = db.Column(db.Text, nullable=False)
    pdf_path = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'alert_id': self.alert_id,
            'ai_content': self.ai_content,
            'pdf_path': self.pdf_path,
            'created_at': self.created_at.isoformat() + 'Z',
            'alert': self.alert.to_dict() if self.alert else None
        }

class ModelMetrics(db.Model):
    __tablename__ = 'model_metrics'

    id = db.Column(db.Integer, primary_key=True)
    accuracy = db.Column(db.Float, default=95.47)
    precision = db.Column(db.Float, default=98.44)
    recall = db.Column(db.Float, default=92.21)
    f1_score = db.Column(db.Float, default=95.23)
    confusion_matrix = db.Column(db.Text, nullable=False)
    feature_importance = db.Column(db.Text, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'accuracy': self.accuracy,
            'precision': self.precision,
            'recall': self.recall,
            'f1_score': self.f1_score,
            'confusion_matrix': json.loads(self.confusion_matrix) if self.confusion_matrix else {},
            'feature_importance': json.loads(self.feature_importance) if self.feature_importance else {}
        }

class Device(db.Model):
    __tablename__ = 'devices'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    ip_address = db.Column(db.String(50), nullable=False)
    topics = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(20), default='ONLINE')
    last_seen = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'ip_address': self.ip_address,
            'topics': self.topics,
            'status': self.status,
            'last_seen': self.last_seen.isoformat() + 'Z' if self.last_seen else None
        }
