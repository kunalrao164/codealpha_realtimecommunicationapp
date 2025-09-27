import React, { useEffect, useRef, useState } from 'react';

export default function Whiteboard({ socketRef, roomId }) {
  const canvasRef = useRef();
  const isDrawingRef = useRef(false);
  const [color, setColor] = useState('#000000');

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 800;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const socket = socketRef.current;
    if (!socket) return;

    socket.on('drawing', (data) => {
      const { x0, y0, x1, y1, color } = data;
      drawLine(x0, y0, x1, y1, color, false);
    });

    return () => {
      socket.off('drawing');
    };
  }, [socketRef]);

  function drawLine(x0, y0, x1, y1, color, emit = true) {
    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.closePath();

    if (!emit) return;
    const socket = socketRef.current;
    socket.emit('drawing', { roomId, drawingData: { x0, y0, x1, y1, color } });
  }

  function onMouseDown(e) {
    isDrawingRef.current = true;
    const rect = canvasRef.current.getBoundingClientRect();
    isDrawingRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onMouseMove(e) {
    if (!isDrawingRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prev = isDrawingRef.current;
    drawLine(prev.x, prev.y, x, y, color, true);
    isDrawingRef.current = { x, y };
  }

  function onMouseUp() {
    isDrawingRef.current = false;
  }

  return (
    <div className="flex-1">
      <div className="mb-2 flex items-center gap-2">
        <input type="color" value={color} onChange={e => setColor(e.target.value)} />
        <button className="px-3 py-1 bg-red-500 text-white rounded" onClick={() => {
          const ctx = canvasRef.current.getContext('2d'); ctx.clearRect(0,0,canvasRef.current.width, canvasRef.current.height);
        }}>Clear</button>
      </div>
      <canvas ref={canvasRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        className="border rounded shadow"
      />
    </div>
  );
}
