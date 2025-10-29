import React from 'react';
import { SparklesIcon, SpeakerIcon, ImageIcon } from './icons';
import { GenerationMode } from '../types';

interface WorkflowFormProps {
  audioFile: File | null;
  setAudioFile: (file: File | null) => void;
  imageCount: number;
  setImageCount: (count: number) => void;
  generationMode: GenerationMode;
  setGenerationMode: (mode: GenerationMode) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const generationOptions: { id: GenerationMode; label: string; description: string }[] = [
    { id: 'balanced', label: 'Seimbang', description: 'Kualitas dan kecepatan terbaik (Rekomendasi).'},
    { id: 'fast', label: 'Cepat', description: 'Respons cepat untuk draf kasar.'},
    { id: 'accurate', label: 'Akurat & Terkini', description: 'Gunakan Google Search untuk info terbaru.'},
    { id: 'deep', label: 'Analisis Mendalam', description: 'Untuk narasi kompleks, butuh waktu lebih.'},
];

const WorkflowForm: React.FC<WorkflowFormProps> = ({
  audioFile,
  setAudioFile,
  imageCount,
  setImageCount,
  generationMode,
  setGenerationMode,
  onSubmit,
  isLoading
}) => {

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
          1. Unggah Audio Narasi
        </label>
        <label className={`w-full flex items-center justify-center p-4 h-24 bg-gray-900 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-800/50 transition-colors ${isLoading && 'cursor-not-allowed opacity-50'}`}>
            <div className="flex items-center gap-3 text-center">
                <SpeakerIcon className="h-8 w-8 text-gray-500 flex-shrink-0" />
                {audioFile ? (
                    <span className="text-sm text-purple-400 font-semibold">{truncateFileName(audioFile.name)}</span>
                ) : (
                    <span className="text-sm text-gray-400">Pilih satu file audio</span>
                )}
            </div>
            <input
                id="audio-upload"
                type="file"
                accept="audio/*"
                onChange={handleAudioChange}
                className="hidden"
                disabled={isLoading}
            />
        </label>
      </div>

      <div className="space-y-2">
        <label htmlFor="image-count-input" className="block text-lg font-medium text-gray-300">
          2. Masukkan Jumlah Gambar
        </label>
        <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <ImageIcon className="h-5 w-5 text-gray-500"/>
            </div>
            <input
            id="image-count-input"
            type="number"
            value={imageCount}
            onChange={(e) => setImageCount(parseInt(e.target.value, 10) || 0)}
            min="1"
            placeholder="Contoh: 15"
            className="w-full p-3 pl-10 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200"
            disabled={isLoading}
            aria-label="Number of images"
            />
        </div>
      </div>

      <div className="space-y-2">
          <label className="block text-lg font-medium text-gray-300">
            3. Mode Generasi AI
          </label>
          <div className="space-y-2">
            {generationOptions.map((option) => (
              <div
                key={option.id}
                onClick={() => !isLoading && setGenerationMode(option.id)}
                className={`p-2 rounded-lg cursor-pointer transition-all border-2 ${
                  generationMode === option.id
                    ? 'bg-purple-900/50 border-purple-600'
                    : 'bg-gray-900/50 border-gray-700 hover:border-gray-500'
                }`}
              >
                <p className="font-semibold text-white text-sm">{option.label}</p>
                <p className="text-xs text-gray-400">{option.description}</p>
              </div>
            ))}
          </div>
        </div>
      
      <button
        onClick={onSubmit}
        disabled={isLoading || !audioFile || imageCount <= 0}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
        aria-label="Generate visual workflow"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Membuat workflow...
          </>
        ) : (
          <>
            <SparklesIcon />
            Buat Timeline
          </>
        )}
      </button>
    </div>
  );
};

export default WorkflowForm;