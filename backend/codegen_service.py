import io
import zipfile
import re
from datetime import datetime

class CodeGenValidationError(Exception):
    pass

def validate_ip(ip_str):
    if not ip_str or not isinstance(ip_str, str):
        return False
    parts = ip_str.strip().split('.')
    if len(parts) != 4:
        return False
    for part in parts:
        if not part.isdigit() or not (0 <= int(part) <= 255):
            return False
    return True

def validate_port(port):
    try:
        val = int(port)
        return 1 <= val <= 65535
    except (ValueError, TypeError):
        return False


class IoTDeviceCodeGenerator:
    """Generates production-grade MQTT IoT device client code across Python, Node.js, Go, and Arduino C++."""

    @staticmethod
    def generate(config):
        device_name = config.get("device_name", "sensor-device").strip() or "sensor-device"
        broker_ip = config.get("broker_ip", "192.168.1.200").strip() or "192.168.1.200"
        broker_port = int(config.get("broker_port", 1883))
        
        raw_topics = config.get("topics", "sensors/temperature, sensors/humidity")
        if isinstance(raw_topics, list):
            topics = [t.strip() for t in raw_topics if t.strip()]
        else:
            topics = [t.strip() for t in str(raw_topics).split(',') if t.strip()]
        if not topics:
            topics = ["sensors/temperature"]

        frequency = float(config.get("frequency", 1.0))
        if frequency <= 0:
            frequency = 1.0

        payload_size = int(config.get("payload_size", 100))
        username = config.get("username", "talan_admin").strip()
        password = config.get("password", "SecurePass123!").strip()
        use_tls = bool(config.get("use_tls", False))
        language = config.get("language", "python").lower()

        if not username:
            raise CodeGenValidationError("Username is required for IoT device code generation.")
        if not password:
            raise CodeGenValidationError("Password is required for IoT device code generation.")
        if not validate_ip(broker_ip):
            raise CodeGenValidationError(f"Invalid Broker IP address: '{broker_ip}'")
        if not validate_port(broker_port):
            raise CodeGenValidationError(f"Invalid Broker Port: '{broker_port}'")

        generators = {
            "python": IoTDeviceCodeGenerator._generate_python,
            "nodejs": IoTDeviceCodeGenerator._generate_nodejs,
            "javascript": IoTDeviceCodeGenerator._generate_nodejs,
            "go": IoTDeviceCodeGenerator._generate_go,
            "golang": IoTDeviceCodeGenerator._generate_go,
            "arduino": IoTDeviceCodeGenerator._generate_arduino,
            "cpp": IoTDeviceCodeGenerator._generate_arduino,
        }

        gen_func = generators.get(language, IoTDeviceCodeGenerator._generate_python)
        return gen_func(
            device_name=device_name,
            broker_ip=broker_ip,
            broker_port=broker_port,
            topics=topics,
            frequency=frequency,
            payload_size=payload_size,
            username=username,
            password=password,
            use_tls=use_tls
        )

    @staticmethod
    def _generate_python(device_name, broker_ip, broker_port, topics, frequency, payload_size, username, password, use_tls):
        date_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        topics_repr = repr(topics)

        return f'''# Generated Production IoT Device Client (Python)
# Device Name: {device_name}
# Target Broker: {broker_ip}:{broker_port}
# Topics: {", ".join(topics)}
# Frequency: {frequency} Hz | Payload Size: {payload_size} bytes
# TLS Security: {"Enabled" if use_tls else "Disabled"}
# Generated Date: {date_str}

import paho.mqtt.client as mqtt
import json
import time
import logging
import random
import sys
from datetime import datetime

# Configure Enterprise Structured Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] (%(name)s) - %(message)s'
)
logger = logging.getLogger("{device_name}")


class IoTDevice:
    """Production IoT Client with automatic reconnects, payload formatting, and error handling."""

    def __init__(self, device_name, broker_ip, broker_port, username, password, use_tls=False):
        self.device_name = device_name
        self.broker_ip = broker_ip
        self.broker_port = broker_port
        self.username = username
        self.password = password
        self.use_tls = use_tls
        self.is_connected = False
        
        # Initialize Paho MQTT Client
        self.client = mqtt.Client(client_id=f"{{self.device_name}}_{{int(time.time())}}")
        self.client.username_pw_set(self.username, self.password)

        if self.use_tls:
            logger.info("Enabling TLS security context for MQTT connection")
            self.client.tls_set()

        # Wire Event Callbacks
        self.client.on_connect = self.on_connect
        self.client.on_disconnect = self.on_disconnect
        self.client.on_message = self.on_message
        self.client.on_publish = self.on_publish

    def connect(self):
        """Establish connection to Mosquitto Broker with exponential backoff retry logic."""
        retry_delay = 2
        max_delay = 30
        
        while not self.is_connected:
            try:
                logger.info(f"Connecting to MQTT Broker at {{self.broker_ip}}:{{self.broker_port}}...")
                self.client.connect(self.broker_ip, self.broker_port, keepalive=60)
                self.client.loop_start()
                return True
            except Exception as e:
                logger.error(f"Connection failed: {{e}}. Retrying in {{retry_delay}} seconds...")
                time.sleep(retry_delay)
                retry_delay = min(retry_delay * 2, max_delay)

    def on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            self.is_connected = True
            logger.info(f"Successfully connected to broker. Device ID: {{self.device_name}}")
            for topic in {topics_repr}:
                client.subscribe(topic, qos=1)
                logger.info(f"Subscribed to topic: {{topic}}")
        else:
            self.is_connected = False
            logger.error(f"Failed to connect with return code: {{rc}}")

    def on_disconnect(self, client, userdata, rc):
        self.is_connected = False
        if rc != 0:
            logger.warning(f"Unexpected broker disconnection (code {{rc}}). Initiating auto-reconnect...")
            time.sleep(3)
            self.connect()

    def on_message(self, client, userdata, msg):
        try:
            payload = msg.payload.decode('utf-8')
            logger.info(f"Received message on '{{msg.topic}}': {{payload}}")
        except Exception as e:
            logger.error(f"Error parsing incoming message on {{msg.topic}}: {{e}}")

    def on_publish(self, client, userdata, mid):
        logger.debug(f"Message ID {{mid}} successfully published.")

    def publish_sensor_data(self, topic, raw_val, target_size={payload_size}):
        if not self.is_connected:
            logger.warning("Attempted publish while client is disconnected.")
            return False

        telemetry = {{
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "device_id": self.device_name,
            "sensor_value": round(raw_val, 2),
            "status": "OPERATIONAL",
            "padding": ""
        }}

        json_str = json.dumps(telemetry)
        current_len = len(json_str.encode('utf-8'))
        if current_len < target_size:
            pad_needed = target_size - current_len - 10
            if pad_needed > 0:
                telemetry["padding"] = "X" * pad_needed

        payload = json.dumps(telemetry)
        result = self.client.publish(topic, payload, qos=1)
        if result.rc == mqtt.MQTT_ERR_SUCCESS:
            logger.info(f"Published {{len(payload.encode('utf-8'))}} bytes to '{{topic}}'")
            return True
        else:
            logger.error(f"Failed to publish to '{{topic}}', error code: {{result.rc}}")
            return False


if __name__ == "__main__":
    device = IoTDevice(
        device_name="{device_name}",
        broker_ip="{broker_ip}",
        broker_port={broker_port},
        username="{username}",
        password="{password}",
        use_tls={use_tls}
    )

    device.connect()
    interval = 1.0 / {frequency}
    logger.info(f"Starting continuous telemetry loop at {frequency} Hz (Interval: {{interval:.2f}}s)...")

    try:
        topic_list = {topics_repr}
        simulated_value = 24.5
        while True:
            simulated_value += random.uniform(-0.5, 0.5)
            for t in topic_list:
                device.publish_sensor_data(t, simulated_value)
            time.sleep(interval)
    except KeyboardInterrupt:
        logger.info("Shutdown requested. Terminating IoT client...")
        device.client.loop_stop()
        device.client.disconnect()
        sys.exit(0)
'''

    @staticmethod
    def _generate_nodejs(device_name, broker_ip, broker_port, topics, frequency, payload_size, username, password, use_tls):
        date_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        protocol = "mqtts" if use_tls else "mqtt"
        topics_json = str(topics).replace("'", '"')

        return f'''// Generated Production IoT Device Client (Node.js)
// Device Name: {device_name}
// Broker: {protocol}://{broker_ip}:{broker_port}
// Topics: {", ".join(topics)}
// Frequency: {frequency} Hz | Target Payload: {payload_size} bytes
// Generated Date: {date_str}

const mqtt = require('mqtt');

const CONFIG = {{
  deviceName: '{device_name}',
  brokerUrl: '{protocol}://{broker_ip}:{broker_port}',
  options: {{
    clientId: `{device_name}_${{Math.floor(Math.random() * 10000)}}`,
    username: '{username}',
    password: '{password}',
    keepalive: 60,
    reconnectPeriod: 3000,
    connectTimeout: 30000,
    rejectUnauthorized: false
  }},
  topics: {topics_json},
  frequencyHz: {frequency},
  targetPayloadBytes: {payload_size}
}};

console.log(`[INIT] Starting IoT Device Client: ${{CONFIG.deviceName}}`);

const client = mqtt.connect(CONFIG.brokerUrl, CONFIG.options);

client.on('connect', () => {{
  console.log(`[CONNECTED] Broker at ${{CONFIG.brokerUrl}} connected successfully.`);
  
  CONFIG.topics.forEach((topic) => {{
    client.subscribe(topic, {{ qos: 1 }}, (err) => {{
      if (err) {{
        console.error(`[ERROR] Failed to subscribe to ${{topic}}`, err);
      }} else {{
        console.log(`[SUBSCRIBED] Subscribed to topic: ${{topic}}`);
      }}
    }});
  }});

  startTelemetryLoop();
}});

client.on('message', (topic, message) => {{
  console.log(`[MESSAGE RECEIVED] Topic: ${{topic}} | Payload: ${{message.toString()}}`);
}});

client.on('reconnect', () => {{
  console.warn(`[RECONNECTING] Connection lost. Attempting auto-reconnect to Mosquitto...`);
}});

client.on('error', (err) => {{
  console.error(`[CLIENT ERROR] MQTT Error:`, err.message);
}});

let intervalHandle = null;

function startTelemetryLoop() {{
  if (intervalHandle) clearInterval(intervalHandle);
  const intervalMs = Math.round(1000 / CONFIG.frequencyHz);
  console.log(`[TELEMETRY] Publishing loop started at ${{CONFIG.frequencyHz}} Hz`);

  let val = 22.0;

  intervalHandle = setInterval(() => {{
    val += (Math.random() - 0.5);

    CONFIG.topics.forEach((topic) => {{
      const telemetryObj = {{
        timestamp: new Date().toISOString(),
        device_name: CONFIG.deviceName,
        sensor_value: parseFloat(val.toFixed(2)),
        status: "OPERATIONAL",
        padding: ""
      }};

      let payloadStr = JSON.stringify(telemetryObj);
      if (Buffer.byteLength(payloadStr, 'utf8') < CONFIG.targetPayloadBytes) {{
        const padLen = CONFIG.targetPayloadBytes - Buffer.byteLength(payloadStr, 'utf8') - 10;
        if (padLen > 0) {{
          telemetryObj.padding = "X".repeat(padLen);
          payloadStr = JSON.stringify(telemetryObj);
        }}
      }}

      client.publish(topic, payloadStr, {{ qos: 1 }}, (err) => {{
        if (err) {{
          console.error(`[PUBLISH ERROR] Failed to publish to ${{topic}}:`, err.message);
        }} else {{
          console.log(`[PUBLISHED] Topic: ${{topic}} | Size: ${{Buffer.byteLength(payloadStr, 'utf8')}} bytes`);
        }}
      }});
    }});
  }}, intervalMs);
}}

process.on('SIGINT', () => {{
  console.log('\\n[SHUTDOWN] Terminating MQTT device connection...');
  if (intervalHandle) clearInterval(intervalHandle);
  client.end(false, () => {{
    console.log('[SHUTDOWN] Client gracefully disconnected.');
    process.exit(0);
  }});
}});
'''

    @staticmethod
    def _generate_go(device_name, broker_ip, broker_port, topics, frequency, payload_size, username, password, use_tls):
        date_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        protocol = "ssl" if use_tls else "tcp"
        topics_go = "[]string{" + ", ".join([f'"{t}"' for t in topics]) + "}"

        return f'''// Generated Production IoT Device Client (Golang)
// Device: {device_name} | Broker: {protocol}://{broker_ip}:{broker_port}
// Topics: {", ".join(topics)} | Freq: {frequency} Hz | Target: {payload_size} bytes
// Date: {date_str}

package main

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	MQTT "github.com/eclipse/paho.mqtt.golang"
)

type TelemetryPayload struct {{
	Timestamp   string  `json:"timestamp"`
	DeviceName  string  `json:"device_name"`
	SensorValue float64 `json:"sensor_value"`
	Status      string  `json:"status"`
	Padding     string  `json:"padding"`
}}

func main() {{
	brokerURI := fmt.Sprintf("{protocol}://{broker_ip}:{broker_port}")
	deviceID := fmt.Sprintf("{device_name}_%d", time.Now().Unix())
	topics := {topics_go}

	log.Printf("[INIT] Starting Go IoT Client: %s connecting to %s", deviceID, brokerURI)

	opts := MQTT.NewClientOptions()
	opts.AddBroker(brokerURI)
	opts.SetClientID(deviceID)
	opts.SetUsername("{username}")
	opts.SetPassword("{password}")
	opts.SetAutoReconnect(true)
	opts.SetMaxReconnectInterval(10 * time.Second)
	opts.SetKeepAlive(60 * time.Second)

	opts.OnConnect = func(c MQTT.Client) {{
		log.Printf("[CONNECTED] MQTT Connection established.")
		for _, topic := range topics {{
			if token := c.Subscribe(topic, 1, nil); token.Wait() && token.Error() != nil {{
				log.Printf("[ERROR] Subscription failed for %s: %v", topic, token.Error())
			}} else {{
				log.Printf("[SUBSCRIBED] Topic: %s", topic)
			}}
		}}
	}}

	opts.OnConnectionLost = func(c MQTT.Client, err error) {{
		log.Printf("[WARNING] Connection lost: %v. Reconnecting automatically...", err)
	}}

	client := MQTT.NewClient(opts)
	if token := client.Connect(); token.Wait() && token.Error() != nil {{
		log.Fatalf("[FATAL] Initial connection failed: %v", token.Error())
	}}

	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)

	tickerInterval := time.Duration(float64(time.Second) / {frequency})
	ticker := time.NewTicker(tickerInterval)
	defer ticker.Stop()

	sensorVal := 25.0

	for {{
		select {{
		case <-ticker.C:
			sensorVal += (rand.Float64() - 0.5)
			for _, topic := range topics {{
				payload := TelemetryPayload{{
					Timestamp:   time.Now().Format(time.RFC3339),
					DeviceName:  "{device_name}",
					SensorValue: float64(int(sensorVal*100)) / 100.0,
					Status:      "OPERATIONAL",
				}}

				jsonBytes, _ := json.Marshal(payload)
				if len(jsonBytes) < {payload_size} {{
					padBytes := {payload_size} - len(jsonBytes) - 15
					if padBytes > 0 {{
						payload.Padding = strings.Repeat("X", padBytes)
						jsonBytes, _ = json.Marshal(payload)
					}}
				}}

				token := client.Publish(topic, 1, false, jsonBytes)
				token.Wait()
				log.Printf("[PUBLISHED] Topic: %s | Size: %d bytes", topic, len(jsonBytes))
			}}
		case <-sigChan:
			log.Println("[SHUTDOWN] Terminating client...")
			client.Disconnect(250)
			return
		}}
	}}
}}
'''

    @staticmethod
    def _generate_arduino(device_name, broker_ip, broker_port, topics, frequency, payload_size, username, password, use_tls):
        date_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        first_topic = topics[0]
        interval_ms = int(1000 / frequency)

        return f'''/*
 * Generated Production IoT Device Client (Arduino C++ / ESP32)
 * Device Name: {device_name}
 * Broker: {broker_ip}:{broker_port}
 * Topic: {first_topic}
 * Frequency: {frequency} Hz (Interval: {interval_ms} ms)
 * Generated Date: {date_str}
 *
 * Required Libraries:
 *  - PubSubClient by Nick O'Leary
 *  - ArduinoJson by Benoit Blanchon
 */

#include <WiFi.h>          // Use <ESP8266WiFi.h> for ESP8266
#include <PubSubClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// MQTT Broker Credentials
const char* MQTT_BROKER   = "{broker_ip}";
const int   MQTT_PORT     = {broker_port};
const char* MQTT_USER     = "{username}";
const char* MQTT_PASS     = "{password}";
const char* DEVICE_NAME   = "{device_name}";
const char* TOPIC_PUB     = "{first_topic}";

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMsgTime = 0;
const long intervalMs = {interval_ms};
float simulatedTemp = 23.5;

void setup_wifi() {{
  delay(10);
  Serial.println();
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {{
    delay(500);
    Serial.print(".");
  }}

  Serial.println("\\nWiFi Connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}}

void reconnect() {{
  while (!client.connected()) {{
    Serial.print("Connecting to MQTT Broker ");
    Serial.print(MQTT_BROKER);
    Serial.print("...");

    String clientId = String(DEVICE_NAME) + "-" + String(random(0xffff), HEX);

    if (client.connect(clientId.c_str(), MQTT_USER, MQTT_PASS)) {{
      Serial.println("CONNECTED!");
      client.subscribe(TOPIC_PUB);
    }} else {{
      Serial.print("Failed, rc=");
      Serial.print(client.state());
      Serial.println(" Retrying in 5 seconds...");
      delay(5000);
    }}
  }}
}}

void callback(char* topic, byte* message, unsigned int length) {{
  Serial.print("Message arrived on [");
  Serial.print(topic);
  Serial.print("]: ");
  for (int i = 0; i < length; i++) {{
    Serial.print((char)message[i]);
  }}
  Serial.println();
}}

void setup() {{
  Serial.begin(115200);
  setup_wifi();
  client.setServer(MQTT_BROKER, MQTT_PORT);
  client.setCallback(callback);
}}

void loop() {{
  if (!client.connected()) {{
    reconnect();
  }}
  client.loop();

  unsigned long now = millis();
  if (now - lastMsgTime > intervalMs) {{
    lastMsgTime = now;
    simulatedTemp += (random(-50, 50) / 100.0);

    StaticJsonDocument<256> doc;
    doc["device_name"] = DEVICE_NAME;
    doc["temperature"] = simulatedTemp;
    doc["status"] = "OPERATIONAL";
    doc["timestamp"] = now;

    char buffer[256];
    serializeJson(doc, buffer);

    Serial.print("Publishing to ");
    Serial.print(TOPIC_PUB);
    Serial.print(": ");
    Serial.println(buffer);

    client.publish(TOPIC_PUB, buffer);
  }}
}}
'''


class DockerSetupGenerator:
    """Generates complete Docker Mosquitto deployment setup including docker-compose, mosquitto.conf, acl, .env, and setup commands."""

    @staticmethod
    def generate(config):
        version = config.get("mosquitto_version", "2.0.18").strip() or "2.0.18"
        parent_interface = config.get("parent_interface", "wlo1").strip() or "wlo1"
        subnet = config.get("subnet", "192.168.1.0/24").strip() or "192.168.1.0/24"
        network_type = config.get("network_type", "bridge").lower().strip()
        container_name = config.get("container_name", "mosquitto-server").strip() or "mosquitto-server"
        broker_ip = config.get("broker_ip", "192.168.1.200").strip() or "192.168.1.200"
        
        acl_rules = config.get("acl_rules", [
            {"user": "talan_admin", "permission": "readwrite", "topic": "#"},
            {"user": "sensor_publisher", "permission": "write", "topic": "sensors/+"},
            {"user": "dashboard_subscriber", "permission": "read", "topic": "sensors/#"}
        ])
        tls_enable = bool(config.get("tls_enable", False))

        if not validate_ip(broker_ip):
            raise CodeGenValidationError(f"Invalid Broker IP: '{broker_ip}'")

        # 1. docker-compose.yml
        compose_content = DockerSetupGenerator._generate_compose(
            version=version,
            container_name=container_name,
            broker_ip=broker_ip,
            network_type=network_type,
            parent_interface=parent_interface,
            subnet=subnet,
            tls_enable=tls_enable
        )

        # 2. mosquitto.conf
        conf_content = DockerSetupGenerator._generate_conf(tls_enable=tls_enable)

        # 3. mosquitto.acl
        acl_content = DockerSetupGenerator._generate_acl(acl_rules)

        # 4. .env
        env_content = DockerSetupGenerator._generate_env(
            version=version,
            container_name=container_name,
            broker_ip=broker_ip,
            parent_interface=parent_interface,
            subnet=subnet,
            network_type=network_type,
            tls_enable=tls_enable
        )

        # 5. CLI setup commands
        commands = DockerSetupGenerator._generate_commands(container_name=container_name)

        return {
            "docker_compose": compose_content,
            "mosquitto_conf": conf_content,
            "acl": acl_content,
            "env": env_content,
            "commands": commands
        }

    @staticmethod
    def _generate_compose(version, container_name, broker_ip, network_type, parent_interface, subnet, tls_enable):
        network_name = "mosquitto_net"

        if network_type == "macvlan":
            network_block = f'''networks:
  {network_name}:
    driver: macvlan
    driver_opts:
      parent: {parent_interface}
    ipam:
      config:
        - subnet: {subnet}'''
        else: # bridge
            network_block = f'''networks:
  {network_name}:
    driver: bridge
    ipam:
      config:
        - subnet: {subnet}'''

        return f'''version: '3.8'

services:
  mosquitto:
    image: eclipse-mosquitto:{version}
    container_name: {container_name}
    restart: unless-stopped
    networks:
      {network_name}:
        ipv4_address: {broker_ip}
    ports:
      - "1883:1883"
      - "8883:8883"
      - "9001:9001"
    volumes:
      - ./config/mosquitto.conf:/mosquitto/config/mosquitto.conf
      - ./config/passwd:/mosquitto/config/passwd
      - ./config/mosquitto.acl:/mosquitto/config/mosquitto.acl
      - ./certs:/mosquitto/certs
      - ./data:/mosquitto/data
      - ./log:/mosquitto/log
    environment:
      - MOSQUITTO_VERSION={version}
      - TZ=UTC
    healthcheck:
      test: ["CMD", "mosquitto_sub", "-h", "localhost", "-p", "1883", "-t", "$SYS/broker/version", "-C", "1"]
      interval: 10s
      timeout: 5s
      retries: 3

{network_block}
'''

    @staticmethod
    def _generate_conf(tls_enable):
        conf = '''# Eclipse Mosquitto Broker Configuration
# Generated by TALAN Tunisia Security Operations Center

persistence true
persistence_location /mosquitto/data/

log_dest file /mosquitto/log/mosquitto.log
log_dest stdout
log_type error
log_type warning
log_type notice
log_type information
log_type subscribe
log_type unsubscribe
connection_messages true

allow_anonymous true
password_file /mosquitto/config/passwd
acl_file /mosquitto/config/mosquitto.acl

# Standard Plaintext MQTT Listener
listener 1883 0.0.0.0
protocol mqtt

# WebSockets Listener
listener 9001 0.0.0.0
protocol websockets
'''
        if tls_enable:
            conf += '''
# Encrypted MQTTS TLS Listener
listener 8883 0.0.0.0
cafile /mosquitto/certs/ca.crt
certfile /mosquitto/certs/server.crt
keyfile /mosquitto/certs/server.key
require_certificate false
'''
        return conf

    @staticmethod
    def _generate_acl(acl_rules):
        lines = [
            "# Mosquitto Access Control List (ACL) Configuration",
            "# Generated by TALAN Tunisia SOC Code Generator",
            ""
        ]

        if not acl_rules:
            lines.append("user talan_admin")
            lines.append("topic readwrite #")
        else:
            for rule in acl_rules:
                user = rule.get("user", "user").strip()
                perm = rule.get("permission", "readwrite").strip().lower()
                topic = rule.get("topic", "#").strip()
                lines.append(f"user {user}")
                lines.append(f"topic {perm} {topic}")
                lines.append("")

        return "\n".join(lines)

    @staticmethod
    def _generate_env(version, container_name, broker_ip, parent_interface, subnet, network_type, tls_enable):
        return f'''# Mosquitto Docker Environment Variables
MOSQUITTO_VERSION={version}
CONTAINER_NAME={container_name}
BROKER_IP={broker_ip}
PARENT_INTERFACE={parent_interface}
SUBNET={subnet}
NETWORK_TYPE={network_type}
TLS_ENABLE={"true" if tls_enable else "false"}
MQTT_PORT=1883
MQTTS_PORT=8883
WS_PORT=9001
'''

    @staticmethod
    def _generate_commands(container_name):
        return f'''# Step-by-Step Mosquitto Docker Deployment Commands

# 1. Create local configuration and data volume directories
mkdir -p config certs data log

# 2. Set proper directory permissions for Mosquitto user (UID 1883)
sudo chown -R 1883:1883 config certs data log

# 3. Create initial empty password file
touch config/passwd

# 4. (Optional) Create a password-protected user
# docker run --rm -v $(pwd)/config:/mosquitto/config eclipse-mosquitto:2.0 mosquitto_passwd -b /mosquitto/config/passwd talan_admin SecurePass123!

# 5. Start Mosquitto broker in background
docker-compose up -d

# 6. Verify container status and view real-time log stream
docker ps | grep {container_name}
docker logs -f {container_name}
'''

    @staticmethod
    def create_zip_bundle(config):
        """Creates an in-memory ZIP archive of the 4 Mosquitto configuration files."""
        res = DockerSetupGenerator.generate(config)
        
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
            zf.writestr('docker-compose.yml', res['docker_compose'])
            zf.writestr('mosquitto.conf', res['mosquitto_conf'])
            zf.writestr('mosquitto.acl', res['acl'])
            zf.writestr('.env', res['env'])
            zf.writestr('README_SETUP.md', res['commands'])

        buffer.seek(0)
        return buffer.getvalue()
