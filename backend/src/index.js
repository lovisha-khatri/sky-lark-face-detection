import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const SERVICE_KEY = process.env.SERVICE_KEY || 'worker-service-key';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// WebSocket server
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  console.log('Client connected to WebSocket');
  ws.send(JSON.stringify({ message: 'Connected to WS server' }));
});

// Login route
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Alerts route (worker)
app.post('/api/alerts', async (req, res) => {
  if (req.headers['x-service-key'] !== SERVICE_KEY)
    return res.status(401).json({ error: 'Unauthorized' });

  const { cameraId, bboxJson, timestamp, snapshot } = req.body;
  try {
    const alert = await prisma.alert.create({
      data: {
        cameraId,
        bboxJson: JSON.stringify(bboxJson),
        timestamp: new Date(timestamp),
        snapshot: snapshot || null,
      },
    });

    console.log('Alert received:', alert);

    // Broadcast via WebSocket
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN)
        client.send(JSON.stringify({ type: 'alert', alert }));
    });

    res.json({ status: 'ok', alert });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

server.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
