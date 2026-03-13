const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const routesFactory = require('./routes');
const leader = require('./leaderElection');

const app = express();
const server = http.createServer(app);

// Socket.IO for real-time updates
const { Server } = require('socket.io');
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());

// Serve client static files
app.use(express.static(path.join(__dirname, '..', 'client')));

// Mount API routes (pass io so routes can emit events)
app.use('/', routesFactory(io));

// Simple health check
app.get('/ping', (req, res) => res.send('pong'));

io.on('connection', (socket) => {
  console.log('WebSocket client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('WebSocket client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  console.log(`Current leader server: ${leader.getLeader()}`);
  // simulate a leader failure after 3s for demo
  setTimeout(() => {
    const failed = leader.getLeader();
    const newL = leader.startElection(failed);
    console.log(`Leader changed from ${failed} -> ${newL}`);
  }, 3000);
});
