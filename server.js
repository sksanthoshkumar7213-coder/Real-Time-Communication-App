// 1. Import necessary libraries
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

// 2. Setup the server
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// 3. Serve your static frontend files (from the 'public' folder)
app.use(express.static('public'));

// 4. Handle Socket.io connections
io.on('connection', (socket) => {
    console.log(`A user connected with ID: ${socket.id}`);

    // Listen for a user joining a room
    socket.on('join-room', (roomId, username) => {
        socket.join(roomId); // Put the user in the specified room
        console.log(`${username} (${socket.id}) joined room: ${roomId}`);
        
        // Notify others in the room that a new user has joined
        socket.to(roomId).emit('user-joined', username);
    });

    // Listen for chat messages
    socket.on('chat-message', (data) => {
        const { roomId, message, sender } = data;
        // Broadcast the message to everyone else in the room
        socket.to(roomId).emit('chat-message', { message, sender });
    });

    // Listen for whiteboard drawing data
    socket.on('drawing', (data) => {
        const { roomId, color, lastX, lastY, x, y } = data;
        // Broadcast the drawing data to everyone else in the room
        socket.to(roomId).emit('drawing', { color, lastX, lastY, x, y });
    });
    
    // Listen for clearing the whiteboard
    socket.on('clear-board', (roomId) => {
        socket.to(roomId).emit('clear-board');
    });

    // Handle user disconnection
    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        // Here you would also handle notifying the room that a user has left
    });
});

// 5. Start the server
server.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});