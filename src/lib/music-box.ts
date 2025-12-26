import { Midi } from '@tonejs/midi';

// The standard 30-note music box scale (C3 to E6 range usually)
// This is a common mapping for 30-note paper strip music boxes.
// Note: C3 in MIDI is 48.
export const BOX_NOTES = [
  { name: 'C3', midi: 48 },
  { name: 'D3', midi: 50 },
  { name: 'G3', midi: 55 },
  { name: 'A3', midi: 57 },
  { name: 'B3', midi: 59 },
  { name: 'C4', midi: 60 },
  { name: 'D4', midi: 62 },
  { name: 'E4', midi: 64 },
  { name: 'F4', midi: 65 },
  { name: 'F#4', midi: 66 },
  { name: 'G4', midi: 67 },
  { name: 'G#4', midi: 68 },
  { name: 'A4', midi: 69 },
  { name: 'A#4', midi: 70 },
  { name: 'B4', midi: 71 },
  { name: 'C5', midi: 72 },
  { name: 'C#5', midi: 73 },
  { name: 'D5', midi: 74 },
  { name: 'D#5', midi: 75 },
  { name: 'E5', midi: 76 },
  { name: 'F5', midi: 77 },
  { name: 'F#5', midi: 78 },
  { name: 'G5', midi: 79 },
  { name: 'G#5', midi: 80 },
  { name: 'A5', midi: 81 },
  { name: 'A#5', midi: 82 },
  { name: 'B5', midi: 83 },
  { name: 'C6', midi: 84 },
  { name: 'D6', midi: 86 },
  { name: 'E6', midi: 88 },
];

export interface ProcessedNote {
  time: number; // In seconds
  duration: number;
  originalMidi: number;
  noteIndex: number; // 0-29, index in BOX_NOTES
  matchedMidi: number;
  isPerfectMatch: boolean;
}

export function findClosestNoteIndex(midiDetails: number): { index: number; diff: number } {
  let minDiff = Infinity;
  let closestIndex = -1;

  for (let i = 0; i < BOX_NOTES.length; i++) {
    const diff = Math.abs(midiDetails - BOX_NOTES[i].midi);
    if (diff < minDiff) {
      minDiff = diff;
      closestIndex = i;
    }
  }

  return { index: closestIndex, diff: minDiff };
}

export function processMidi(midi: Midi): ProcessedNote[] {
  const processed: ProcessedNote[] = [];

  midi.tracks.forEach((track) => {
    track.notes.forEach((note) => {
      const { index, diff } = findClosestNoteIndex(note.midi);
      
      // We only include notes that are somewhat close (e.g. within an octave? No, just map everything to nearest)
      // But practically, if it's > 2 semitones off, it will sound bad. 
      // Let's accept all for now, but flag perfect matches.
      
      if (index !== -1) {
        processed.push({
          time: note.time,
          duration: note.duration,
          originalMidi: note.midi,
          noteIndex: index,
          matchedMidi: BOX_NOTES[index].midi,
          isPerfectMatch: diff === 0
        });
      }
    });
  });

  // Sort by time
  return processed.sort((a, b) => a.time - b.time);
}

// Helper to check for collision constraints (notes too close on same line)
export function checkCollisions(notes: ProcessedNote[], minTimeGap: number = 0.2): number[] {
  // Returns indices of notes that collide
  const collisions: number[] = [];
  const lastTimeByNote: Record<number, number> = {};

  notes.forEach((note, idx) => {
    const lastTime = lastTimeByNote[note.noteIndex];
    if (lastTime !== undefined) {
      if (note.time - lastTime < minTimeGap) {
        collisions.push(idx);
      }
    }
    lastTimeByNote[note.noteIndex] = note.time;
  });

  return collisions;
}
