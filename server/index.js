const express = require('express');
require('dotenv').config();
const connectDB = require('./config/db'); // Will create next
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

app.set('io', io);

// Init Middleware
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));

// Connect DB
connectDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/chats', require('./routes/chats'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/offers', require('./routes/offers'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/demands', require('./routes/demands'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/users', require('./routes/users'));

// Socket.io
const activeUserService = require('./utils/activeUsers');

// Socket.io
io.on('connection', (socket) => {
  // console.log('New client connected', socket.id);
  
  // Register Active User (Heartbeat or Init)
  socket.on('register_active', ({ userId, campusId }) => {
      activeUserService.addUser({ userId, campusId, socketId: socket.id });
      io.emit('active_users_updated', activeUserService.getStats());
  });

  socket.on('heartbeat', ({ userId, campusId }) => {
      // If user not in list (server restart?), add them
      // Or just update lastSeen
      activeUserService.addUser({ userId, campusId, socketId: socket.id });
  });

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('send_message', (data) => { // {roomId, message}
    io.to(data.roomId).emit('receive_message', data.message);
  });

  socket.on('disconnect', () => {
    activeUserService.removeBySocketId(socket.id);
    io.emit('active_users_updated', activeUserService.getStats());
  });
});

// Cleanup Interval (Check every 10s for users inactive > 60s)
setInterval(() => {
    activeUserService.cleanup(60000);
    // Broadcast update only if needed? Or just periodically?
    // Let's broadcast periodically or relying on connect/disconnect triggers mostly.
    // If a user times out silently (client crash), this cleans them up, but we need to notify admin.
    // Let's emit every clean up cycle just in case or diff?
    // Emitting active_users_updated every 30s is fine for admin dashboard sync
    io.emit('active_users_updated', activeUserService.getStats());
}, 30000);

const PORT = process.env.PORT || 5000;

// Fake DB Connection for MVP scaffold if no Mongo URL provided
// mongoose.connect(...) in config/db.js

server.listen(PORT, () => console.log(`Server started on port ${PORT}`));
