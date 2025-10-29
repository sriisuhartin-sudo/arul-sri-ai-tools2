
import React from 'react';
import { SparklesIcon } from './icons';

interface StoryboardFormProps {
  narrative: string;
  setNarrative: (text: string) => void;
  style: string;
  setStyle: (text: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const defaultStyle = `3D donghua animation, 9:16 vertical ratio. A cozy bedroom with soft morning light filtering in. The consistently hijabi wife (dusty pink syar'i hijab) is seen quietly getting out of bed, while the husband and child are still sleeping soundly. Focus on her peaceful, determined movement.`;

const StoryboardForm: React.FC<StoryboardFormProps> = ({ 
    narrative, setNarrative, style, setStyle,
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
        <label htmlFor="narrative-input" className="block text-lg font-medium text-gray-300">1. Narasi Cerita Anda</label>
        <textarea id="narrative-input" value={narrative} onChange={(e) => setNarrative(e.target.value)} onKeyDown={handleKeyDown} placeholder="Tempel cerita lengkap Anda di sini..." className="w-full h-40 p-3 bg-gray-900 border border-gray-600 rounded-lg resize-y focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200" disabled={isLoading} aria-label="Narrative input" />
      </div>
       <div className="space-y-2">
        <label htmlFor="style-input" className="block text-lg font-medium text-gray-300">2. Prompt Gaya Visual</label>
        <textarea id="style-input" value={style} onChange={(e) => setStyle(e.target.value)} onKeyDown={handleKeyDown} placeholder={defaultStyle} className="w-full h-32 p-3 bg-gray-900 border border-gray-600 rounded-lg resize-y focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200" disabled={isLoading} aria-label="Visual style prompt" />
      </div>
      <button onClick={onSubmit} disabled={isLoading || !narrative.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100" aria-label="Generate storyboard">
        {isLoading ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Membuat Storyboard...</>) 
                 : (<><SparklesIcon />Buat Storyboard</>)}
      </button>
    </div>
  );
};
export default StoryboardForm;
