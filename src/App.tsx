import React, { useState, useEffect } from 'react';
import { Midi } from '@tonejs/midi';
import { MidiUploader } from './components/MidiUploader';
import { ScoreVisualizer } from './components/ScoreVisualizer';
import { PlaybackControls } from './components/PlaybackControls';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { processMidi } from './lib/music-box';
import type { ProcessedNote } from './lib/music-box';
import { Music } from 'lucide-react';

function App() {
  const [midi, setMidi] = useState<Midi | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [processedNotes, setProcessedNotes] = useState<ProcessedNote[]>([]);
  const { isPlaying, currentTime, playBoxNotes, playOriginalMidi, stop, togglePlay } = useAudioPlayer();

  const handleMidiLoaded = (loadedMidi: Midi, name: string) => {
    setMidi(loadedMidi);
    setFileName(name);
    
    // Process MIDI immediately
    const notes = processMidi(loadedMidi);
    setProcessedNotes(notes);
    
    // Reset player
    stop();
  };

  const handlePlayBox = () => {
    if (!isPlaying && currentTime === 0) {
      playBoxNotes(processedNotes);
    } else {
      togglePlay();
    }
  };

  const handlePlayOriginal = () => {
    if (midi && !isPlaying) {
      playOriginalMidi(midi);
    }
  };

  const handleExport = () => {
    // Simple JSON export for now
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(processedNotes));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", fileName + ".box.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Music className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              30-Note Music Box Editor
            </h1>
          </div>
          <div className="text-sm text-gray-500">
            v1.0.0
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full flex flex-col gap-8">
        
        {/* Top Section: Upload & Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-gray-800">1. Upload MIDI</h2>
            <MidiUploader onMidiLoaded={handleMidiLoaded} />
            {fileName && (
              <p className="text-sm text-green-600 font-medium">
                Loaded: {fileName}
              </p>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-gray-800">2. Preview & Export</h2>
            <PlaybackControls 
              isPlaying={isPlaying}
              onPlayBox={handlePlayBox}
              onPlayOriginal={handlePlayOriginal}
              onStop={stop}
              onExport={handleExport}
              disabled={!midi}
            />
            <div className="p-4 bg-blue-50 text-blue-800 text-sm rounded-lg">
              <p className="font-semibold mb-1">Preview Info</p>
              <ul className="list-disc list-inside space-y-1 opacity-80">
                <li>Red dots: Notes approximated to nearest available pitch.</li>
                <li>Black dots: Perfect pitch match.</li>
                <li>Audio preview plays the converted music box notes.</li>
              </ul>
            </div>
          </section>
        </div>

        {/* Bottom Section: Editor/Visualizer */}
        <section className="flex flex-col gap-4 flex-1 min-h-[400px]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">3. Music Box Score</h2>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-black"></span>
                <span className="text-gray-600">Perfect Match</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-600"></span>
                <span className="text-gray-600">Approximated</span>
              </div>
            </div>
          </div>
          {processedNotes.length > 0 ? (
            <ScoreVisualizer 
              notes={processedNotes} 
              currentTime={currentTime}
              zoom={100} // Pixels per second
            />
          ) : (
            <div className="flex-1 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 bg-white">
              Upload a MIDI file to generate the score
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
