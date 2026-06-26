'use client';

import { useRef, useState, useCallback } from 'react';

interface Props {
  onSave: (dataUrl: string) => void;
  width?: number;
  height?: number;
}

export function SignaturePad({ onSave, width = 500, height = 200 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [saved, setSaved] = useState(false);

  const getPos = useCallback(
    (e: React.PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    []
  );

  const startDrawing = useCallback(
    (e: React.PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { x, y } = getPos(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      setIsDrawing(true);
    },
    [getPos]
  );

  const draw = useCallback(
    (e: React.PointerEvent) => {
      if (!isDrawing) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1D1D1F';
      const { x, y } = getPos(e);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      if (!hasContent) setHasContent(true);
    },
    [isDrawing, hasContent, getPos]
  );

  const stopDrawing = useCallback(() => setIsDrawing(false), []);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    setHasContent(false);
    setSaved(false);
  }, [width, height]);

  const save = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setSaved(true);
    onSave(dataUrl);
  }, [onSave]);

  return (
    <div>
      <div className="border border-apple-divider rounded-xl overflow-hidden shadow-sm bg-white">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerLeave={stopDrawing}
          className="w-full cursor-crosshair touch-none"
          style={{ touchAction: 'none' }}
        />
      </div>
      {!hasContent && !saved && (
        <p className="text-center text-apple-text-tertiary text-sm mt-2">
          Sign above
        </p>
      )}
      <div className="flex gap-2 mt-3">
        <button
          onClick={clear}
          disabled={!hasContent || saved}
          className="px-4 py-2 text-sm font-medium text-apple-text-secondary bg-apple-surface rounded-xl hover:bg-gray-200 disabled:opacity-40 transition"
        >
          Clear
        </button>
        <button
          onClick={save}
          disabled={!hasContent || saved}
          className="px-4 py-2 text-sm font-medium text-white bg-apple-accent rounded-xl hover:opacity-90 disabled:opacity-40 transition"
        >
          {saved ? 'Saved ✓' : 'Save Signature'}
        </button>
      </div>
    </div>
  );
}
