import React, { useCallback } from 'react';
import { Midi } from '@tonejs/midi';
import { Upload } from 'lucide-react';

interface MidiUploaderProps {
  onMidiLoaded: (midi: Midi, fileName: string) => void;
}

export const MidiUploader: React.FC<MidiUploaderProps> = ({ onMidiLoaded }) => {
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const midi = new Midi(arrayBuffer);
      onMidiLoaded(midi, file.name);
    } catch (err) {
      console.error('Error parsing MIDI:', err);
      alert('Failed to parse MIDI file.');
    }
  }, [onMidiLoaded]);

  return (
    <div className="w-full max-w-md p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer text-center relative">
      <input 
        type="file" 
        accept=".mid,.midi" 
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="flex flex-col items-center gap-2 pointer-events-none">
        <Upload className="w-8 h-8 text-gray-500" />
        <p className="text-sm font-medium text-gray-700">
          Click or Drag MIDI file here
        </p>
        <p className="text-xs text-gray-500">
          Supports .mid and .midi
        </p>
      </div>
    </div>
  );
};
