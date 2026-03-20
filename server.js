const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const { testConnection } = require('./config/database');
const apiRoutes = require('./routes/api');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});
const PORT = process.env.PORT || 3000;

// Lưu socket.io instance để sử dụng trong routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(__dirname));

// API Routes
app.use('/api', apiRoutes);

// Route chính
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route admin
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Route admin với trailing slash
app.get('/admin/', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Lấy IP address
const os = require('os');
const interfaces = os.networkInterfaces();
let localIP = 'localhost';

for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
        if (interface.family === 'IPv4' && !interface.internal) {
            localIP = interface.address;
            break;
        }
    }
}

// WebSocket connection
io.on('connection', (socket) => {
    console.log('✅ Admin connected:', socket.id);
    
    socket.on('disconnect', () => {
        console.log('❌ Admin disconnected:', socket.id);
    });
});

server.listen(PORT, '0.0.0.0', async () => {
    console.log('='.repeat(50));
    console.log('🚀 MOCHA DELIGHT SERVER');
    console.log('='.repeat(50));
    console.log(`📱 Máy này: http://localhost:${PORT}`);
    console.log(`🌐 Máy khác: http://${localIP}:${PORT}`);
    console.log(`🔗 API: http://localhost:${PORT}/api`);
    console.log(`⚡ WebSocket: Enabled`);
    console.log('='.repeat(50));
    
    // Test kết nối database
    await testConnection();
});