import React from 'react';
import { SparklesIcon } from './icons';
import { GenerationMode } from '../types';

interface NciPintarFormProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  generationMode: GenerationMode;
  setGenerationMode: (mode: GenerationMode) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const generationOptions: { id: GenerationMode; label: string; description: string }[] = [
    { id: 'balanced', label: 'Seimbang', description: 'Kombinasi terbaik kualitas dan kecepatan.'},
    { id: 'fast', label: 'Cepat', description: 'Respons super cepat untuk tugas sederhana.'},
    { id: 'accurate', label: 'Akurat & Terkini', description: 'Gunakan Google Search untuk info faktual.'},
    { id: 'deep', label: 'Analisis Mendalam', description: 'Untuk tugas kompleks yang butuh penalaran.'},
];

const NciPintarForm: React.FC<NciPintarFormProps> = ({ 
    prompt, setPrompt, 
    generationMode, setGenerationMode,
    onSubmit, isLoading 
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!isLoading) onSubmit();
    }
  };

  return (
    <div className="w-full space-y-6 p-6 bg-gray-800/50 rounded-xl border border-gray-700 shadow-lg">
      <div className="space-y-2">
        <label htmlFor="nci-prompt-input" className="block text-lg font-medium text-gray-300">Tanya Nci Pintar</label>
        <textarea 
          id="nci-prompt-input" 
          value={prompt} 
          onChange={(e) => setPrompt(e.target.value)} 
          onKeyDown={handleKeyDown} 
          placeholder="Tulis pertanyaan, perintah, atau ide Anda di sini..." 
          className="w-full h-40 p-3 bg-gray-900 border border-gray-600 rounded-lg resize-y focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200" 
          disabled={isLoading} 
          aria-label="Prompt for Nci Pintar" 
        />
        <p className="text-xs text-gray-500">Tips: Tekan Ctrl+Enter atau ⌘+Enter untuk mengirim.</p>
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
        disabled={isLoading || !prompt.trim()}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
        aria-label="Submit to Nci Pintar"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Nci sedang berpikir...
          </>
        ) : (
          <>
            <SparklesIcon />
            Kirim ke Nci
          </>
        )}
      </button>
    </div>
  );
};

export default NciPintarForm;