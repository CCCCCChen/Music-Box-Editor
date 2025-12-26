import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';
import { Midi } from '@tonejs/midi';
import type { ProcessedNote } from '../lib/music-box';

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const originalSynthRef = useRef<Tone.PolySynth | null>(null);
  const sequenceRef = useRef<Tone.Part | null>(null);

  useEffect(() => {
    // Initialize synth for Music Box (Pluck/Sine)
    const boxSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.01,
        decay: 0.3,
        sustain: 0,
        release: 0.3,
      }
    }).toDestination();
    
    // Add a bit of reverb for "box" feel
    const reverb = new Tone.Reverb(1.5).toDestination();
    boxSynth.connect(reverb);

    // Initialize synth for Original (Standard)
    const originalSynth = new Tone.PolySynth(Tone.Synth).toDestination();

    synthRef.current = boxSynth;
    originalSynthRef.current = originalSynth;

    return () => {
      boxSynth.dispose();
      reverb.dispose();
      originalSynth.dispose();
    };
  }, []);

  // Update time loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (Tone.Transport.state === 'started') {
        setCurrentTime(Tone.Transport.seconds);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const stop = useCallback(() => {
    Tone.Transport.stop();
    Tone.Transport.cancel();
    if (sequenceRef.current) {
      sequenceRef.current.dispose();
      sequenceRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  const playBoxNotes = useCallback(async (notes: ProcessedNote[]) => {
    await Tone.start();
    stop();

    if (notes.length === 0) return;

    // Calculate duration
    const lastNote = notes[notes.length - 1];
    const songDuration = lastNote.time + 2;
    setDuration(songDuration);

    // Create a Part
    const events = notes.map(note => ({
      time: note.time,
      note: Tone.Frequency(note.matchedMidi, "midi").toNote(),
      duration: 0.1, // Short pluck
    }));

    const part = new Tone.Part((time, value) => {
      synthRef.current?.triggerAttackRelease(value.note, value.duration, time);
    }, events).start(0);

    sequenceRef.current = part;
    
    // Schedule stop at end of song
    Tone.Transport.scheduleOnce(() => {
      stop();
    }, songDuration);

    Tone.Transport.start();
    setIsPlaying(true);
  }, [stop]);

  const playOriginalMidi = useCallback(async (midi: Midi) => {
    await Tone.start();
    stop();

    if (midi.duration === 0) return;
    setDuration(midi.duration);

    const events: { time: number; note: string; duration: number }[] = [];
    
    midi.tracks.forEach(track => {
      track.notes.forEach(note => {
        events.push({
          time: note.time,
          note: note.name,
          duration: note.duration
        });
      });
    });

    const part = new Tone.Part((time, value) => {
      originalSynthRef.current?.triggerAttackRelease(value.note, value.duration, time);
    }, events).start(0);

    sequenceRef.current = part;

    // Schedule stop at end of song
    Tone.Transport.scheduleOnce(() => {
      stop();
    }, midi.duration + 0.5);

    Tone.Transport.start();
    setIsPlaying(true);
  }, [stop]);

  const togglePlay = () => {
    if (Tone.Transport.state === 'started') {
      Tone.Transport.pause();
      setIsPlaying(false);
    } else {
      Tone.Transport.start();
      setIsPlaying(true);
    }
  };

  return {
    isPlaying,
    currentTime,
    duration,
    playBoxNotes,
    playOriginalMidi,
    stop,
    togglePlay
  };
}
