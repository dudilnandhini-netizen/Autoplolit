import React from 'react';
import { 
  Headphones, 
  Waves, 
  CloudRain, 
  Radio, 
  Volume2, 
  VolumeX, 
  Sliders
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

const SOUNDSCAPES = [
  { id: 'none', label: 'Off', icon: VolumeX },
  { id: 'binaural-40hz', label: '40Hz Binaural Waves', icon: Waves },
  { id: 'rain', label: 'Calm Rain', icon: CloudRain },
  { id: 'deep-focus', label: 'Deep Drone', icon: Radio },
  { id: 'white-noise', label: 'White Noise', icon: Headphones }
];

export default function AmbientSoundBar() {
  const { 
    ambientType, 
    setAmbientType, 
    ambientVolume, 
    setAmbientVolume,
    isMuted,
    toggleMute 
  } = useTheme();

  return (
    <div className="p-3.5 rounded-2xl glass-panel-subtle border border-slate-800 flex flex-wrap items-center justify-between gap-4">
      {/* Soundscape selector */}
      <div className="flex items-center gap-2 overflow-x-auto py-0.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mr-2 shrink-0">
          <Headphones className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline">Focus Audio:</span>
        </div>

        <div className="flex items-center gap-1.5">
          {SOUNDSCAPES.map((sound) => {
            const Icon = sound.icon;
            const isActive = ambientType === sound.id;
            return (
              <button
                key={sound.id}
                type="button"
                onClick={() => setAmbientType(sound.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{sound.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Volume slider */}
      {ambientType !== 'none' && (
        <div className="flex items-center gap-2.5 shrink-0 pl-2 border-l border-slate-800">
          <button
            type="button"
            onClick={toggleMute}
            className="text-slate-400 hover:text-slate-200 p-1"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : ambientVolume}
            onChange={(e) => setAmbientVolume(Number(e.target.value))}
            className="w-20 sm:w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            title={`Volume: ${Math.round(ambientVolume * 100)}%`}
          />
        </div>
      )}
    </div>
  );
}
