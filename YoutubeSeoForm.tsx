import React from 'react';
import { SparklesIcon, SpeakerIcon } from './icons';
import { GenerationMode } from '../types';

interface YoutubeSeoFormProps {
  audioFile: File | null;
  setAudioFile: (file: File | null) => void;
  generationMode: GenerationMode;
  setGenerationMode: (mode: GenerationMode) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const generationOptions: { id: GenerationMode; label: string; description: string }[] = [
    { id: 'balanced', label: 'Seimbang', description: 'Kombinasi terbaik antara kualitas dan kecepatan (Rekomendasi).'},
    { id: 'fast', label: 'Cepat', description: 'Respons super cepat, cocok untuk draf awal.'},
    { id: 'accurate', label: 'Akurat & Terkini', description: 'Menggunakan Google Search untuk data terbaru (Hasil mungkin bervariasi).'},
    { id: 'deep', label: 'Analisis Mendalam', description: 'Untuk audio yang kompleks, butuh waktu lebih lama.'},
];

const YoutubeSeoForm: React.FC<YoutubeSeoFormProps> = ({ 
    audioFile, setAudioFile, 
    generationMode, setGenerationMode,
    onSubmit, isLoading 
}) => {
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };

  const truncateFileName = (name: string, maxLength = 25) => {
    if (name.length <= maxLength) return name;
    const extension = name.split('.').pop();
    const nameWithoutExt = name.substring(0, name.lastIndexOf('.'));
    return `${nameWithoutExt.substring(0, maxLength - 3 - (extension?.length || 0))}...${extension}`;
  };

  return (
    <div className="w-full space-y-6 p-6 bg-gray-800/50 rounded-xl border border-gray-700 shadow-lg">
      <div className="space-y-2">
        <label htmlFor="audio-upload" className="block text-lg font-medium text-gray-300">
          Unggah Audio untuk Konten
        </label>
        <label className={`w-full flex flex-col items-center justify-center p-4 h-32 bg-gray-900 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-800/50 transition-colors ${isLoading && 'cursor-not-allowed opacity-50'}`}>
            <SpeakerIcon className="h-8 w-8 text-gray-500 mb-2" />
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
         <p className="text-xs text-gray-500">AI akan menganalisis audio ini untuk membuat judul, deskripsi, & hashtag.</p>
      </div>

       <div className="space-y-2">
          <label className="block text-lg font-medium text-gray-300">
            Mode Generasi AI
          </label>
          <div className="space-y-2">
            {generationOptions.map((option) => (
              <div
                key={option.id}
                onClick={() => !isLoading && setGenerationMode(option.id)}
                className={`p-3 rounded-lg cursor-pointer transition-all border-2 ${
                  generationMode === option.id
                    ? 'bg-purple-900/50 border-purple-600'
                    : 'bg-gray-900/50 border-gray-700 hover:border-gray-500'
                }`}
              >
                <p className="font-semibold text-white">{option.label}</p>
                <p className="text-xs text-gray-400">{option.description}</p>
              </div>
            ))}
          </div>
        </div>

      <button
        onClick={onSubmit}
        disabled={isLoading || !audioFile}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
        aria-label="Generate SEO content from audio"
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
            Buat Konten SEO
          </>
        )}
      </button>
    </div>
  );
};

export default YoutubeSeoForm;