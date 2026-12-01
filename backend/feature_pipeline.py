import time
import threading
from collections import deque

class FeaturePipeline:
    def __init__(self):
        self.lock = threading.Lock()

        # Timestamps of app messages in last 60 seconds
        self.app_msg_timestamps = deque()
        self.app_msg_sizes = deque()

        # Dynamic telemetry counters (accumulated over current 1-second interval)
        self.current_app_msgs_1s = 0
        self.current_payload_bytes_1s = 0
        self.auth_attempts_1s = 0
        self.auth_failures_1s = 0

        # $SYS Broker Topic values
        self.connected_clients = 0
        self.last_connected_clients = 0

        self.raw_sys_messages = 0
        self.last_raw_sys_messages = 0

        self.raw_sys_bytes = 0
        self.last_raw_sys_bytes = 0

        # Computed features state snapshot
        self.last_computed_features = {
            'messages_per_second': 0.0,
            'messages_per_minute': 0.0,
            'payload_size': 0.0,
            'connected_clients': 0.0,
            'client_count_change': 0.0,
            'client_change_per_second': 0.0,
            'sys_messages_change': 0.0,
            'sys_messages_per_second': 0.0,
            'sys_bytes_change': 0.0,
            'sys_bytes_per_second': 0.0,
            'auth_attempts_per_second': 0.0,
            'auth_failures_per_second': 0.0
        }

        # Warmup flag to discard initial Mosquitto retained message burst
        self.is_warmup = True

        # Simulated attack override state
        self.simulation_mode = None  # None, "DDOS", "BRUTEFORCE", "PORT_SCAN"
        self.simulation_end_time = 0

    def record_app_message(self, size_bytes=0):
        with self.lock:
            now = time.time()
            self.app_msg_timestamps.append(now)
            self.app_msg_sizes.append((now, size_bytes))
            self.current_app_msgs_1s += 1
            self.current_payload_bytes_1s += size_bytes

    def record_auth_attempt(self):
        with self.lock:
            self.auth_attempts_1s += 1

    def record_auth_failure(self):
        with self.lock:
            self.auth_attempts_1s += 1
            self.auth_failures_1s += 1

    def update_connected_clients(self, count):
        with self.lock:
            self.connected_clients = max(0, count)

    def update_sys_messages(self, total_msgs):
        with self.lock:
            self.raw_sys_messages = max(0, total_msgs)

    def update_sys_bytes(self, total_bytes):
        with self.lock:
            self.raw_sys_bytes = max(0, total_bytes)

    def trigger_attack_simulation(self, attack_type, duration_seconds=10):
        with self.lock:
            self.simulation_mode = attack_type
            self.simulation_end_time = time.time() + duration_seconds

    def compute_features(self):
        """
        Computes 12 features over the 1-second interval and resets window counters.
        Returns a dict of feature names -> values, and a list of 12 floats in exact schema order.
        """
        with self.lock:
            now = time.time()

            # Discard initial connection/subscription retained message burst on startup
            if self.is_warmup:
                self.current_app_msgs_1s = 0
                self.current_payload_bytes_1s = 0
                self.auth_attempts_1s = 0
                self.auth_failures_1s = 0
                self.last_connected_clients = self.connected_clients
                self.last_raw_sys_messages = self.raw_sys_messages
                self.last_raw_sys_bytes = self.raw_sys_bytes
                self.is_warmup = False

            # Check if attack simulation active
            if self.simulation_mode and now > self.simulation_end_time:
                self.simulation_mode = None

            # Clean up old timestamps (> 60 seconds)
            cutoff = now - 60.0
            while self.app_msg_timestamps and self.app_msg_timestamps[0] < cutoff:
                self.app_msg_timestamps.popleft()
            while self.app_msg_sizes and self.app_msg_sizes[0][0] < cutoff:
                self.app_msg_sizes.popleft()

            # Base calculations from 1-second window
            msgs_1s = float(self.current_app_msgs_1s)
            msgs_60s = float(len(self.app_msg_timestamps))

            avg_payload_size = 0.0
            if self.current_app_msgs_1s > 0:
                avg_payload_size = float(self.current_payload_bytes_1s) / float(self.current_app_msgs_1s)
            elif self.app_msg_sizes:
                recent_sizes = [sz for ts, sz in self.app_msg_sizes if ts >= now - 5.0]
                if recent_sizes:
                    avg_payload_size = float(sum(recent_sizes)) / float(len(recent_sizes))

            # Connected clients delta
            curr_clients = float(self.connected_clients)
            client_change = curr_clients - float(self.last_connected_clients)
            client_change_per_sec = abs(client_change)

            # Sys messages delta
            curr_sys_msgs = float(self.raw_sys_messages)
            if self.last_raw_sys_messages > 0 and curr_sys_msgs >= self.last_raw_sys_messages:
                sys_msgs_change = curr_sys_msgs - float(self.last_raw_sys_messages)
            else:
                sys_msgs_change = 0.0
            sys_msgs_per_sec = sys_msgs_change

            # Sys bytes delta
            curr_sys_bytes = float(self.raw_sys_bytes)
            if self.last_raw_sys_bytes > 0 and curr_sys_bytes >= self.last_raw_sys_bytes:
                sys_bytes_change = curr_sys_bytes - float(self.last_raw_sys_bytes)
            else:
                sys_bytes_change = 0.0
            sys_bytes_per_sec = sys_bytes_change

            # Auth rates
            auth_attempts_per_sec = float(self.auth_attempts_1s)
            auth_failures_per_sec = float(self.auth_failures_1s)

            # Apply simulation overrides if active for demonstration
            if self.simulation_mode == "DDOS":
                msgs_1s = max(msgs_1s, 450.0)
                msgs_60s = max(msgs_60s, 2400.0)
                avg_payload_size = max(avg_payload_size, 1024.0)
                sys_msgs_change = max(sys_msgs_change, 150.0)
                sys_msgs_per_sec = max(sys_msgs_per_sec, 150.0)
            elif self.simulation_mode == "BRUTEFORCE":
                auth_attempts_per_sec = max(auth_attempts_per_sec, 45.0)
                auth_failures_per_sec = max(auth_failures_per_sec, 42.0)
                client_change = max(client_change, 20.0)
                client_change_per_sec = max(client_change_per_sec, 20.0)
            elif self.simulation_mode == "PORT_SCAN":
                auth_attempts_per_sec = max(auth_attempts_per_sec, 15.0)
                client_change = max(client_change, 35.0)
                client_change_per_sec = max(client_change_per_sec, 35.0)
                msgs_1s = max(msgs_1s, 12.0)

            # Store computed features dict
            feature_dict = {
                'messages_per_second': msgs_1s,
                'messages_per_minute': msgs_60s,
                'payload_size': avg_payload_size,
                'connected_clients': curr_clients,
                'client_count_change': client_change,
                'client_change_per_second': client_change_per_sec,
                'sys_messages_change': sys_msgs_change,
                'sys_messages_per_second': sys_msgs_per_sec,
                'sys_bytes_change': sys_bytes_change,
                'sys_bytes_per_second': sys_bytes_per_sec,
                'auth_attempts_per_second': auth_attempts_per_sec,
                'auth_failures_per_second': auth_failures_per_sec
            }

            # Update history state for delta calculation
            self.last_connected_clients = self.connected_clients
            if curr_sys_msgs > 0:
                self.last_raw_sys_messages = curr_sys_msgs
            if curr_sys_bytes > 0:
                self.last_raw_sys_bytes = curr_sys_bytes

            # Reset 1-second interval accumulators
            self.current_app_msgs_1s = 0
            self.current_payload_bytes_1s = 0
            self.auth_attempts_1s = 0
            self.auth_failures_1s = 0

            self.last_computed_features = feature_dict

            # Construct exact order schema array (12 elements)
            schema_order = [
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

            feature_vector = [feature_dict[name] for name in schema_order]
            return feature_dict, feature_vector

pipeline_instance = FeaturePipeline()
