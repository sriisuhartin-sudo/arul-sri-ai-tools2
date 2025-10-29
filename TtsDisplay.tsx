
import React, { useState, useEffect, useCallback } from 'react';
import { SpeakerIcon, PlayIcon, DownloadIcon, TrashIcon, PauseIcon } from './icons';
import { createWavBlob } from '../services/audioService';

interface TtsDisplayProps {
  audioSrc: string | null;
  isLoading: boolean;
  error: string | null;
  onDelete: () => void;
}

// Audio decoding utilities
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const TtsDisplay: React.FC<TtsDisplayProps> = ({ audioSrc, isLoading, error, onDelete }) => {
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [audioSourceNode, setAudioSourceNode] = useState<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    let context: AudioContext | null = null;
    if (typeof window !== 'undefined') {
      context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      setAudioContext(context);
    }
    return () => {
      context?.close();
    };
  }, []);

  useEffect(() => {
    if (audioSrc && audioContext) {
      const processAudio = async () => {
        try {
          if (isPlaying && audioSourceNode) {
            audioSourceNode.stop();
          }
          const rawData = decode(audioSrc);
          const buffer = await decodeAudioData(rawData, audioContext, 24000, 1);
          setAudioBuffer(buffer);
        } catch (e) {
          console.error("Failed to decode audio data", e);
        }
      };
      processAudio();
    } else {
      setAudioBuffer(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioSrc, audioContext]);
  
  const handlePlay = useCallback(() => {
    if (!audioBuffer || !audioContext) return;
    if (isPlaying && audioSourceNode) {
      audioSourceNode.stop();
      setIsPlaying(false);
      return;
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();
    setIsPlaying(true);
    setAudioSourceNode(source);
    source.onended = () => {
      setIsPlaying(false);
      setAudioSourceNode(null);
    };
  }, [audioBuffer, audioContext, isPlaying, audioSourceNode]);

  const handleDownload = useCallback(() => {
    if (!audioSrc) return;
    try {
      const rawData = decode(audioSrc);
      const pcmData = new Int16Array(rawData.buffer);
      const blob = createWavBlob(pcmData, 24000, 1);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'arul-sri-ai-speech.wav';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to create WAV file for download", e);
    }
  }, [audioSrc]);

  const handleDelete = () => {
    if (isPlaying && audioSourceNode) {
        audioSourceNode.stop();
    }
    setAudioBuffer(null);
    onDelete();
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">AI sedang berbicara...</p>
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

    if (!audioBuffer) {
      return (
        <div className="text-center text-gray-500">
          <SpeakerIcon className="mx-auto h-16 w-16" />
          <p className="mt-2">Audio yang dibuat AI akan muncul di sini</p>
        </div>
      );
    }

    return (
        <div className="w-full h-full flex flex-col gap-4">
             <div className={'flex-shrink-0 p-3 bg-gray-900 rounded-lg flex items-center justify-between gap-4 my-auto'}>
                <button onClick={handlePlay} className="p-3 flex items-center justify-center text-white bg-purple-600 rounded-full hover:bg-purple-700 transition-colors" aria-label={isPlaying ? "Jeda audio" : "Putar audio"}>
                    {isPlaying ? <PauseIcon className="h-6 w-6" /> : <PlayIcon className="h-6 w-6" />}
                </button>
                <div className="flex-grow text-center">
                    <p className="text-sm text-gray-300">Durasi Audio</p>
                    <p className="font-mono text-lg font-semibold text-white">{formatDuration(audioBuffer.duration)}</p>
                </div>
                <button onClick={handleDownload} className="p-3 flex items-center justify-center text-gray-300 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors" aria-label="Unduh audio">
                    <DownloadIcon className="h-6 w-6" />
                </button>
            </div>
        </div>
    );
  };

  return (
    <div className="w-full min-h-[460px] lg:min-h-0 lg:h-full bg-gray-800/50 rounded-xl border border-gray-700 flex flex-col justify-between p-4 relative shadow-lg">
      <div className="flex-grow flex items-center justify-center overflow-hidden">
        {renderContent()}
      </div>
       {audioBuffer && !isLoading && !error && (
        <div className="pt-4 border-t border-gray-700/50 flex justify-end">
          <button onClick={handleDelete} className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors" aria-label="Hapus hasil audio">
            <TrashIcon className="h-4 w-4" />
            Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default TtsDisplay;
