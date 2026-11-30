const ENDPOINT = 'wss://anura.pro';
const connectButton = document.querySelector('#connection-button');
const connectLabel = document.querySelector('#connection-label');
const toast = document.querySelector('#toast');
let socket;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function normalizeAddress(value) {
  const input = value.trim();
  if (!input) return '';
  if (/^https?:\/\//i.test(input)) return input;
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#].*)?$/i.test(input)) return `https://${input}`;
  return `https://www.google.com/search?q=${encodeURIComponent(input)}`;
}

function submitAddress(value) {
  const url = normalizeAddress(value);
  if (!url) return;
  document.querySelector('#address').value = value;
  showToast('Page navigation is not enabled in this starter build.');
}

document.querySelector('#address-form').addEventListener('submit', event => {
  event.preventDefault();
  submitAddress(document.querySelector('#address').value);
});
document.querySelector('#home-search').addEventListener('submit', event => {
  event.preventDefault();
  submitAddress(document.querySelector('#home-query').value);
});
document.querySelectorAll('[data-query]').forEach(button => {
  button.addEventListener('click', () => submitAddress(button.dataset.query));
});
document.querySelector('#add-shortcut').addEventListener('click', () => showToast('Shortcuts are not configurable yet.'));
document.querySelector('#bookmark').addEventListener('click', () => showToast('Bookmarks are not available in this starter build.'));
document.querySelector('#reload').addEventListener('click', () => showToast('There is no active page to reload.'));
document.querySelector('#back').addEventListener('click', () => showToast('No browsing history yet.'));
document.querySelector('#forward').addEventListener('click', () => showToast('No forward history yet.'));
document.querySelector('.new-tab').addEventListener('click', () => showToast('Multiple tabs are not available in this starter build.'));

const settingsDialog = document.querySelector('#settings-dialog');
document.querySelector('#settings-open').addEventListener('click', () => settingsDialog.showModal());
document.querySelector('#theme-select').addEventListener('change', event => {
  const light = event.target.value === 'light';
  document.body.classList.toggle('light', light);
  localStorage.setItem('aegis-theme', event.target.value);
});
document.querySelector('#new-tab-setting').addEventListener('change', event => {
  localStorage.setItem('aegis-new-tab', String(event.target.checked));
});

const savedTheme = localStorage.getItem('aegis-theme') || 'dark';
document.body.classList.toggle('light', savedTheme === 'light');
document.querySelector('#theme-select').value = savedTheme;
document.querySelector('#new-tab-setting').checked = localStorage.getItem('aegis-new-tab') !== 'false';

connectButton.addEventListener('click', () => {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    socket.close(1000, 'User disconnected');
    return;
  }

  connectButton.dataset.state = 'connecting';
  connectLabel.textContent = 'Connecting';
  try {
    socket = new WebSocket(ENDPOINT);
    socket.addEventListener('open', () => {
      connectButton.dataset.state = 'connected';
      connectLabel.textContent = 'Connected';
      showToast('WebSocket connection established. No browsing data was sent.');
    });
    socket.addEventListener('error', () => {
      connectButton.dataset.state = 'error';
      connectLabel.textContent = 'Unavailable';
      showToast('Could not connect. The endpoint may require a different path or protocol.');
    });
    socket.addEventListener('close', () => {
      connectButton.dataset.state = '';
      connectLabel.textContent = 'Connect';
    });
  } catch {
    connectButton.dataset.state = 'error';
    connectLabel.textContent = 'Unavailable';
    showToast('WebSocket is not available in this browser context.');
  }
});

const updateTime = () => {
  document.querySelector('#local-time').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date());
};
updateTime();
setInterval(updateTime, 60_000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));
}
