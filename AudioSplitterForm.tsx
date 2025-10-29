import React from 'react';
import { SparklesIcon, UploadIcon } from './icons';
import { SplitOption } from '../types';

interface AudioSplitterFormProps {
  audioFile: File | null;
  setAudioFile: (file: File | null) => void;
  silenceThreshold: number;
  setSilenceThreshold: (threshold: number) => void;
  minSilenceDuration: number;
  setMinSilenceDuration: (duration: number) => void;
  splitOption: SplitOption;
  setSplitOption: (option: SplitOption) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const splitOptions: { id: SplitOption; label: string; description: string }[] = [
    { id: 'keep', label: 'Hanya Deteksi', description: 'Analisis dan tampilkan jeda tanpa mengubah audio.'},
    { id: 'remove', label: 'Hapus Jeda', description: 'Buat file audio baru dengan semua jeda dihilangkan.'},
    { id: 'segment', label: 'Segmentasikan', description: 'Potong audio menjadi beberapa file berdasarkan jeda.' },
];

const AudioSplitterForm: React.FC<AudioSplitterFormProps> = ({
  audioFile,
  setAudioFile,
  silenceThreshold,
  setSilenceThreshold,
  minSilenceDuration,
  setMinSilenceDuration,
  splitOption,
  setSplitOption,
  onSubmit,
  isLoading
}) => {

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };
  
  const truncateFileName = (name: string, maxLength = 20) => {
    if (name.length <= maxLength) return name;
    const extension = name.split('.').pop();
    const nameWithoutExt = name.substring(0, name.lastIndexOf('.'));
    return `${nameWithoutExt.substring(0, maxLength - 3 - (extension?.length || 0))}...${extension}`;
  };

  return (
    <div className="w-full space-y-6 p-6 bg-gray-800/50 rounded-xl border border-gray-700 shadow-lg">
      <div className="space-y-2">
        <label htmlFor="audio-upload" className="block text-lg font-medium text-gray-300">
          Unggah Audio
        </label>
        <label className={`w-full flex flex-col items-center justify-center p-4 h-24 bg-gray-900 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-800/50 transition-colors ${isLoading && 'cursor-not-allowed opacity-50'}`}>
            <UploadIcon className="h-8 w-8 text-gray-500 mb-2" />
            {audioFile ? (
                <span className="text-center text-sm text-purple-400 font-semibold">{truncateFileName(audioFile.name)}</span>
            ) : (
                <span className="text-center text-sm text-gray-400">Klik untuk memilih file audio</span>
            )}
            <input
            id="audio-upload"
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isLoading}
            />
        </label>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-300">Pengaturan Teknis</h3>
        <div>
            <label htmlFor="sensitivity-slider" className="block text-sm font-medium text-gray-300">
                Sensitivitas Hening <span className="text-gray-400 font-mono text-xs">{silenceThreshold.toFixed(3)}</span>
            </label>
            <input
                id="sensitivity-slider"
                type="range"
                min="0.001"
                max="0.1"
                step="0.001"
                value={silenceThreshold}
                onChange={(e) => setSilenceThreshold(parseFloat(e.target.value))}
                disabled={isLoading}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                aria-label="Silence sensitivity"
            />
        </div>
        <div>
            <label htmlFor="duration-slider" className="block text-sm font-medium text-gray-300">
                Durasi Hening Minimum <span className="text-gray-400 font-mono text-xs">{minSilenceDuration.toFixed(2)}s</span>
            </label>
            <input
                id="duration-slider"
                type="range"
                min="0.1"
                max="2.0"
                step="0.05"
                value={minSilenceDuration}
                onChange={(e) => setMinSilenceDuration(parseFloat(e.target.value))}
                disabled={isLoading}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                aria-label="Minimum silence duration"
            />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-300">
                Aksi Pemrosesan Audio
            </label>
            <div className="flex flex-col sm:flex-row gap-2 rounded-lg bg-gray-900 p-1 mt-1">
                {splitOptions.map((option) => (
                <button
                    key={option.id}
                    type="button"
                    onClick={() => setSplitOption(option.id)}
                    disabled={isLoading}
                    className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 text-center ${
                    splitOption === option.id
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-transparent text-gray-300 hover:bg-gray-700'
                    }`}
                >
                    {option.label}
                </button>
                ))}
            </div>
        </div>
      </div>
      
      <button
        onClick={onSubmit}
        disabled={isLoading || !audioFile}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
        aria-label="Analyze audio for silence"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Menganalisis audio...
          </>
        ) : (
          <>
            <SparklesIcon />
            Analisis Audio
          </>
        )}
      </button>
    </div>
  );
};

export default AudioSplitterForm;