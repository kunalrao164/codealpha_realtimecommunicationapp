require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const File = require('./models/File');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/rtcapp');

app.use(cors());
app.use(express.json());

// routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// file uploads (simple local storage)
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file' });
  const fileDoc = new File({
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    url: `/uploads/${req.file.filename}`
  });
  await fileDoc.save();
  res.json({ file: fileDoc });
});

app.use('/uploads', express.static(uploadDir));

// ---- Socket.io for signaling + room events ----
io.on('connection', socket => {
  console.log('socket connected', socket.id);

  // join room
  socket.on('join-room', ({ roomId, user }) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { socketId: socket.id, user });
  });

  // signaling: offer, answer, ice-candidate
  socket.on('signal', ({ to, from, data }) => {
    io.to(to).emit('signal', { from, data });
  });

  // chat messages
  socket.on('chat-message', ({ roomId, message, user }) => {
    io.to(roomId).emit('chat-message', { message, user, ts: Date.now() });
  });

  // whiteboard updates (broadcast to room)
  socket.on('drawing', ({ roomId, drawingData }) => {
    socket.to(roomId).emit('drawing', drawingData);
  });

  // file share notification
  socket.on('file-shared', ({ roomId, file }) => {
    io.to(roomId).emit('file-shared', file);
  });

  socket.on('disconnect', () => {
    console.log('socket disconnected', socket.id);
  });
});

server.listen(PORT, () => console.log(`Server running on ${PORT}`));
