import paho.mqtt.client as mqtt
import json
import random
import threading
import time
from datetime import datetime

# MQTT Broker info
host = "localhost"
port = 1883
topic = "mqtt-topic"

client = mqtt.Client(client_id="publisher")
client.connect(host, port)
client.loop_start()

num_sensors = 15
messages_per_second = 1  # slower for realism
stadium_width = 60
stadium_height = 100
max_speed = 9  # meters per second (realistic human max speed)

# Initialize sensor states
sensors_state = {}
for i in range(1, num_sensors + 1):
    sensors_state[f"sensor_{i:03d}"] = {
        "x": random.uniform(0, stadium_width),
        "y": random.uniform(0, stadium_height),
        "heart_rate": random.randint(60, 80),
        "vx": 0,
        "vy": 0,
    }

def sensor_thread(sensor_id):
    interval = 1 / messages_per_second
    state = sensors_state[sensor_id]

    while True:
        # Update velocity gradually
        state["vx"] += random.uniform(-1, 1)  # change in m/s
        state["vy"] += random.uniform(-1, 1)

        # Limit velocity to max_speed
        speed = (state["vx"]**2 + state["vy"]**2)**0.5
        if speed > max_speed:
            factor = max_speed / speed
            state["vx"] *= factor
            state["vy"] *= factor

        # Update position
        state["x"] += state["vx"] * interval
        state["y"] += state["vy"] * interval

        # Keep inside stadium
        state["x"] = max(0, min(state["x"], stadium_width-1))
        state["y"] = max(0, min(state["y"], stadium_height-1))

        # Update heart rate gradually
        state["heart_rate"] += random.randint(-2, 2)
        state["heart_rate"] = max(60, min(state["heart_rate"], 180))

        message = {
            "sensor_id": sensor_id,
            "x": round(state["x"], 2),
            "y": round(state["y"], 2),
            "heart_rate": state["heart_rate"],
            "timestamp": datetime.now().isoformat()
        }

        client.publish(topic, json.dumps(message))
        print(message)
        time.sleep(interval)

threads = []
for i in range(1, num_sensors + 1):
    sensor_id = f"sensor_{i:03d}"
    t = threading.Thread(target=sensor_thread, args=(sensor_id,))
    t.daemon = True
    t.start()
    threads.append(t)

try:
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("Publisher stopped")
    client.disconnect()
