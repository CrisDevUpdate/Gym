const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

app.use('/css', express.static(path.join(ROOT_DIR, 'css')));
app.use('/js', express.static(path.join(ROOT_DIR, 'js')));
app.use('/icons', express.static(path.join(ROOT_DIR, 'icons')));
app.use('/src/assets/images', express.static(path.join(ROOT_DIR, 'src', 'assets', 'images')));

app.get('/vendor/qrcode.js', (_req, res) => {
  res.sendFile(require.resolve('qrcode-generator'));
});

app.get('/manifest.json', (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'manifest.json'));
});

app.get('/firebase-config.json', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT_DIR, 'firebase-config.json'));
});

app.get('/firebase-applet-config.json', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT_DIR, 'firebase-applet-config.json'));
});

app.get('/sw.js', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT_DIR, 'sw.js'));
});

app.get(['/', '/index.html'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Forja Gym server running at http://${HOST}:${PORT}`);
});
