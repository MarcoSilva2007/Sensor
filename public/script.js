// --- Configurações do Firebase ---
const firebaseConfig = {
  apiKey: "AIzaSyDxz669TmPrNLsFMMj-T4ZMAg629ucH8Qo",
  authDomain: "esp-32-48265.firebaseapp.com",
  databaseURL: "https://esp-32-48265-default-rtdb.firebaseio.com",
  projectId: "esp-32-48265",
  storageBucket: "esp-32-48265.firebasestorage.app",
  messagingSenderId: "924618500219",
  appId: "1:924618500219:web:35f858fb035379224b5ade"
};

// Inicializa o Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const leiturasRef = database.ref('leituras');

// --- Elementos HTML ---
const temperaturaElement = document.getElementById('temperatura');
const umidadeElement = document.getElementById('umidade');
const luminosidadeElement = document.getElementById('luminosidade');

// =======================
// Gráfico de Umidade
// =======================
const ctxUmidade = document.getElementById('dhtChart').getContext('2d');
const dhtChartUmidade = new Chart(ctxUmidade, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Umidade (%)',
            data: [],
            borderColor: 'rgba(54, 162, 235, 1)',
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            borderWidth: 2,
            fill: true,
            tension: 0.3
        }]
    },
    options: {
        scales: { y: { beginAtZero: true } },
        responsive: true,
        maintainAspectRatio: false
    }
});

// =======================
// Gráfico de Temperatura
// =======================
const ctxTemp = document.getElementById('dhtChartTemperatura').getContext('2d');
const dhtChartTemperatura = new Chart(ctxTemp, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Temperatura (°C)',
            data: [],
            borderColor: 'rgba(255, 99, 132, 1)',
            backgroundColor: 'rgba(255, 99, 132, 0.2)',
            borderWidth: 2,
            fill: true,
            tension: 0.3
        }]
    },
    options: {
        scales: { y: { beginAtZero: true } },
        responsive: true,
        maintainAspectRatio: false
    }
});

// =======================
// Gráfico de Luminosidade
// =======================
const ctxLuz = document.getElementById('luzChart').getContext('2d');
const luzChart = new Chart(ctxLuz, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Luminosidade (ADC)',
            data: [],
            borderColor: 'rgba(255, 206, 86, 1)',
            backgroundColor: 'rgba(255, 206, 86, 0.3)',
            borderWidth: 2,
            fill: true,
            tension: 0.3
        }]
    },
    options: {
        scales: { y: { beginAtZero: true } },
        responsive: true,
        maintainAspectRatio: false
    }
});

// =======================
// Funções auxiliares
// =======================
function addData(chart, label, value, limit = 20) {
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);
    if (chart.data.labels.length > limit) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }
    chart.update();
}

// =======================
// Escuta novas leituras no Firebase
// =======================
leiturasRef.limitToLast(1).on('child_added', (snapshot) => {
    const leitura = snapshot.val();
    if (!leitura) return;

    const temperatura = leitura.temperatura?.toFixed(1) || 0;
    const umidade = leitura.umidade?.toFixed(1) || 0;
    const luz = leitura.valor_luz || 0;
    const nivelLuz = leitura.nivel_luz || "";

    const timestamp = new Date(leitura.timestamp * 1000);
    const hora = timestamp.toLocaleTimeString('pt-BR', { hour12: false });

    // Atualiza os cartões
    temperaturaElement.textContent = `${temperatura} °C`;
    umidadeElement.textContent = `${umidade} %`;
    luminosidadeElement.textContent = `${luz} (${nivelLuz})`;

    // Atualiza os gráficos
    addData(dhtChartTemperatura, hora, temperatura);
    addData(dhtChartUmidade, hora, umidade);
    addData(luzChart, hora, luz);
});
