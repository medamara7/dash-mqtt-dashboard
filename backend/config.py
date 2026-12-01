import os
from dotenv import load_dotenv

# Load environment variables from .env file if available
env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../.env'))
if os.path.exists(env_path):
    load_dotenv(env_path)

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'talan-mqtt-soc-secret-key-2026')
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:////home/mohamed-amara/dash/backend/app.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    MODEL_PATH = os.environ.get('MODEL_PATH', '/home/mohamed-amara/talan-ml-detection/model/mqtt_detector.pkl')
    SCHEMA_PATH = os.environ.get('SCHEMA_PATH', '/home/mohamed-amara/talan-ml-detection/model/feature_names.pkl')

    MQTT_BROKER_HOST = os.environ.get('MQTT_BROKER_HOST', '192.168.1.200')
    MQTT_BROKER_PORT = int(os.environ.get('MQTT_BROKER_PORT', 1883))
    MQTT_USER = os.environ.get('MQTT_USER', 'ml_monitor')
    MQTT_PASSWORD = os.environ.get('MQTT_PASSWORD', 'ML_Monitor_Secure_2026!')
    MQTT_KEEPALIVE = int(os.environ.get('MQTT_KEEPALIVE', 60))

    DOCKER_CONTAINER_NAME = os.environ.get('DOCKER_CONTAINER_NAME', 'mosquitto-server')
    LOG_FILE_PATH = os.environ.get('LOG_FILE_PATH', '/mosquitto/log/mosquitto.log')

    FEATURE_NAMES = [
        'messages_per_second',
        'messages_per_minute',
        'payload_size',
        'connected_clients',
        'client_count_change',
        'client_change_per_second',
        'sys_messages_change',
        'sys_messages_per_second',
        'sys_bytes_change',
        'sys_bytes_per_second',
        'auth_attempts_per_second',
        'auth_failures_per_second'
    ]
