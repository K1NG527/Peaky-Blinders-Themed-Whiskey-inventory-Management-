import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { useCharacter } from '@/context/CharacterContext';

interface AudioPlayerProps {
  audioUrl: string;
}

export function AudioPlayer({ audioUrl }: AudioPlayerProps) {
  const { theme } = useCharacter();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) { audio.pause(); }
    else { audio.play().catch(() => { }); }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const toggleMute = useCallback(() => setIsMuted(m => !m), []);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <audio ref={audioRef} src={audioUrl} loop preload="none" />

      <motion.div
        className="glass-card rounded-full overflow-hidden cursor-pointer"
        animate={{ width: expanded ? 240 : 48, height: 48 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        onClick={() => !expanded && setExpanded(true)}
        style={{
          borderColor: isPlaying ? `rgba(${theme.accentRgb}, 0.2)` : undefined,
          boxShadow: isPlaying ? `0 0 30px rgba(${theme.accentRgb}, 0.1)` : undefined,
        }}
      >
        <div className="flex items-center h-full px-3 gap-3">
          {/* Vinyl disc / Play button */}
          <button onClick={(e) => { e.stopPropagation(); togglePlay(); }}
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
            style={{ background: `rgba(${theme.accentRgb}, 0.15)` }}>
            {isPlaying ? (
              <div className={`w-5 h-5 rounded-full border-2 border-dashed ${isPlaying ? 'vinyl-disc' : 'vinyl-disc paused'}`}
                style={{ borderColor: theme.accent }}>
                <div className="w-1.5 h-1.5 rounded-full mx-auto mt-[5px]" style={{ background: theme.accent }} />
              </div>
            ) : (
              <Play className="w-3 h-3" style={{ color: theme.accent }} />
            )}
          </button>

          {/* Expanded controls */}
          <AnimatePresence>
            {expanded && (
              <motion.div className="flex items-center gap-3 flex-1 min-w-0"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <div className="flex-1 min-w-0">
                  <p className="font-cinzel text-[9px] tracking-[0.1em] uppercase truncate" style={{ color: theme.accent }}>
                    Red Right Hand
                  </p>
                  <p className="text-[8px] text-paper/30 truncate">Nick Cave & The Bad Seeds</p>
                </div>

                {/* Volume */}
                <button onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="flex-shrink-0">
                  {isMuted ? <VolumeX className="w-3 h-3 text-paper/40" /> : <Volume2 className="w-3 h-3 text-paper/40" />}
                </button>

                <input type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume}
                  onChange={(e) => { setVolume(parseFloat(e.target.value)); setIsMuted(false); }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-14 h-1 accent-current appearance-none rounded-full"
                  style={{ accentColor: theme.accent, background: `rgba(${theme.accentRgb}, 0.15)` }} />

                {/* Close */}
                <button onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
                  className="text-paper/30 hover:text-paper/60 text-xs flex-shrink-0">
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Collapsed: just show pause icon if playing */}
          {!expanded && isPlaying && (
            <Pause className="w-3 h-3 absolute right-3" style={{ color: theme.accent }} />
          )}
        </div>
      </motion.div>
    </div>
  );
}
