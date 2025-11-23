const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => console.log(`Chat server on port ${PORT}`));
const io = require('socket.io')(server);

app.use(express.static(path.join(__dirname, 'public')));

const socketsConnected = new Set();

io.on('connection', (socket) => {
  console.log('New user connected:', socket.id);
  socketsConnected.add(socket.id);

  // Sabko update bhejo (including new user)
  io.emit('clients-total', socketsConnected.size);

  // ← YEH SAB ANDAR HONA CHAHIYE!
  socket.on('message', (data) => {
    console.log('Message from client:', data);
    // Sabko bhejo (sender ko bhi – taaki wo bhi apna message dekhe)
    io.emit('chat-message', data);
    // Ya phir agar sirf dusron ko bhejna hai: socket.broadcast.emit(...)
  });

  socket.on('feedback', (data) => {
    // Sirf dusre logon ko bhejo (sender ko nahi)
    socket.broadcast.emit('feedback', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    socketsConnected.delete(socket.id);
    io.emit('clients-total', socketsConnected.size);
  });
});