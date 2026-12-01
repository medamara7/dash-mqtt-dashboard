import threading
import time
import paho.mqtt.client as mqtt
from backend.config import Config
from backend.feature_pipeline import pipeline_instance

class MqttWorker(threading.Thread):
    def __init__(self, host=None, port=None, username=None, password=None, keepalive=None):
        super().__init__()
        self.daemon = True
        self.host = host or Config.MQTT_BROKER_HOST
        self.port = port or Config.MQTT_BROKER_PORT
        self.username = username or Config.MQTT_USER
        self.password = password or Config.MQTT_PASSWORD
        self.keepalive = keepalive or Config.MQTT_KEEPALIVE
        self.running = True
        self.client = None

    def on_connect(self, client, userdata, flags, rc, properties=None):
        rc_val = getattr(rc, 'value', rc)
        print(f"[MQTTWorker] Connected to MQTT broker at {self.host}:{self.port} as '{self.username}' (rc={rc_val})")
        if rc_val == 0:
            # Subscribe to sensors topic and the 3 specific $SYS topics as in livemon3.py
            client.subscribe([
                ("sensors/#", 0),
                ("$SYS/broker/clients/connected", 0),
                ("$SYS/broker/messages/received", 0),
                ("$SYS/broker/bytes/received", 0)
            ])
            print("[MQTTWorker] Subscribed to 'sensors/#' and '$SYS/broker/#' topics.")
        else:
            print(f"[MQTTWorker] Broker connection failed with return code {rc_val}")

    def on_message(self, client, userdata, msg):
        topic = msg.topic
        payload = msg.payload
        payload_len = len(payload)

        try:
            if topic.startswith('$SYS/'):
                if topic == '$SYS/broker/clients/connected':
                    try:
                        val = int(payload.decode('utf-8').strip())
                        pipeline_instance.update_connected_clients(val)
                    except (ValueError, UnicodeDecodeError):
                        pass
                elif topic == '$SYS/broker/messages/received':
                    try:
                        val = int(payload.decode('utf-8').strip())
                        pipeline_instance.update_sys_messages(val)
                    except (ValueError, UnicodeDecodeError):
                        pass
                elif topic == '$SYS/broker/bytes/received':
                    try:
                        val = int(payload.decode('utf-8').strip())
                        pipeline_instance.update_sys_bytes(val)
                    except (ValueError, UnicodeDecodeError):
                        pass
            else:
                # Application topic (sensors/#)
                pipeline_instance.record_app_message(size_bytes=payload_len)
        except Exception as e:
            pass

    def run(self):
        client_id = f"talan_soc_listener_{int(time.time())}"
        try:
            self.client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
        except AttributeError:
            self.client = mqtt.Client(client_id=client_id)

        if self.username and self.password:
            self.client.username_pw_set(self.username, self.password)

        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message

        while self.running:
            try:
                print(f"[MQTTWorker] Connecting to broker at {self.host}:{self.port} (user={self.username})...")
                self.client.connect(self.host, self.port, self.keepalive)
                self.client.loop_forever()
            except Exception as e:
                print(f"[MQTTWorker] Connection error: {e}. Retrying in 5 seconds...")
                time.sleep(5)

    def stop(self):
        self.running = False
        if self.client:
            self.client.disconnect()

def start_mqtt_worker(host=None, port=None, username=None, password=None):
    worker = MqttWorker(host=host, port=port, username=username, password=password)
    worker.start()
    return worker
