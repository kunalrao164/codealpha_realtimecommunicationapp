# Realtime Communication App (Video Conferencing + Collaboration)

This repository contains a minimal working demo of:
- React frontend (WebRTC for media, Socket.io for signaling)
- Node.js + Express backend with Socket.io for signaling
- Simple file upload via multer
- Collaborative whiteboard using canvas + socket events
- JWT auth (register/login)

## How to run

1. Start MongoDB (local or cloud)
2. Server:
   - cd server
   - npm install
   - copy .env.example -> .env and set MONGO_URI & JWT_SECRET
   - npm run dev
3. Client:
   - cd client
   - npm install
   - copy .env.example -> .env (optional)
   - npm start

Open the client in browser (http://localhost:3000). Allow camera/microphone access.

Notes:
- For production, enable HTTPS and use TURN server for reliable peer connections behind NAT.
