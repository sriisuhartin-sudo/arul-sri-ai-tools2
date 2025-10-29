import React, { useState, useEffect, useCallback } from 'react';
import { SparklesIcon, TrashIcon, LinkIcon, CopyIcon } from './icons';
import { NciPintarResult, GroundingSource } from '../types';

interface NciPintarDisplayProps {
  result: NciPintarResult | null;
  isLoading: boolean;
  error: string | null;
  onDelete: () => void;
}

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [isCopied, setIsCopied] = useState(false);
    useEffect(() => {
        if (isCopied) {
            const timer = setTimeout(() => setIsCopied(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [isCopied]);
    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    }, [textToCopy]);
    return (
        <button onClick={handleCopy} className="absolute top-3 right-3 px-3 py-1.5 text-xs font-semibold text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700 hover:text-white transition-colors z-10 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" aria-label="Salin teks">
            {isCopied ? 'Tersalin!' : 'Salin'}
        </button>
    );
};

const GroundingSourcesDisplay: React.FC<{ sources: GroundingSource[] }> = ({ sources }) => (
    <div className="space-y-1 mt-4 border-t border-gray-700 pt-3">
        <h3 className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
            <LinkIcon className="h-3 w-3" />
            SUMBER INFORMASI
        </h3>
        <div className="p-2 bg-gray-900 rounded-lg text-xs space-y-1.5">
            {sources.map((source, index) => (
                <a key={index} href={source.uri} target="_blank" rel="noopener noreferrer" className="block text-purple-400 hover:underline truncate">
                    {source.title || source.uri}
                </a>
            ))}
        </div>
    </div>
);


const NciPintarDisplay: React.FC<NciPintarDisplayProps> = ({ result, isLoading, error, onDelete }) => {
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">Nci sedang berpikir...</p>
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
          <SparklesIcon />
          <p className="mt-2">Jawaban dari Nci Pintar akan muncul di sini</p>
        </div>
      );
    }

    const { text, sources } = result;

    return (
      <div className="w-full h-full flex flex-col">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">JAWABAN DARI NCI PINTAR</h3>
          <div className="relative flex-grow p-4 bg-gray-900 rounded-lg border border-gray-700 overflow-y-auto">
              <p className="text-gray-200 whitespace-pre-wrap text-sm leading-relaxed pr-12">{text}</p>
              <CopyButton textToCopy={text} />
               {sources && sources.length > 0 && <GroundingSourcesDisplay sources={sources} />}
          </div>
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
          <button onClick={onDelete} className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors" aria-label="Hapus hasil">
            <TrashIcon className="h-4 w-4" />
            Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default NciPintarDisplay;