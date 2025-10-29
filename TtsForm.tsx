
import React from 'react';
import { SparklesIcon } from './icons';

interface TtsFormProps {
  text: string;
  setText: (text: string) => void;
  voice: string;
  setVoice: (voice: string) => void;
  style: string;
  setStyle: (style: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const voices = ['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir'];
const styleOptions = [
    { value: '', label: 'Pilih Gaya Cepat' }, { value: 'penuh semangat', label: 'Penuh Semangat' },
    { value: 'tenang dan santai', label: 'Tenang' }, { value: 'formal dan jelas', label: 'Formal' },
    { value: 'gaya pembawa berita', label: 'Gaya Berita' },
];

const TtsForm: React.FC<TtsFormProps> = ({ 
    text, setText, voice, setVoice, style, setStyle, 
    onSubmit, isLoading 
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!isLoading) onSubmit();
    }
  };
  const currentSelectValue = styleOptions.some(opt => opt.value === style) ? style : '';

  return (
    <div className="w-full space-y-6 p-6 bg-gray-800/50 rounded-xl border border-gray-700 shadow-lg">
      <div className="space-y-2">
        <label htmlFor="tts-input" className="block text-lg font-medium text-gray-300">Teks untuk diubah jadi suara</label>
        <textarea id="tts-input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ketik atau tempel teks di sini..." className="w-full h-32 p-3 bg-gray-900 border border-gray-600 rounded-lg resize-y focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200" disabled={isLoading} aria-label="Text to speech input" />
        <p className="text-xs text-gray-500">Tips: Tekan Ctrl+Enter atau ⌘+Enter untuk mengirim.</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Pilih Karakter Suara</label>
          <div className="flex flex-wrap gap-2">
            {voices.map((v) => (
              <button key={v} type="button" onClick={() => setVoice(v)} disabled={isLoading} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${voice === v ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{v}</button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="style-input" className="block text-sm font-medium text-gray-300 mb-2">Gaya Ucapan / Tempo (Opsional)</label>
          <div className="flex flex-col sm:flex-row gap-2">
              <select id="style-preset" aria-label="Pilih gaya ucapan" value={currentSelectValue} onChange={(e) => setStyle(e.target.value)} disabled={isLoading} className="w-full sm:w-auto p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200">
                {styleOptions.map((opt) => (<option key={opt.label} value={opt.value} disabled={opt.value === ''}>{opt.label}</option>))}
              </select>
              <input id="style-input" type="text" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Atau ketik gaya kustom di sini..." className="w-full flex-grow p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200" disabled={isLoading} aria-label="Gaya ucapan atau tempo kustom" />
          </div>
        </div>
      </div>
      <button onClick={onSubmit} disabled={isLoading || !text.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100" aria-label="Generate speech">
        {isLoading ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Membuat suara...</>) 
                 : (<><SparklesIcon />Buat Suara</>)}
      </button>
    </div>
  );
};
export default TtsForm;
