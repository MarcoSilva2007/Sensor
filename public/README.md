
import machine
import dht
import time
import network
import urequests
import ujson

# --- Configurações do Wi-Fi ---
WIFI_SSID = "OLIMPIADA"
WIFI_PASSWORD = "#09#17#58"

# --- Configuração do Firebase ---
FIREBASE_URL = "https://esp-32-48265-default-rtdb.firebaseio.com/leituras.json"

# --- Pinos dos sensores ---
dht_pin = machine.Pin(4)               # DHT11 no pino D4
ldr_pin = machine.ADC(machine.Pin(34)) # LDR no pino D34
ldr_pin.atten(machine.ADC.ATTN_11DB)   # amplia faixa de leitura (0–4095)

# --- Inicializa sensor DHT ---
sensor_dht = dht.DHT11(dht_pin)

# --- Conexão Wi-Fi ---
def connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    if not wlan.isconnected():
        print("Conectando ao Wi-Fi...")
        wlan.connect(WIFI_SSID, WIFI_PASSWORD)
        while not wlan.isconnected():
            pass
    print("Conectado ao Wi-Fi!")
    print("Endereço IP:", wlan.ifconfig()[0])

# --- Envio dos dados ---
def enviar_firebase(temp, umid, luz):
    dados = {
        "temperatura": temp,
        "umidade": umid,
        "luminosidade": luz,
        "timestamp": time.time()
    }
    try:
        response = urequests.post(FIREBASE_URL, json=dados)
        print("Firebase:", response.text)
        response.close()
    except Exception as e:
        print("Erro ao enviar pro Firebase:", e)

# --- Programa principal ---
def main():
    connect_wifi()
    print("Iniciando leituras...")

    while True:
        try:
            sensor_dht.measure()
            temperatura = sensor_dht.temperature()
            umidade = sensor_dht.humidity()
            luz = ldr_pin.read()

            print(f"Temp: {temperatura}°C | Umidade: {umidade}% | Luz: {luz}")

            enviar_firebase(temperatura, umidade, luz)

        except OSError as e:
            print("Erro ao ler sensores:", e)

        time.sleep(10)  # espera 10 segundos

# --- Executa ---
if __name__ == 
