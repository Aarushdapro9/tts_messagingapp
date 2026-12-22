import express from 'express';
import dotenv from 'dotenv/config';
import bodyParser from 'body-parser';
import cors from 'cors';
import userRoutes from './routes/user.js';
import chatRoutes from './routes/chat.js';
import messageRoutes from './routes/message.js';
import adminRoutes from './routes/admin.js';
import gameRoutes from './routes/game.js';
import quest9Routes from './routes/quest9.js';
import studyRoutes from './routes/study.js';
import * as Server from 'socket.io';
import { initializeStore } from './storage/store.js';
import { setRealtimeServer } from './services/realtime.js';

const app = express();
const allowedOrigins = [
  process.env.BASE_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  // Browsers treat 127.0.0.1 and localhost as distinct origins. Supporting
  // both keeps local QA reliable without widening the production allowlist.
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
].filter(Boolean);
const corsConfig = {
  origin: allowedOrigins,
  credentials: true,
};
const PORT=process.env.PORT || 8000

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors(corsConfig));
app.use('/', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/message', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/quest9', quest9Routes);
app.use('/api/study', studyRoutes);
await initializeStore();
const server = app.listen(PORT, () => {
  console.log(`Server Listening at PORT - ${PORT}`);
});
const io = new Server.Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: allowedOrigins,
  },
});
setRealtimeServer(io);
io.on('connection', (socket) => {
  socket.on('setup', (userData) => {
    socket.join(userData.id);
    socket.emit('connected');
  });
  socket.on('join room', (room) => {
    socket.join(room);
  });
  socket.on('typing', (room) => socket.in(room).emit('typing'));
  socket.on('stop typing', (room) => socket.in(room).emit('stop typing'));

  socket.on('new message', (newMessageRecieve) => {
    var chat = newMessageRecieve.chatId;
    if (!chat.users) console.log('chats.users is not defined');
    chat.users.forEach((user) => {
      if (user._id == newMessageRecieve.sender._id) return;
      socket.in(user._id).emit('message recieved', newMessageRecieve);
    });
  });
});
