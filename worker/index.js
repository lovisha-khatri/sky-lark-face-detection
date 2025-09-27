import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();  // load .env variables

// Load environment variables
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:3000';
const SERVICE_KEY = process.env.SERVICE_KEY || 'worker-service-key';
const CAMERA_IDS = process.env.CAMERA_IDS
  ? process.env.CAMERA_IDS.split(',').map(x => parseInt(x))
  : [1];

console.log('Worker starting. Backend:', BACKEND);
console.log('CAMERA_IDS:', CAMERA_IDS);

// Function to generate random bounding box
function randomBBox() {
  return {
    x: Math.floor(Math.random() * 400),
    y: Math.floor(Math.random() * 300),
    w: 50 + Math.floor(Math.random() * 100),
    h: 50 + Math.floor(Math.random() * 100),
  };
}

// Function to send a fake alert
async function sendFakeAlert(cameraId) {
  const payload = {
    cameraId,
    bboxJson: { boxes: [randomBBox()] },
    timestamp: new Date().toISOString(),
    snapshot: null,
  };

  try {
    const r = await fetch(`${BACKEND}/api/alerts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-service-key': SERVICE_KEY,
      },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      const t = await r.text();
      console.error('Alert failed', r.status, t);
    } else {
      console.log('Sent fake alert for camera', cameraId);
    }
  } catch (e) {
    console.error('Network error posting alert', e.message);
  }
}

// Send fake alert every 10 seconds
setInterval(() => {
  const cam = CAMERA_IDS[Math.floor(Math.random() * CAMERA_IDS.length)];
  sendFakeAlert(cam);
}, 10000);

console.log('Worker running - posting fake alerts every 10s.');
