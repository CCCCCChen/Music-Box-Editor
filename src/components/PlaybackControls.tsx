import React from 'react';
import { Play, Pause, Square, Download, Music, FileAudio } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlayBox: () => void;
  onPlayOriginal: () => void;
  onStop: () => void;
  onExport?: () => void;
  disabled?: boolean;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onPlayBox,
  onPlayOriginal,
  onStop,
  onExport,
  disabled
}) => {
  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-white border rounded-lg shadow-sm">
      <div className="flex items-center gap-2">
        <button
          onClick={onPlayOriginal}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            isPlaying 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50'
          }`}
        >
          <FileAudio className="w-4 h-4" />
          Play Original
        </button>

        <button
          onClick={onPlayBox}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            isPlaying 
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' // Show as active/pause?
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-50'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Pause' : 'Play Box'}
        </button>

        <button
          onClick={onStop}
          disabled={disabled || !isPlaying}
          className="p-2 rounded-full hover:bg-red-50 text-gray-500 hover:text-red-600 disabled:opacity-30 transition-colors"
          title="Stop"
        >
          <Square className="w-5 h-5" />
        </button>
      </div>

      {onExport && (
        <>
          <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block" />
          <button
            onClick={onExport}
            disabled={disabled}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 ml-auto sm:ml-0"
          >
            <Download className="w-4 h-4" />
            Export Score
          </button>
        </>
      )}
    </div>
  );
};
