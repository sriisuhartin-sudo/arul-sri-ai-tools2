
import React, { useEffect, useRef, useState } from 'react';
import { WaveformIcon, TrashIcon, PlayIcon, DownloadIcon, PauseIcon } from './icons';
import { AnalysisResult } from '../types';

interface AudioSplitterDisplayProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  onDelete: () => void;
}

const AudioSplitterDisplay: React.FC<AudioSplitterDisplayProps> = ({ result, isLoading, error, onDelete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
        const handleEnded = () => setPlayingUrl(null);
        audioEl.addEventListener('ended', handleEnded);
        return () => audioEl.removeEventListener('ended', handleEnded);
    }
  }, []);

  const handlePlayPause = (url: string) => {
      if (audioRef.current) {
          if (playingUrl === url) {
              audioRef.current.pause();
              setPlayingUrl(null);
          } else {
              audioRef.current.src = url;
              audioRef.current.play();
              setPlayingUrl(url);
          }
      }
  };


  useEffect(() => {
    if (result && canvasRef.current) {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      const { waveform, silences, duration } = result;
      const width = canvas.width;
      const height = canvas.height;
      const middle = height / 2;

      context.clearRect(0, 0, width, height);
      context.strokeStyle = '#a855f7'; // purple-500
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(0, middle);

      waveform.forEach((val, i) => {
        const x = (i / waveform.length) * width;
        const y = (1 - val) * middle;
        context.lineTo(x, y);
      });
      context.stroke();

      context.fillStyle = 'rgba(239, 68, 68, 0.4)'; // red-500 with alpha
      silences.forEach(({ start, end }) => {
        const startX = (start / duration) * width;
        const endX = (end / duration) * width;
        context.fillRect(startX, 0, endX - startX, height);
      });
    }
  }, [result]);
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">AI sedang menganalisis audio...</p>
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
          <WaveformIcon className="mx-auto h-16 w-16" />
          <p className="mt-2">Hasil analisis audio akan muncul di sini</p>
        </div>
      );
    }

    return (
      <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-2">
        <div>
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Visualisasi Audio</h3>
          <canvas ref={canvasRef} width="600" height="100" className="w-full bg-gray-900 rounded-lg border border-gray-700"></canvas>
        </div>
        <div className="flex-grow">
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Jeda Terdeteksi ({result.silences.length})</h3>
          {result.silences.length > 0 ? (
            <ul className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {result.silences.map(({ start, end }, index) => (
                <li key={index} className="flex items-center justify-between p-2 bg-gray-900 rounded-md text-sm">
                  <span className="font-mono text-purple-400">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-gray-300">
                    Mulai: <span className="font-semibold text-white">{start.toFixed(2)}s</span>
                  </span>
                  <span className="text-gray-300">
                    Selesai: <span className="font-semibold text-white">{end.toFixed(2)}s</span>
                  </span>
                   <span className="text-gray-400">
                    Durasi: <span className="font-semibold text-red-400">{(end - start).toFixed(2)}s</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
             <p className="text-gray-500 text-sm">Tidak ada jeda signifikan yang terdeteksi dengan pengaturan saat ini.</p>
          )}
        </div>
        {result.processedAudios && result.processedAudios.length > 0 && (
            <div className="pt-2">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Hasil Audio ({result.processedAudios.length})</h3>
              <audio ref={audioRef} className="hidden" />
              <ul className="space-y-2 max-h-40 overflow-y-auto pr-2">
                {result.processedAudios.map((audio, index) => (
                  <li key={index} className="flex items-center justify-between p-2 bg-gray-900 rounded-md text-sm">
                    <span className="font-mono text-gray-300">{audio.name}</span>
                    <div className="flex items-center gap-3">
                        <button onClick={() => handlePlayPause(audio.url)} className="text-purple-400 hover:text-purple-300" aria-label={playingUrl === audio.url ? 'Pause' : 'Play'}>
                           {playingUrl === audio.url ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
                        </button>
                        <a href={audio.url} download={audio.name} className="text-gray-400 hover:text-white" aria-label="Download">
                           <DownloadIcon className="h-5 w-5" />
                        </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
      </div>
    );
  };

  return (
    <div className="w-full min-h-[460px] lg:min-h-0 lg:h-full bg-gray-800/50 rounded-xl border border-gray-700 flex flex-col justify-between p-4 relative shadow-lg">
      <div className="flex-grow flex items-center justify-center overflow-auto">
        {renderContent()}
      </div>
      {result && !isLoading && !error && (
        <div className="pt-4 border-t border-gray-700/50 flex justify-end">
          <button
            onClick={onDelete}
            className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors"
            aria-label="Delete analysis result"
          >
            <TrashIcon className="h-4 w-4" />
            Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default AudioSplitterDisplay;
