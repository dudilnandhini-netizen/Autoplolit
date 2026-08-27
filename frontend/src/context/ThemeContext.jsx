import React, { createContext, useContext, useState, useEffect } from 'react';
import soundEngine from '../utils/soundEngine.js';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [ambientType, setAmbientType] = useState('none');
  const [ambientVolume, setAmbientVolume] = useState(0.35);
  const [isMuted, setIsMuted] = useState(false);

  // Sound Engine sync
  const handleAmbientChange = (type) => {
    setAmbientType(type);
    soundEngine.startAmbient(type);
  };

  const handleVolumeChange = (vol) => {
    setAmbientVolume(vol);
    soundEngine.setAmbientVolume(vol);
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  return (
    <ThemeContext.Provider
      value={{
        ambientType,
        setAmbientType: handleAmbientChange,
        ambientVolume,
        setAmbientVolume: handleVolumeChange,
        isMuted,
        toggleMute
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export default ThemeContext;
