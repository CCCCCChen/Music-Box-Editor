import React, { useEffect, useRef } from 'react';
import { BOX_NOTES } from '../lib/music-box';
import type { ProcessedNote } from '../lib/music-box';

interface ScoreVisualizerProps {
  notes: ProcessedNote[];
  currentTime: number; // For playback cursor
  zoom?: number; // Pixels per second
}

export const ScoreVisualizer: React.FC<ScoreVisualizerProps> = ({ 
  notes, 
  currentTime, 
  zoom = 100 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Constants
  const ROW_HEIGHT = 20; // Height of each note row
  const MARGIN_LEFT = 60; // Space for note labels
  const NOTE_RADIUS = 6;
  const TOTAL_HEIGHT = BOX_NOTES.length * ROW_HEIGHT + 40; // + padding

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate width based on song length
    const maxTime = notes.length > 0 ? notes[notes.length - 1].time + 2 : 10;
    const width = Math.max(containerRef.current?.clientWidth || 800, maxTime * zoom + MARGIN_LEFT + 50);

    canvas.width = width;
    canvas.height = TOTAL_HEIGHT;

    // Clear
    ctx.fillStyle = '#f8f9fa'; // Paper color
    ctx.fillRect(0, 0, width, TOTAL_HEIGHT);

    // Draw Rows (Note lines)
    ctx.lineWidth = 1;
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    BOX_NOTES.forEach((note, index) => {
      const y = TOTAL_HEIGHT - (index * ROW_HEIGHT) - 20; // Draw from bottom up (low pitch at bottom? actually music boxes often have low at one side, let's stick to conventional piano roll: low at bottom)
      
      // Guide line
      ctx.strokeStyle = '#e9ecef';
      ctx.beginPath();
      ctx.moveTo(MARGIN_LEFT, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#495057';
      ctx.fillText(note.name, MARGIN_LEFT - 10, y);
    });

    // Draw Notes
    notes.forEach(note => {
      const x = MARGIN_LEFT + (note.time * zoom);
      const y = TOTAL_HEIGHT - (note.noteIndex * ROW_HEIGHT) - 20;

      ctx.beginPath();
      ctx.arc(x, y, NOTE_RADIUS, 0, Math.PI * 2);
      
      // Color coding: Black for perfect match, Red for approximation
      ctx.fillStyle = note.isPerfectMatch ? '#000000' : '#e03131'; 
      ctx.fill();
    });

    // Draw Playhead
    const cursorX = MARGIN_LEFT + (currentTime * zoom);
    if (cursorX < width) {
      ctx.strokeStyle = '#228be6'; // Blue cursor
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cursorX, 0);
      ctx.lineTo(cursorX, TOTAL_HEIGHT);
      ctx.stroke();
    }

  }, [notes, currentTime, zoom]);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto border rounded-lg bg-white shadow-sm">
      <canvas ref={canvasRef} />
    </div>
  );
};
