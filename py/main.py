import sys, asyncio, json, pickle, math, os
from collections import deque
from datetime import datetime
from aiomqtt import Client as AsyncMQTTClient, Message as MQTTMessage
import websockets

if sys.platform.startswith("win") and sys.version_info >= (3,8):
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

# CONFIG
stadium_width, stadium_height = 60, 100
window_period = 3*60  # 3 minutes

mqtt_broker = "localhost"
mqtt_port = 1883
mqtt_topic = "mqtt-topic"

# Load players info
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "players.json"), "r") as f:
    players_sensors = json.load(f)

# HELPERS
def my_min(a,b): return b if a is None else a if b is None else min(a,b)
def my_max(a,b): return b if a is None else a if b is None else max(a,b)
def my_round(num, x, multiplier=1): return round(num*multiplier, x) if num is not None else None

# Monotonic deque
class MonoDeque:
    def __init__(self, type): self.deque, self.type = deque(), type
    def push(self, t,v):
        if self.type=="max":
            while self.deque and (self.deque[-1][1] is None or v>=self.deque[-1][1]): self.deque.pop()
        else:
            while self.deque and (self.deque[-1][1] is None or v<=self.deque[-1][1]): self.deque.pop()
        self.deque.append((t,v))
        while self.deque and (t-self.deque[0][0]).total_seconds()>window_period: self.deque.popleft()
    def top(self): return self.deque[0][1] if self.deque else None

# Player class
class Player:
    def __init__(self, player_id, age, width, height, weight, x, y, hr, time):
        self.id, self.age, self.width, self.height, self.weight = player_id, age, width, height, weight
        self.count, self.last_x, self.last_y, self.last_speed, self.last_acc, self.last_heart_rate = 1, x, y, None, None, hr
        self.last_time = time
        self.messages_times = deque([time])
        self.latest_positions = deque([(x,y)])
        self.latest_speeds, self.latest_accs, self.latest_heart_rates = deque([]), deque([]), deque([hr])
        self.sum_speeds = self.sum_accs = 0
        self.avg_speeds = self.avg_accs = None
        self.min_speed = self.max_speed = None
        self.min_acc = self.max_acc = None
        self.sum_heart_rates = hr
        self.avg_heart_rates = hr
        self.min_heart_rate = self.max_heart_rate = hr
        self.latest_sum_speeds = self.latest_sum_accs = 0
        self.latest_sum_heart_rates = hr
        self.latest_avg_speeds = self.latest_avg_accs = None
        self.latest_avg_heart_rates = hr
        self.monotonic_speeds_for_min = MonoDeque("min")
        self.monotonic_speeds_for_max = MonoDeque("max")
        self.monotonic_accs_for_min = MonoDeque("min")
        self.monotonic_accs_for_max = MonoDeque("max")
        self.monotonic_heart_rates_for_min = MonoDeque("min")
        self.monotonic_heart_rates_for_max = MonoDeque("max")
        self.monotonic_heart_rates_for_min.push(time, hr)
        self.monotonic_heart_rates_for_max.push(time, hr)
        self.latest_min_speed = self.latest_max_speed = None
        self.latest_min_acc = self.latest_max_acc = None
        self.latest_min_heart_rate = self.latest_max_heart_rate = hr

    def add_message(self, new_x, new_y, new_hr, new_time):
        self.count += 1
        dt = (new_time - self.last_time).total_seconds()
        if dt <= 0: return [], []
        delta_pos = math.sqrt((new_x-self.last_x)**2+(new_y-self.last_y)**2)
        new_speed = delta_pos/dt
        new_acc = ((new_speed-self.last_speed)/dt if self.last_speed is not None else None)

        # Update heart rate
        self.sum_heart_rates += new_hr
        self.avg_heart_rates = self.sum_heart_rates/self.count
        self.min_heart_rate = my_min(self.min_heart_rate, new_hr)
        self.max_heart_rate = my_max(self.max_heart_rate, new_hr)

        # Update speed
        self.sum_speeds += new_speed
        self.avg_speeds = self.sum_speeds/(self.count-1) if self.count>1 else new_speed
        self.min_speed = my_min(self.min_speed, new_speed)
        self.max_speed = my_max(self.max_speed, new_speed)

        # Update acceleration
        if new_acc is not None:
            self.sum_accs += new_acc
            self.avg_accs = self.sum_accs/(self.count-2) if self.count>2 else new_acc
            self.min_acc = my_min(self.min_acc,new_acc)
            self.max_acc = my_max(self.max_acc,new_acc)

        self.last_x, self.last_y, self.last_time, self.last_speed = new_x, new_y, new_time, new_speed
        if new_acc is not None: self.last_acc=new_acc
        self.last_heart_rate=new_hr

        # Latest 3 min window
        self.messages_times.append(new_time)
        self.latest_positions.append((new_x,new_y))
        self.latest_speeds.append(new_speed)
        self.latest_accs.append(new_acc)
        self.latest_heart_rates.append(new_hr)

        add = [int(new_y)*stadium_width+int(new_x)]
        remove=[]

        while (new_time - self.messages_times[0]).total_seconds() >= window_period:
            self.messages_times.popleft()
            self.latest_positions.popleft()
            remove.append(0)
            self.latest_sum_speeds -= self.latest_speeds.popleft()
            acc_val = self.latest_accs.popleft()
            if acc_val is not None: self.latest_sum_accs -= acc_val
            self.latest_sum_heart_rates -= self.latest_heart_rates.popleft()

        # Safe averages
        self.latest_sum_speeds += new_speed
        valid_speeds = [s for s in self.latest_speeds if s is not None]
        self.latest_avg_speeds = self.latest_sum_speeds / len(valid_speeds) if valid_speeds else None

        self.latest_sum_accs += new_acc if new_acc is not None else 0
        valid_accs = [a for a in self.latest_accs if a is not None]
        self.latest_avg_accs = self.latest_sum_accs / len(valid_accs) if valid_accs else None

        self.latest_sum_heart_rates += new_hr
        valid_hrs = [hr for hr in self.latest_heart_rates if hr is not None]
        self.latest_avg_heart_rates = self.latest_sum_heart_rates / len(valid_hrs) if valid_hrs else None

        # Monotonic updates
        self.monotonic_speeds_for_min.push(new_time,new_speed)
        self.monotonic_speeds_for_max.push(new_time,new_speed)
        self.monotonic_accs_for_min.push(new_time,new_acc)
        self.monotonic_accs_for_max.push(new_time,new_acc)
        self.monotonic_heart_rates_for_min.push(new_time,new_hr)
        self.monotonic_heart_rates_for_max.push(new_time,new_hr)

        self.latest_min_speed=self.monotonic_speeds_for_min.top()
        self.latest_max_speed=self.monotonic_speeds_for_max.top()
        self.latest_min_acc=self.monotonic_accs_for_min.top()
        self.latest_max_acc=self.monotonic_accs_for_max.top()
        self.latest_min_heart_rate=self.monotonic_heart_rates_for_min.top()
        self.latest_max_heart_rate=self.monotonic_heart_rates_for_max.top()

        return add, remove

# GLOBALS
sensors, player_locks, connected_clients = {}, {}, set()
start_time=None
is_first_time=True
set_lock = asyncio.Lock()
file_lock = asyncio.Lock()
global_messages_lock = asyncio.Lock()
file = open("messages.bin",'ab',buffering=128*1024)

# WebSocket
async def websocket_handler(ws):
    connected_clients.add(ws)
    print("New client connected")
    try:
        async for _ in ws: pass
    finally:
        connected_clients.remove(ws)
        print("Client disconnected")

async def broadcast_to_websockets(data):
    msg=json.dumps(data)
    async with set_lock:
        await asyncio.gather(*(client.send(msg) for client in connected_clients), return_exceptions=True)

async def handle_message(sensor_id, x, y, hr, time):
    global start_time, is_first_time
    async with global_messages_lock:
        if is_first_time:
            start_time=time
            is_first_time=False
    seconds=(time-start_time).total_seconds()
    match_timer=f"{int(seconds//60):02d}:{int(seconds%60):02d}"
    player=sensors.get(sensor_id)
    if player:
        add, remove=player.add_message(x,y,hr,time)
    else:
        details=players_sensors[sensor_id]
        player=Player(details["number"],details["age"],details["width"],details["height"],details["weight"],x,y,hr,time)
        sensors[sensor_id]=player
        player_locks[sensor_id]=asyncio.Lock()
        add=[int(y)*stadium_width+int(x)]
        remove=[]
    return {
        "player_id": player.id,
        "timestamp": time.isoformat(),
        "match_timer": match_timer,
        "speed": {"current": my_round(player.last_speed,2,3.6),
                  "last_3_min": {"min": my_round(player.latest_min_speed,2,3.6),
                                 "max": my_round(player.latest_max_speed,2,3.6),
                                 "avg": my_round(player.latest_avg_speeds,2,3.6)}},
        "acceleration":{"current":my_round(player.last_acc,2),
                        "last_3_min":{"min":my_round(player.latest_min_acc,2),
                                      "max":my_round(player.latest_max_acc,2),
                                      "avg":my_round(player.latest_avg_accs,2)}},
        "heart_rate":{"current":my_round(hr,2),
                      "last_3_min":{"min":my_round(player.latest_min_heart_rate,2),
                                    "max":my_round(player.latest_max_heart_rate,2),
                                    "avg":my_round(player.latest_avg_heart_rates,2)}},
        "heatmap_update":{"add":add,"remove":remove}
    }

async def on_message(msg:MQTTMessage):
    loop=asyncio.get_running_loop()
    message=json.loads(msg.payload.decode())
    async with file_lock: await loop.run_in_executor(None, pickle.dump,message,file)
    sensor_id=message['sensor_id']; x=message['x']; y=message['y']; hr=message['heart_rate']
    t=datetime.fromisoformat(message['timestamp'])
    lock=player_locks.setdefault(sensor_id, asyncio.Lock())
    async with lock:
        data=await handle_message(sensor_id,x,y,hr,t)
    await broadcast_to_websockets(data)

async def main():
    await websockets.serve(websocket_handler,"127.0.0.1",8765)
    print("WebSocket running on ws://127.0.0.1:8765")
    async with AsyncMQTTClient(mqtt_broker,mqtt_port) as client:
        print("Connected to MQTT broker")
        await client.subscribe(mqtt_topic)
        async for msg in client.messages:
            await on_message(msg)

asyncio.run(main())
