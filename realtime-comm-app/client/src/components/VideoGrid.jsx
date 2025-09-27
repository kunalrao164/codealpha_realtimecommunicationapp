import React, { useEffect, useRef } from 'react';

export default function VideoGrid({ localStream, remoteStreams }) {
  const localRef = useRef();

  useEffect(() => {
    if (localRef.current && localStream) localRef.current.srcObject = localStream;
  }, [localStream]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      <div className="bg-black rounded overflow-hidden">
        <video ref={localRef} autoPlay muted playsInline className="w-full h-56 object-cover" />
        <div className="p-2 text-xs text-white bg-black/60">You</div>
      </div>
      {Object.entries(remoteStreams).map(([id, stream]) => (
        <RemoteVideo key={id} stream={stream} id={id} />
      ))}
    </div>
  );
}

function RemoteVideo({ stream, id }) {
  const ref = useRef();
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <div className="bg-black rounded overflow-hidden">
      <video ref={ref} autoPlay playsInline className="w-full h-56 object-cover" />
      <div className="p-2 text-xs text-white bg-black/60">{id}</div>
    </div>
  );
}
