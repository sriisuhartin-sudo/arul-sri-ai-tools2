import React, { useState, useEffect, useCallback } from 'react';
import { CopyIcon, YoutubeIcon, TrashIcon, LinkIcon } from './icons';
import { YoutubeSeoResult, GroundingSource } from '../types';

interface YoutubeSeoDisplayProps {
  result: YoutubeSeoResult | null;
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
        <button onClick={handleCopy} className="absolute top-2 right-2 px-2 py-1 text-xs font-semibold text-gray-300 bg-gray-700/50 rounded-md hover:bg-gray-600 transition-colors">
            {isCopied ? 'Tersalin!' : 'Salin'}
        </button>
    );
};

const GroundingSourcesDisplay: React.FC<{ sources: GroundingSource[] }> = ({ sources }) => (
    <div className="space-y-1">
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

const YoutubeSeoDisplay: React.FC<YoutubeSeoDisplayProps> = ({ result, isLoading, error, onDelete }) => {
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">AI sedang membuat konten SEO...</p>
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
          <YoutubeIcon className="mx-auto h-16 w-16 text-purple-400/50" />
          <p className="mt-2">Judul, deskripsi, dan hashtag akan muncul di sini</p>
        </div>
      );
    }

    const { content, sources } = result;

    return (
      <div className="w-full h-full p-1 space-y-4 overflow-y-auto">
        <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-400">JUDUL VIDEO</h3>
            <div className="relative p-3 bg-gray-900 rounded-lg">
                <p className="text-white pr-16">{content.title}</p>
                <CopyButton textToCopy={content.title} />
            </div>
        </div>
         <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-400">DESKRIPSI</h3>
            <div className="relative p-3 bg-gray-900 rounded-lg max-h-48 overflow-y-auto">
                <p className="text-white whitespace-pre-wrap pr-16">{content.description}</p>
                <CopyButton textToCopy={content.description} />
            </div>
        </div>
        <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-400">HASHTAG</h3>
            <div className="relative p-3 bg-gray-900 rounded-lg">
                <p className="text-purple-400 flex flex-wrap gap-x-2 gap-y-1 text-sm">
                    {content.hashtags.map(tag => <span key={tag}>{tag}</span>)}
                </p>
                 <CopyButton textToCopy={content.hashtags.join(' ')} />
            </div>
        </div>
        {sources && sources.length > 0 && <GroundingSourcesDisplay sources={sources} />}
      </div>
    );
  };

  return (
    <div className="w-full min-h-[460px] lg:min-h-0 lg:h-full bg-gray-800/50 rounded-xl border border-gray-700 flex flex-col justify-between p-2 relative shadow-lg">
      <div className="flex-grow flex items-center justify-center overflow-hidden p-2">
        {renderContent()}
      </div>
      {result && !isLoading && !error && (
        <div className="p-2 border-t border-gray-700/50 flex justify-end">
          <button
            onClick={onDelete}
            className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors"
            aria-label="Delete SEO result"
          >
            <TrashIcon className="h-4 w-4" />
            Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default YoutubeSeoDisplay;