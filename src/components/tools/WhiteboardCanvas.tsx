import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Palette, Eraser, Trash2, Send, Undo, Circle, Square as SquareIcon } from 'lucide-react';

interface WhiteboardCanvasProps {
  onClose?: () => void;
}

const COLORS = ['#ffffff', '#6366f1', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export const WhiteboardCanvas: React.FC<WhiteboardCanvasProps> = ({ onClose }) => {
  const { sendMessage } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#6366f1');
  const [lineWidth, setLineWidth] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill dark background
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = isEraser ? '#18181b' : color;
    ctx.lineWidth = isEraser ? lineWidth * 3 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const postToChat = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);

    sendMessage({
      type: 'image',
      mediaUrl: dataUrl,
      mediaName: 'Whiteboard_Sketch.jpg',
      mediaSize: Math.round((dataUrl.length * 0.75) / 1024) + ' KB',
      text: '🎨 Shared a whiteboard drawing in chat!',
    });

    if (onClose) onClose();
  };

  return (
    <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden p-4 shadow-xl">
      {/* Whiteboard Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-white text-sm">Shared Group Whiteboard</h3>
        </div>

        {/* Color Palette & Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setIsEraser(false);
                }}
                style={{ backgroundColor: c }}
                className={`w-5 h-5 rounded-full transition-transform ${
                  color === c && !isEraser ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setIsEraser((prev) => !prev)}
            className={`p-2 rounded-xl transition-colors ${
              isEraser ? 'bg-indigo-600 text-white' : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>

          <button
            onClick={clearCanvas}
            className="p-2 bg-zinc-950 text-zinc-400 hover:text-red-400 border border-zinc-800 rounded-xl transition-colors"
            title="Clear canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={postToChat}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            Post to Chat
          </button>
        </div>
      </div>

      {/* Canvas Drawing Stage */}
      <div className="flex-1 flex justify-center items-center bg-zinc-950 rounded-xl p-2 border border-zinc-800">
        <canvas
          ref={canvasRef}
          width={650}
          height={380}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="cursor-crosshair rounded-lg shadow-inner max-w-full"
        />
      </div>
    </div>
  );
};
