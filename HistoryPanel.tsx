import React, { useState } from 'react';
import { History, HistoryType } from '../types';
import { PenIcon, SpeakerIcon, WaveformIcon, HistoryIcon, FilmIcon, TrashIcon, SparklesIcon } from './icons';

interface HistoryPanelProps {
  history: History;
  onLoadHistory: (type: HistoryType, id: number) => void;
  onDeleteHistoryItem: (type: HistoryType, id: number) => void;
}

type HistoryTab = 'ncis' | 'youtubeSeos' | 'tts' | 'splits' | 'workflows' | 'storyboards';

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onLoadHistory, onDeleteHistoryItem }) => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('ncis');
  
  const renderTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
  };

  const renderEmptyState = (message: string) => (
    <div className="text-center text-gray-500 py-10">
      <p>{message}</p>
    </div>
  );
  
  const renderNciPintar = () => {
    if (!history.ncis?.length) return renderEmptyState('Belum ada riwayat Nci Pintar untuk pengguna ini.');
    return (
        <div className="space-y-3">
            {history.ncis.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                    <div className="flex-shrink-0 text-purple-400"><SparklesIcon /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Prompt: "{item.data.prompt}"</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('nci', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('nci', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };

  const renderYoutubeSeos = () => {
    if (!history.youtubeSeos.length) return renderEmptyState('Belum ada riwayat SEO YouTube untuk pengguna ini.');
    return (
        <div className="space-y-3">
            {history.youtubeSeos.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                    <div className="flex-shrink-0 text-purple-400"><PenIcon className="h-5 w-5" /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Konten SEO untuk: "{item.data.audioFileName}"</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('youtube', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('youtube', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };
  
  const renderTts = () => {
    if (!history.tts.length) return renderEmptyState('Belum ada riwayat text-to-speech untuk pengguna ini.');
     return (
        <div className="space-y-3">
            {history.tts.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                     <div className="flex-shrink-0 text-purple-400"><SpeakerIcon className="h-5 w-5" /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Audio untuk: "{item.data.originalTtsText}"</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('tts', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('tts', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };
  
  const renderSplits = () => {
    if (!history.splits.length) return renderEmptyState('Belum ada riwayat analisis audio untuk pengguna ini.');
     return (
        <div className="space-y-3">
            {history.splits.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                    <div className="flex-shrink-0 text-purple-400"><WaveformIcon className="h-5 w-5" /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Analisis untuk: "{item.data.audioFileName}"</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('split', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('split', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };
  
  const renderWorkflows = () => {
    if (!history.workflows?.length) return renderEmptyState('Belum ada riwayat sinkronisasi visual untuk pengguna ini.');
     return (
        <div className="space-y-3">
            {history.workflows.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                    <div className="flex-shrink-0 text-purple-400"><FilmIcon className="h-5 w-5" /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Workflow untuk: "{item.data.audioFileName}"</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('workflow', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('workflow', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };

  const renderStoryboards = () => {
    if (!history.storyboards?.length) return renderEmptyState('Belum ada riwayat storyboard untuk pengguna ini.');
     return (
        <div className="space-y-3">
            {history.storyboards.map(item => (
                <div key={item.id} className="p-3 bg-gray-800 rounded-lg flex justify-between items-center gap-4">
                    <div className="flex-shrink-0 text-purple-400"><FilmIcon className="h-5 w-5" /></div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-400 truncate">Storyboard: "{item.data.narrative.substring(0, 40)}..."</p>
                        <p className="text-xs text-gray-500">{renderTimestamp(item.timestamp)}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <button onClick={() => onLoadHistory('storyboard', item.id)} className="px-3 py-1 text-xs font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors">Muat</button>
                        <button onClick={() => onDeleteHistoryItem('storyboard', item.id)} className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-md transition-colors" aria-label="Hapus item riwayat">
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
  };


  return (
    <section className="w-full max-w-4xl mt-12">
        <div className="flex items-center gap-3 mb-4">
            <HistoryIcon className="h-6 w-6 text-gray-400"/>
            <h2 className="text-2xl font-bold text-gray-300">Riwayat Tersimpan</h2>
        </div>
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg">
        <div className="flex border-b border-gray-700 overflow-x-auto">
          <button
            onClick={() => setActiveTab('ncis')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'ncis' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            Nci Pintar ({history.ncis?.length || 0})
          </button>
           <button
            onClick={() => setActiveTab('storyboards')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'storyboards' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            Storyboard ({history.storyboards?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('youtubeSeos')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'youtubeSeos' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            YouTube ({history.youtubeSeos.length})
          </button>
          <button
            onClick={() => setActiveTab('tts')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'tts' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            TTS ({history.tts.length})
          </button>
          <button
            onClick={() => setActiveTab('splits')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'splits' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            Analisis Audio ({history.splits.length})
          </button>
           <button
            onClick={() => setActiveTab('workflows')}
            className={`flex-1 p-3 text-sm font-semibold transition-colors duration-200 min-w-max ${activeTab === 'workflows' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
          >
            Workflows ({history.workflows?.length || 0})
          </button>
        </div>
        <div className="p-4 max-h-96 overflow-y-auto">
            {activeTab === 'ncis' && renderNciPintar()}
            {activeTab === 'youtubeSeos' && renderYoutubeSeos()}
            {activeTab === 'tts' && renderTts()}
            {activeTab === 'splits' && renderSplits()}
            {activeTab === 'workflows' && renderWorkflows()}
            {activeTab === 'storyboards' && renderStoryboards()}
        </div>
      </div>
    </section>
  );
};

export default HistoryPanel;