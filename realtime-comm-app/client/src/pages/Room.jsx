import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import VideoGrid from '../components/VideoGrid';
import Whiteboard from '../components/Whiteboard';
import FileShare from '../components/FileShare';

const SIGNALING_SERVER = process.env.REACT_APP_SIGNALING || 'http://localhost:5000';
const ICE_SERVERS = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

export default function Room({ user }) {
  const [roomId, setRoomId] = useState('default-room');
  const socketRef = useRef();
  const localStreamRef = useRef();
  const peersRef = useRef({});
  const [remoteStreams, setRemoteStreams] = useState({});

  useEffect(() => {
    // init socket
    const socket = io(SIGNALING_SERVER);
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join-room', { roomId, user });
    });

    socket.on('user-joined', async ({ socketId, user: remoteUser }) => {
      // create peer connection and offer to new user
      const pc = createPeer(socketId, socket, true);
      peersRef.current[socketId] = { pc, user: remoteUser };
      // add local tracks
      if (localStreamRef.current) localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));
    });

    socket.on('signal', async ({ from, data }) => {
      // incoming offer/answer/candidate
      let peer = peersRef.current[from];
      if (!peer) {
        // create peer connection (not the initiator)
        const pc = createPeer(from, socket, false);
        peersRef.current[from] = { pc };
        peer = peersRef.current[from];
        if (localStreamRef.current) localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));
      }
      const pc = peer.pc;
      if (data.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(data));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('signal', { to: from, from: socket.id, data: pc.localDescription });
      } else if (data.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(data));
      } else if (data.candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (e) {
          console.warn('Failed to add ICE candidate', e);
        }
      }
    });

    socket.on('chat-message', (msg) => {
      // handle chat
      console.log('chat', msg);
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId, user]);

  useEffect(() => {
    // get local stream
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStreamRef.current = stream;
      } catch (err) {
        alert('Cannot access camera/mic: ' + err.message);
      }
    })();
  }, []);

  function createPeer(socketId, socket, isInitiator) {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        socket.emit('signal', { to: socketId, from: socket.id, data: { candidate: ev.candidate } });
      }
    };

    pc.ontrack = (ev) => {
      // set remote stream
      setRemoteStreams(prev => ({ ...prev, [socketId]: ev.streams[0] }));
    };

    if (isInitiator) {
      // create offer
      (async () => {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('signal', { to: socketId, from: socket.id, data: pc.localDescription });
      })();
    }

    return pc;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex gap-4">
          <div className="flex-1">
            <VideoGrid localStream={localStreamRef.current} remoteStreams={remoteStreams} />
            <div className="mt-4 flex gap-2">
              <FileShare socketRef={socketRef} />
              <Whiteboard socketRef={socketRef} roomId={roomId} />
            </div>
          </div>

          <div className="w-80 bg-white p-3 rounded shadow">
            <h3 className="font-semibold">Room ID</h3>
            <input className="w-full p-2 border rounded mt-2" value={roomId} onChange={e => setRoomId(e.target.value)} />
            <p className="mt-3 text-sm text-gray-600">Share room id with others to join.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
