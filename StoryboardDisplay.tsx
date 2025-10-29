
import React, { useState, useCallback, useEffect } from 'react';
import { FilmIcon, TrashIcon, ImageIcon, LinkIcon, SparklesIcon, CopyIcon, PenIcon, DownloadIcon } from './icons';
import { StoryboardResult, GroundingSource, StoryboardFrame } from '../types';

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
            console.error('Gagal menyalin teks: ', err);
        });
    }, [textToCopy]);
    return (
        <button onClick={handleCopy} title="Salin Prompt" className="p-1.5 text-gray-400 bg-gray-800/50 rounded-md hover:bg-gray-700 hover:text-white transition-colors z-10">
            {isCopied ? <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> : <CopyIcon className="h-4 w-4" />}
        </button>
    );
};

const GroundingSourcesDisplay: React.FC<{ sources: GroundingSource[] }> = ({ sources }) => (
    <div className="space-y-1 pt-2">
        <h3 className="text-sm font-semibold text-gray-400 flex items-center gap-2">
            <LinkIcon className="h-4 w-4" />
            SUMBER INFORMASI
        </h3>
        <div className="p-3 bg-gray-900 rounded-lg text-xs space-y-2">
            {sources.map((source, index) => (
                <a key={index} href={source.uri} target="_blank" rel="noopener noreferrer" className="block text-purple-400 hover:underline truncate">
                    {source.title || source.uri}
                </a>
            ))}
        </div>
    </div>
);


const AspectRatioSelector: React.FC<{
    selected: string;
    onSelect: (ratio: any) => void;
    disabled: boolean;
}> = ({ selected, onSelect, disabled }) => {
    const ratios = ["1:1", "16:9", "9:16", "4:3", "3:4"];
    return (
        <div className="flex flex-wrap gap-2">
            {ratios.map(r => (
                <button key={r} onClick={() => onSelect(r)} disabled={disabled} className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${selected === r ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{r}</button>
            ))}
        </div>
    );
}

const ImageEditForm: React.FC<{
    frame: StoryboardFrame;
    onEdit: (frameId: string, editPrompt: string) => void;
}> = ({ frame, onEdit }) => {
    const [editPrompt, setEditPrompt] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editPrompt.trim()) {
            onEdit(frame.id, editPrompt);
            setEditPrompt('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 mt-2">
            <input 
                type="text"
                value={editPrompt}
                onChange={e => setEditPrompt(e.target.value)}
                placeholder="mis: Tambahkan filter retro..."
                className="flex-grow p-2 text-sm bg-gray-900 border border-gray-600 rounded-lg focus:ring-1 focus:ring-purple-500"
                disabled={frame.is_editing_image}
            />
            <button type="submit" disabled={frame.is_editing_image || !editPrompt.trim()} className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600">
                {frame.is_editing_image ? 'Mengedit...' : 'Edit'}
            </button>
        </form>
    );
};


interface StoryboardDisplayProps {
  result: StoryboardResult | null;
  isLoading: boolean;
  error: string | null;
  onDelete: () => void;
  onGenerateImage: (frameId: string, prompt: string, aspectRatio: any) => void;
  onEditImage: (frameId: string, editPrompt: string) => void;
  updateFrame: (frameId: string, updates: Partial<StoryboardFrame>) => void;
}

const StoryboardDisplay: React.FC<StoryboardDisplayProps> = ({ result, isLoading, error, onDelete, onGenerateImage, onEditImage, updateFrame }) => {
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">("16:9");
  const [editingFrameId, setEditingFrameId] = useState<string | null>(null);
  
  const handleDownload = (base64Data: string, fileName: string) => {
      const link = document.createElement('a');
      link.href = `data:image/jpeg;base64,${base64Data}`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-400">
          <svg className="animate-spin h-10 w-10 text-purple-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <p className="text-lg">AI sedang membuat storyboard Anda...</p>
        </div>
      );
    }
    if (error) {
      return (<div className="text-center text-red-400 p-4"><p className="font-semibold">Oops! Terjadi kesalahan.</p><p className="text-sm">{error}</p></div>);
    }
    if (!result) {
      return (<div className="text-center text-gray-500"><FilmIcon className="mx-auto h-16 w-16" /><p className="mt-2">Storyboard yang dibuat AI akan muncul di sini</p></div>);
    }
    
    const { frames, sources } = result;

    return (
      <div className="w-full h-full flex flex-col gap-4">
        <div className="flex-shrink-0 p-3 bg-gray-900 rounded-lg space-y-2">
            <label className="text-sm font-medium text-gray-300">Rasio Aspek Gambar</label>
            <AspectRatioSelector selected={aspectRatio} onSelect={setAspectRatio} disabled={frames.some(f => f.is_generating_image || f.is_editing_image)} />
        </div>
        <div className="flex-grow overflow-y-auto space-y-4 pr-2">
            {frames.map((frame) => (
                <div key={frame.id} className="p-4 bg-gray-900 rounded-lg flex flex-col md:flex-row items-start gap-4">
                    <div className="w-full md:w-1/2 flex-shrink-0">
                        <div className="aspect-video bg-gray-700 rounded-md flex items-center justify-center relative">
                            {frame.is_generating_image || frame.is_editing_image ? (
                                <svg className="animate-spin h-8 w-8 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            ) : frame.generated_image_base64 ? (
                                <img src={`data:image/jpeg;base64,${frame.generated_image_base64}`} alt={`Storyboard frame ${frame.frame_number}`} className="w-full h-full object-contain rounded-md" />
                            ) : (
                                <ImageIcon className="h-12 w-12 text-gray-500" />
                            )}
                             {frame.generated_image_base64 && !frame.is_generating_image && !frame.is_editing_image && (
                                <button
                                    onClick={() => handleDownload(frame.generated_image_base64 as string, `storyboard-frame-${frame.frame_number}.jpeg`)}
                                    className="absolute top-2 right-2 p-2 bg-gray-900/50 rounded-full text-white hover:bg-gray-800 transition-colors z-10"
                                    aria-label={`Unduh frame ${frame.frame_number}`}
                                    title={`Unduh frame ${frame.frame_number}`}
                                >
                                    <DownloadIcon className="h-5 w-5" />
                                </button>
                            )}
                        </div>
                         <div className="flex gap-2 mt-3">
                            <button onClick={() => onGenerateImage(frame.id, frame.image_prompt, aspectRatio)} disabled={frame.is_generating_image || frame.is_editing_image} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-gray-600">
                                <SparklesIcon /> {frame.generated_image_base64 ? 'Buat Ulang' : 'Buat Gambar'}
                            </button>
                            <button onClick={() => setEditingFrameId(editingFrameId === frame.id ? null : frame.id)} disabled={!frame.generated_image_base64 || frame.is_generating_image || frame.is_editing_image} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600">
                                <PenIcon className="h-4 w-4" /> Edit Gambar
                            </button>
                        </div>
                        {editingFrameId === frame.id && <ImageEditForm frame={frame} onEdit={onEditImage} />}
                    </div>
                    <div className="w-full md:w-1/2 space-y-2">
                        <h3 className="font-bold text-lg text-white">Frame {frame.frame_number} <span className="font-normal text-base text-gray-400">({frame.shot_type})</span></h3>
                        <p className="text-sm text-gray-300 leading-relaxed">{frame.narrative_snippet}</p>
                        <div className="p-2 bg-gray-800 rounded-md space-y-1">
                            <label className="text-xs font-semibold text-gray-400">PROMPT GAMBAR</label>
                            <div className="flex items-start gap-2">
                                <p className="flex-grow text-xs text-purple-300 font-mono">{frame.image_prompt}</p>
                                <CopyButton textToCopy={frame.image_prompt} />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
        {sources && sources.length > 0 && <GroundingSourcesDisplay sources={sources} />}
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
          <button onClick={onDelete} className="px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-red-400 bg-gray-700 rounded-lg hover:bg-red-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-colors" aria-label="Hapus storyboard">
            <TrashIcon className="h-4 w-4" /> Hapus Hasil
          </button>
        </div>
      )}
    </div>
  );
};

export default StoryboardDisplay;
