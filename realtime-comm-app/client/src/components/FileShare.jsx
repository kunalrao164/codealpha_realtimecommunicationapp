import React, { useRef } from 'react';
import { uploadFile } from '../utils/api';

export default function FileShare({ socketRef }) {
  const fileRef = useRef();

  async function handleUpload(e) {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const res = await uploadFile(f);
      const file = res.data.file;
      if (socketRef.current) socketRef.current.emit('file-shared', { roomId: 'default-room', file });
      alert('File uploaded and shared');
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    }
  }

  return (
    <div className="flex items-center gap-2">
      <label className="px-3 py-2 bg-green-600 text-white rounded cursor-pointer">
        Share File
        <input type="file" ref={fileRef} onChange={handleUpload} className="hidden" />
      </label>
    </div>
  );
}
