import React, { useEffect, useRef, useState } from 'react';
import { FilmIcon, TrashIcon, PlayIcon, PauseIcon, ImageIcon, LinkIcon } from './icons';
import { WorkflowResult, GroundingSource } from '../types';

interface WorkflowDisplayProps {
  result: WorkflowResult | null;
  audioFile: File | null;
  isLoading: boolean;
  error: string | null;
  onDelete: () => void;
}

const GroundingSourcesDisplay: React.FC<{ sources: GroundingSource[] }> = ({ sources }) => (
    <div className="space-y-1 pt-2">
        <h3 className="text-sm font-semibold text-gray-400 flex items-center gap-2">
            <LinkIcon className="h-4 w-4" />
            SUMBER INFORMASI
        </h3>
        <div className="p-3 bg-gray-900 rounded-lg text-xs space-y-2">
            {sources.map((source, index) => (
                <a 
                    key={index} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block text-purple-400 hover:underline truncate"
                >
                    {source.title || source.uri}
                </a>
            ))}
        </div>
    </div>
);


const WorkflowDisplay: React.FC<WorkflowDisplayProps> = ({ result, audioFile, isLoading, error, onDelete }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    if (audioFile) {
      const url = URL.createObjectURL(audioFile);
      setAudioSrc(url);
      return () => URL.revokeObjectURL(url);
    }
    setAudioSrc(null);
  }, [audioFile]);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const timeUpdate = () => setCurrentTime(audio.currentTime);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', timeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    
    return () => {
      audio.removeEventListener('timeupdate', timeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onPause);
    };
  }, [audioSrc]);

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (audio) {
      if (audio.paused) {
        audio.play();
      } else {
        audio.pause();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    const ms = Math.floor((seconds - Math.floor(seconds)) * 10);
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${ms}`;
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">AI sedang menyinkronkan visual...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-400 p-4">
          <p className="font-semibold">Oops! Terjadi kesalahan.</p>
          <p className="text-sm">{error}</p>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="text-center text-gray-500">
          <FilmIcon className="mx-auto h-16 w-16" />
          <p className="mt-2">Timeline video yang dibuat AI akan muncul di sini</p>
        </div>
      );
    }

    const { timeline, sources } = result;

    return (
      <div className="w-full h-full flex flex-col gap-4">
        {audioSrc && (
          <div className="p-3 bg-gray-900 rounded-lg flex items-center gap-4">
            <button onClick={handlePlayPause} className="text-purple-400 hover:text-purple-300">
              {isPlaying ? <PauseIcon className="h-8 w-8" /> : <PlayIcon className="h-8 w-8" />}
            </button>
            <div className="flex-grow text-sm">
                <p className="font-semibold text-white">Pratinjau Narasi</p>
                <p className="font-mono text-gray-400">{formatTime(currentTime)}</p>
            </div>
            <audio ref={audioRef} src={audioSrc} className="hidden" />
          </div>
        )}
        <div className="flex-grow">
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Timeline Visual ({timeline.length})</h3>
          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
            {timeline.map((item, index) => {
              const isActive = currentTime >= item.start_time && currentTime < item.end_time;
              return (
                <div key={index} className={`p-3 bg-gray-900 rounded-lg flex items-start gap-4 transition-all duration-200 ${isActive ? 'ring-2 ring-purple-500 shadow-lg' : 'border border-transparent'}`}>
                  <div className="flex-shrink-0 pt-1 text-purple-400 font-mono text-sm">{String(index + 1).padStart(2, '0')}</div>
                  <div className="flex-shrink-0 w-16 h-10 flex items-center justify-center bg-gray-700 rounded-md">
                     <ImageIcon className="h-6 w-6 text-gray-500" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="font-semibold text-white truncate">Gambar #{item.image_number}</p>
                    <p className="text-xs text-gray-400 font-mono">{formatTime(item.start_time)} &rarr; {formatTime(item.end_time)}</p>
                    <p className="text-xs text-gray-500 italic mt-1">"{item.reasoning}"</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {sources && sources.length > 0 && <GroundingSourcesDisplay sources={sources} />}
      </div>
    );
  };

  return (
    <div className="w-full min-h-[460px] lg:min-h-0 lg:h-full bg-gray-800/50 rounded-xl border border-gray-700 flex flex-col justify-between p-4 relative shadow-lg">
      <div className="flex-grow flex items-center justify-center overflow-hidden">
        {renderContent()}
      </div>
      {result && !isLoading && !error && (
        <div className="pt-4 border-t border-gray-700/50 flex justify-end">
          <button
            onClick={onDelete}
            className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors"
            aria-label="Delete workflow result"
          >
            <TrashIcon className="h-4 w-4" />
            Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default WorkflowDisplay;