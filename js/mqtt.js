// mqtt.js

// Configuración HiveMQ Cloud
const opcionesMQTT = {
  username: 'esp32_user',   // reemplaza con tu usuario HiveMQ
  password: 'Clave123',  // reemplaza con tu contraseña HiveMQ
  keepalive: 60,
  reconnectPeriod: 5000
};

// Conexión WebSocket seguro (TLS) a HiveMQ Cloud
const client = mqtt.connect('wss://b13f144e0462415ab02237cd38dda44c.s1.eu.hivemq.cloud:8884/mqtt', opcionesMQTT);

// Actualizar estado en UI
client.on('connect', () => {
  console.log('Conectado a HiveMQ Cloud');
  const estado = document.getElementById('estado');
  if (estado) estado.innerText = 'Conectado';

  // Suscribirse a todos los sensores
  client.subscribe('casa/sensores/#', (err) => {
    if (err) console.error('Error suscribiéndose:', err);
  });
});

client.on('error', (err) => {
  console.error('Error MQTT', err);
  const estado = document.getElementById('estado');
  if (estado) estado.innerText = 'Error de conexión';
});

// Recibir mensajes de sensores y alertas
client.on('message', (topic, message) => {
  const valor = message.toString();
  switch (topic) {
    case 'casa/sensores/temperatura':
      document.getElementById('temp').innerText = valor + ' °C';
      break;
    case 'casa/sensores/humedad':
      document.getElementById('hum').innerText = valor + ' %';
      break;
    case 'casa/sensores/pir':
      document.getElementById('pir').innerText = valor;
      break;
    case 'casa/sensores/distancia':
      document.getElementById('dist').innerText = valor + ' cm';
      break;
    case 'casa/sensores/potenciometro':
      document.getElementById('pot').innerText = valor;
      break;
    case 'casa/alertas':
      const ul = document.getElementById('alertasList');
      if (ul) {
        const li = document.createElement('li');
        li.innerText = valor;
        ul.prepend(li);
      }
      break;
  }
});

// Función para enviar mensajes a actuadores
function enviar(topic, msg) {
  client.publish(topic, msg);
  console.log(`Enviado: ${topic} => ${msg}`);
}

// Configurar toggles de actuadores
document.addEventListener('DOMContentLoaded', () => {
  const toggles = [
    { id: 'ledToggle', topic: 'casa/led' },
    { id: 'rele1Toggle', topic: 'casa/rele1' },
    { id: 'rele2Toggle', topic: 'casa/rele2' },
    { id: 'buzzerToggle', topic: 'casa/buzzer' }
  ];

  toggles.forEach(t => {
    const el = document.getElementById(t.id);
    if (el) {
      el.addEventListener('change', () => enviar(t.topic, el.checked ? 'on' : 'off'));
    }
  });
});