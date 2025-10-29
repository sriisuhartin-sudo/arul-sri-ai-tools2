
import React, { useState, useCallback, useEffect } from 'react';
import { generateYoutubeSeo, generateSpeech, generateWorkflow, generateNciPintarResponse, generateStoryboard, generateImageFromPrompt, editImageWithPrompt } from './services/geminiService';
import { analyzeAudioForSilence, getWaveformData, processAudioSplits } from './services/audioService';
import YoutubeSeoForm from './components/YoutubeSeoForm';
import YoutubeSeoDisplay from './components/YoutubeSeoDisplay';
import TtsForm from './components/TtsForm';
import TtsDisplay from './components/TtsDisplay';
import AudioSplitterForm from './components/AudioSplitterForm';
import AudioSplitterDisplay from './components/AudioSplitterDisplay';
import WorkflowForm from './components/WorkflowForm';
import WorkflowDisplay from './components/WorkflowDisplay';
import NciPintarForm from './components/NciPintarForm';
import NciPintarDisplay from './components/NciPintarDisplay';
import StoryboardForm from './components/StoryboardForm';
import StoryboardDisplay from './components/StoryboardDisplay';
import HistoryPanel from './components/HistoryPanel';
import LoginModal from './components/LoginModal';
import { AnalysisResult, SplitOption, History, HistoryItem, HistoryType, HistoryDataMap, YoutubeSeoResult, WorkflowResult, GenerationMode, NciPintarResult, StoryboardResult, StoryboardFrame } from './types';
import { LoginIcon, LogoutIcon, UserCircleIcon } from './components/icons';


type Mode = 'nci' | 'storyboard' | 'youtube' | 'tts' | 'split' | 'workflow';

const defaultStoryboardStyle = `3D donghua animation, 9:16 vertical ratio. A cozy bedroom with soft morning light filtering in. The consistently hijabi wife (dusty pink syar'i hijab) is seen quietly getting out of bed, while the husband and child are still sleeping soundly. Focus on her peaceful, determined movement.`;

const App: React.FC = () => {
  // Common state
  const [mode, setMode] = useState<Mode>('nci');
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<History>({ ncis: [], youtubeSeos: [], tts: [], splits: [], workflows: [], storyboards: [] });

  // Load user and history from localStorage on initial render
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('ai-tools-currentUser');
      if (storedUser) {
        setCurrentUser(storedUser);
        const storedHistory = localStorage.getItem(`ai-tools-history-${storedUser}`);
        if (storedHistory) {
          const parsedHistory = JSON.parse(storedHistory);
          // Ensure all history arrays exist
          setHistory({
              ncis: [], youtubeSeos: [], tts: [], splits: [], workflows: [], storyboards: [],
              ...parsedHistory
          });
        }
      }
    } catch (error) {
        console.error("Failed to load data from localStorage:", error);
    }
  }, []);

  useEffect(() => {
    let context: AudioContext | null = null;
    if (typeof window !== 'undefined') {
      context = new (window.AudioContext || (window as any).webkitAudioContext)();
      setAudioContext(context);
    }
    return () => {
      context?.close();
    };
  }, []);


  // State for Nci Pintar
  const [nciPintarPrompt, setNciPintarPrompt] = useState<string>('');
  const [nciPintarResult, setNciPintarResult] = useState<NciPintarResult | null>(null);
  const [isNciPintarLoading, setIsNciPintarLoading] = useState<boolean>(false);
  const [nciPintarError, setNciPintarError] = useState<string | null>(null);
  const [nciPintarGenerationMode, setNciPintarGenerationMode] = useState<GenerationMode>('balanced');

  // State for YouTube SEO Generator
  const [youtubeSeoAudioFile, setYoutubeSeoAudioFile] = useState<File | null>(null);
  const [youtubeSeoResult, setYoutubeSeoResult] = useState<YoutubeSeoResult | null>(null);
  const [isYoutubeSeoLoading, setIsYoutubeSeoLoading] = useState<boolean>(false);
  const [youtubeSeoError, setYoutubeSeoError] = useState<string | null>(null);
  const [youtubeSeoGenerationMode, setYoutubeSeoGenerationMode] = useState<GenerationMode>('balanced');


  // State for Text to Speech
  const [ttsText, setTtsText] = useState<string>('');
  const [ttsVoice, setTtsVoice] = useState<string>('Kore');
  const [ttsStyle, setTtsStyle] = useState<string>('');
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);
  const [isTtsLoading, setIsTtsLoading] = useState<boolean>(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  
  // State for Audio Analysis
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [silenceThreshold, setSilenceThreshold] = useState<number>(0.01);
  const [minSilenceDuration, setMinSilenceDuration] = useState<number>(0.5);
  const [splitOption, setSplitOption] = useState<SplitOption>('keep');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);


  // State for Workflow Editor
  const [workflowAudio, setWorkflowAudio] = useState<File | null>(null);
  const [workflowImageCount, setWorkflowImageCount] = useState<number>(10);
  const [workflowResult, setWorkflowResult] = useState<WorkflowResult | null>(null);
  const [isWorkflowLoading, setIsWorkflowLoading] = useState<boolean>(false);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const [workflowGenerationMode, setWorkflowGenerationMode] = useState<GenerationMode>('balanced');

  // State for Storyboard
  const [storyboardNarrative, setStoryboardNarrative] = useState<string>('');
  const [storyboardStyle, setStoryboardStyle] = useState<string>(defaultStoryboardStyle);
  const [storyboardResult, setStoryboardResult] = useState<StoryboardResult | null>(null);
  const [isStoryboardLoading, setIsStoryboardLoading] = useState<boolean>(false);
  const [storyboardError, setStoryboardError] = useState<string | null>(null);

  const addHistoryItem = useCallback(<T extends HistoryType>(type: T, data: HistoryDataMap[T]) => {
    setHistory(prevHistory => {
        const newHistoryItem: HistoryItem<any> = {
            id: Date.now(),
            timestamp: Date.now(),
            data: data
        };

        const updatedHistory = { ...prevHistory };
        switch(type) {
            case 'nci':
                updatedHistory.ncis = [newHistoryItem, ...prevHistory.ncis];
                break;
            case 'youtube':
                updatedHistory.youtubeSeos = [newHistoryItem, ...prevHistory.youtubeSeos];
                break;
            case 'tts':
                updatedHistory.tts = [newHistoryItem, ...prevHistory.tts];
                break;
            case 'split':
                updatedHistory.splits = [newHistoryItem, ...prevHistory.splits];
                break;
            case 'workflow':
                updatedHistory.workflows = [newHistoryItem, ...prevHistory.workflows];
                break;
            case 'storyboard':
                updatedHistory.storyboards = [newHistoryItem, ...prevHistory.storyboards];
                break;
        }

        if (currentUser) {
            try {
                localStorage.setItem(`ai-tools-history-${currentUser}`, JSON.stringify(updatedHistory));
            } catch (error) {
                console.error("Failed to save history to localStorage:", error);
            }
        }
        return updatedHistory;
    });
  }, [currentUser]);

  const handleDeleteHistoryItem = useCallback((type: HistoryType, id: number) => {
    setHistory(prevHistory => {
        const updatedHistory = { ...prevHistory };
        let key: keyof History;

        switch(type) {
            case 'nci': key = 'ncis'; break;
            case 'youtube': key = 'youtubeSeos'; break;
            case 'tts': key = 'tts'; break;
            case 'split': key = 'splits'; break;
            case 'workflow': key = 'workflows'; break;
            case 'storyboard': key = 'storyboards'; break;
            default: return prevHistory;
        }
        
        updatedHistory[key] = (updatedHistory[key] as any[]).filter(item => item.id !== id);

        if (currentUser) {
            try {
                localStorage.setItem(`ai-tools-history-${currentUser}`, JSON.stringify(updatedHistory));
            } catch (error) {
                console.error("Failed to update history in localStorage:", error);
            }
        }
        return updatedHistory;
    });
  }, [currentUser]);


  const handleLogin = (email: string) => {
    if (!email || !email.includes('@')) {
        alert("Please enter a valid email address.");
        return;
    }
    const sanitizedEmail = email.trim();
    setCurrentUser(sanitizedEmail);
    localStorage.setItem('ai-tools-currentUser', sanitizedEmail);

    const storedHistory = localStorage.getItem(`ai-tools-history-${sanitizedEmail}`);
    if (storedHistory) {
         const parsedHistory = JSON.parse(storedHistory);
         setHistory({
              ncis: [], youtubeSeos: [], tts: [], splits: [], workflows: [], storyboards: [],
              ...parsedHistory
          });
    } else {
        setHistory({ ncis: [], youtubeSeos: [], tts: [], splits: [], workflows: [], storyboards: [] });
    }
    setIsLoginModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ai-tools-currentUser');
    setHistory({ ncis: [], youtubeSeos: [], tts: [], splits: [], workflows: [], storyboards: [] });
  };

  const handleGenerateNciPintar = useCallback(async () => {
    if (!nciPintarPrompt.trim()) {
      setNciPintarError('Silakan masukkan prompt atau pertanyaan.');
      return;
    }
    setIsNciPintarLoading(true);
    setNciPintarError(null);
    setNciPintarResult(null);

    try {
      const result = await generateNciPintarResponse(nciPintarPrompt, nciPintarGenerationMode);
      setNciPintarResult(result);
      if (currentUser) {
        addHistoryItem('nci', { 
            prompt: nciPintarPrompt, 
            result, 
            generationMode: nciPintarGenerationMode 
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui.';
      setNciPintarError(errorMessage);
    } finally {
      setIsNciPintarLoading(false);
    }
  }, [nciPintarPrompt, currentUser, addHistoryItem, nciPintarGenerationMode]);

  const handleGenerateYoutubeSeo = useCallback(async () => {
    if (!youtubeSeoAudioFile) {
      setYoutubeSeoError('Silakan unggah file audio.');
      return;
    }
    setIsYoutubeSeoLoading(true);
    setYoutubeSeoError(null);
    setYoutubeSeoResult(null);

    try {
      const result = await generateYoutubeSeo(youtubeSeoAudioFile, youtubeSeoGenerationMode);
      setYoutubeSeoResult(result);
      if (currentUser) {
        addHistoryItem('youtube', { 
            audioFileName: youtubeSeoAudioFile.name, 
            result, 
            generationMode: youtubeSeoGenerationMode 
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui.';
      setYoutubeSeoError(errorMessage);
    } finally {
      setIsYoutubeSeoLoading(false);
    }
  }, [youtubeSeoAudioFile, currentUser, addHistoryItem, youtubeSeoGenerationMode]);

  const handleGenerateSpeech = useCallback(async () => {
    if (!ttsText.trim()) {
      setTtsError('Silakan masukkan teks untuk diubah menjadi suara.');
      return;
    }
    setIsTtsLoading(true);
    setTtsError(null);
    setGeneratedAudio(null);

    try {
      const audioData = await generateSpeech(ttsText, ttsVoice, ttsStyle);
      setGeneratedAudio(audioData);
      
      if (currentUser) {
        addHistoryItem('tts', { 
            originalTtsText: ttsText,
            ttsVoice, 
            ttsStyle,
            generatedAudio: audioData,
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui.';
      setTtsError(errorMessage);
    } finally {
      setIsTtsLoading(false);
    }
  }, [ttsText, ttsVoice, ttsStyle, currentUser, addHistoryItem]);
  
  const handleAnalyzeAudio = useCallback(async () => {
    if (!audioFile || !audioContext) {
      setAnalysisError('Silakan pilih file audio terlebih dahulu.');
      return;
    }
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);

    try {
      const arrayBuffer = await audioFile.arrayBuffer();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      
      const silences = await analyzeAudioForSilence(audioBuffer, silenceThreshold, minSilenceDuration);
      const waveform = await getWaveformData(audioBuffer);
      
      const processedAudios = await processAudioSplits(audioBuffer, silences, splitOption);
      const result: AnalysisResult = { 
          waveform, 
          silences, 
          duration: audioBuffer.duration, 
          processedAudios,
      };
      setAnalysisResult(result);

      if (currentUser) {
         addHistoryItem('split', {
            audioFileName: audioFile.name,
            silenceThreshold,
            minSilenceDuration,
            silences: result.silences,
            duration: result.duration,
        });
      }

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? `Gagal memproses audio: ${err.message}` : 'Terjadi kesalahan yang tidak diketahui saat menganalisis audio.';
      setAnalysisError(errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  }, [audioFile, audioContext, silenceThreshold, minSilenceDuration, splitOption, currentUser, addHistoryItem]);

  const handleGenerateWorkflow = useCallback(async () => {
    if (!workflowAudio || workflowImageCount <= 0) {
      setWorkflowError('Silakan unggah satu file audio dan masukkan jumlah gambar yang valid.');
      return;
    }
    setIsWorkflowLoading(true);
    setWorkflowError(null);
    setWorkflowResult(null);
    try {
        const result = await generateWorkflow(workflowAudio, workflowImageCount, workflowGenerationMode);
        setWorkflowResult(result);

        if (currentUser) {
            addHistoryItem('workflow', {
                audioFileName: workflowAudio.name,
                imageCount: workflowImageCount,
                result: result,
                generationMode: workflowGenerationMode
            });
        }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? `Gagal membuat workflow: ${err.message}` : 'Terjadi kesalahan yang tidak diketahui saat membuat workflow.';
      setWorkflowError(errorMessage);
    } finally {
        setIsWorkflowLoading(false);
    }
  }, [workflowAudio, workflowImageCount, currentUser, addHistoryItem, workflowGenerationMode]);

  const handleGenerateStoryboard = useCallback(async () => {
    if (!storyboardNarrative.trim()) {
        setStoryboardError("Silakan masukkan narasi cerita.");
        return;
    }
    setIsStoryboardLoading(true);
    setStoryboardError(null);
    setStoryboardResult(null);

    try {
        const result = await generateStoryboard(storyboardNarrative, storyboardStyle);
        setStoryboardResult(result);

        if (currentUser) {
            addHistoryItem('storyboard', {
                narrative: storyboardNarrative,
                style: storyboardStyle,
                result: result,
            });
        }
    } catch (err) {
      const errorMessage = err instanceof Error ? `Gagal membuat storyboard: ${err.message}` : 'Terjadi kesalahan yang tidak diketahui.';
      setStoryboardError(errorMessage);
    } finally {
        setIsStoryboardLoading(false);
    }
  }, [storyboardNarrative, storyboardStyle, currentUser, addHistoryItem]);
  
  const handleUpdateFrameState = useCallback((frameId: string, updates: Partial<StoryboardFrame>) => {
      setStoryboardResult(prevResult => {
          if (!prevResult) return null;
          return {
              ...prevResult,
              frames: prevResult.frames.map(f => f.id === frameId ? { ...f, ...updates } : f)
          };
      });
  }, []);

  const handleGenerateImageForFrame = useCallback(async (frameId: string, prompt: string, aspectRatio: any) => {
    handleUpdateFrameState(frameId, { is_generating_image: true });
    try {
        const imageBase64 = await generateImageFromPrompt(prompt, aspectRatio);
        handleUpdateFrameState(frameId, { generated_image_base64: imageBase64, generated_image_mime_type: 'image/jpeg' });
    } catch (err) {
        console.error("Image generation failed for frame " + frameId, err);
        // Optionally set an error state on the frame itself
    } finally {
        handleUpdateFrameState(frameId, { is_generating_image: false });
    }
  }, [handleUpdateFrameState]);

  const handleEditImageForFrame = useCallback(async (frameId: string, editPrompt: string) => {
    const frame = storyboardResult?.frames.find(f => f.id === frameId);
    if (!frame?.generated_image_base64 || !frame.generated_image_mime_type) {
        console.error("Cannot edit image: No base image data found.");
        return;
    }

    handleUpdateFrameState(frameId, { is_editing_image: true });
    try {
        const editedImageBase64 = await editImageWithPrompt(frame.generated_image_base64, frame.generated_image_mime_type, editPrompt);
        handleUpdateFrameState(frameId, { generated_image_base64: editedImageBase64, generated_image_mime_type: 'image/jpeg' });
    } catch (err) {
        console.error("Image editing failed for frame " + frameId, err);
    } finally {
        handleUpdateFrameState(frameId, { is_editing_image: false });
    }
  }, [storyboardResult?.frames, handleUpdateFrameState]);

  const handleLoadHistory = (type: HistoryType, id: number) => {
      if (type === 'nci') {
          const item = history.ncis.find(h => h.id === id);
          if (item) {
              setMode('nci');
              setNciPintarPrompt(item.data.prompt);
              setNciPintarResult(item.data.result);
              setNciPintarGenerationMode(item.data.generationMode || 'balanced');
              setNciPintarError(null);
          }
      } else if (type === 'youtube') {
          const item = history.youtubeSeos.find(h => h.id === id);
          if (item) {
              setMode('youtube');
              setYoutubeSeoAudioFile(null);
              setYoutubeSeoResult(item.data.result);
              setYoutubeSeoGenerationMode(item.data.generationMode || 'balanced');
              setYoutubeSeoError(null);
          }
      } else if (type === 'tts') {
          const item = history.tts.find(h => h.id === id);
          if (item) {
              setMode('tts');
              setTtsText(item.data.originalTtsText);
              setTtsVoice(item.data.ttsVoice);
              setTtsStyle(item.data.ttsStyle);
              setGeneratedAudio(item.data.generatedAudio);
              setTtsError(null);
          }
      } else if (type === 'split') {
          const item = history.splits.find(h => h.id === id);
          if (item) {
              setMode('split');
              setAudioFile(null);
              setSilenceThreshold(item.data.silenceThreshold);
              setMinSilenceDuration(item.data.minSilenceDuration);
              setAnalysisResult({
                  waveform: [], 
                  silences: item.data.silences,
                  duration: item.data.duration,
                  processedAudios: [],
              });
              setAnalysisError(null);
          }
      } else if (type === 'workflow') {
        const item = history.workflows.find(h => h.id === id);
        if (item) {
            setMode('workflow');
            setWorkflowAudio(null);
            setWorkflowImageCount(item.data.imageCount);
            setWorkflowResult(item.data.result);
            setWorkflowGenerationMode(item.data.generationMode || 'balanced');
            setWorkflowError(null);
        }
      } else if (type === 'storyboard') {
        const item = history.storyboards.find(h => h.id === id);
        if (item) {
            setMode('storyboard');
            setStoryboardNarrative(item.data.narrative);
            setStoryboardStyle(item.data.style);
            setStoryboardResult(item.data.result);
            setStoryboardError(null);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteNciPintarResult = () => setNciPintarResult(null);
  const handleDeleteYoutubeSeoResult = () => {
    setYoutubeSeoResult(null);
    setYoutubeSeoAudioFile(null);
  };
  const handleDeleteAudio = () => {
    setGeneratedAudio(null);
  };
  const handleDeleteAnalysis = () => {
    if(analysisResult?.processedAudios) {
        analysisResult.processedAudios.forEach(audio => URL.revokeObjectURL(audio.url));
    }
    setAnalysisResult(null);
    setAudioFile(null);
  };
   const handleDeleteWorkflow = () => {
    setWorkflowResult(null);
    setWorkflowAudio(null);
    setWorkflowImageCount(10);
  };
  const handleDeleteStoryboard = () => {
    setStoryboardResult(null);
    setStoryboardError(null);
  };

  const renderContent = () => {
    switch (mode) {
      case 'nci':
        return (
           <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/2 flex flex-col">
              <NciPintarForm
                prompt={nciPintarPrompt}
                setPrompt={setNciPintarPrompt}
                generationMode={nciPintarGenerationMode}
                setGenerationMode={setNciPintarGenerationMode}
                onSubmit={handleGenerateNciPintar}
                isLoading={isNciPintarLoading}
              />
            </div>
            <div className="lg:w-1/2 flex flex-col">
              <NciPintarDisplay
                result={nciPintarResult}
                isLoading={isNciPintarLoading}
                error={nciPintarError}
                onDelete={handleDeleteNciPintarResult}
              />
            </div>
          </main>
        );
      case 'storyboard':
        return (
           <main className="w-full max-w-5xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3 flex flex-col">
              <StoryboardForm
                narrative={storyboardNarrative}
                setNarrative={setStoryboardNarrative}
                style={storyboardStyle}
                setStyle={setStoryboardStyle}
                onSubmit={handleGenerateStoryboard}
                isLoading={isStoryboardLoading}
              />
            </div>
            <div className="lg:w-2/3 flex flex-col">
              <StoryboardDisplay
                result={storyboardResult}
                isLoading={isStoryboardLoading}
                error={storyboardError}
                onDelete={handleDeleteStoryboard}
                onGenerateImage={handleGenerateImageForFrame}
                onEditImage={handleEditImageForFrame}
                updateFrame={handleUpdateFrameState}
              />
            </div>
          </main>
        );
      case 'workflow':
        return (
           <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3 flex flex-col">
              <WorkflowForm
                audioFile={workflowAudio}
                setAudioFile={setWorkflowAudio}
                imageCount={workflowImageCount}
                setImageCount={setWorkflowImageCount}
                generationMode={workflowGenerationMode}
                setGenerationMode={setWorkflowGenerationMode}
                onSubmit={handleGenerateWorkflow}
                isLoading={isWorkflowLoading}
              />
            </div>
            <div className="lg:w-2/3 flex flex-col">
              <WorkflowDisplay
                result={workflowResult}
                audioFile={workflowAudio}
                isLoading={isWorkflowLoading}
                error={workflowError}
                onDelete={handleDeleteWorkflow}
              />
            </div>
          </main>
        );
      case 'split':
        return (
          <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3 flex flex-col">
              <AudioSplitterForm
                audioFile={audioFile}
                setAudioFile={setAudioFile}
                silenceThreshold={silenceThreshold}
                setSilenceThreshold={setSilenceThreshold}
                minSilenceDuration={minSilenceDuration}
                setMinSilenceDuration={setMinSilenceDuration}
                splitOption={splitOption}
                setSplitOption={setSplitOption}
                onSubmit={handleAnalyzeAudio}
                isLoading={isAnalyzing}
              />
            </div>
            <div className="lg:w-2/3 flex flex-col">
              <AudioSplitterDisplay
                result={analysisResult}
                isLoading={isAnalyzing}
                error={analysisError}
                onDelete={handleDeleteAnalysis}
              />
            </div>
          </main>
        );
      case 'tts':
        return (
           <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/2 flex flex-col">
              <TtsForm
                text={ttsText}
                setText={setTtsText}
                voice={ttsVoice}
                setVoice={setTtsVoice}
                style={ttsStyle}
                setStyle={setTtsStyle}
                onSubmit={handleGenerateSpeech}
                isLoading={isTtsLoading}
              />
            </div>
            <div className="lg:w-1/2 flex flex-col">
              <TtsDisplay
                audioSrc={generatedAudio}
                isLoading={isTtsLoading}
                error={ttsError}
                onDelete={handleDeleteAudio}
              />
            </div>
          </main>
        );
      case 'youtube':
      default:
        return (
          <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            <div className="lg:w-2/3 flex flex-col">
              <YoutubeSeoForm
                audioFile={youtubeSeoAudioFile}
                setAudioFile={setYoutubeSeoAudioFile}
                generationMode={youtubeSeoGenerationMode}
                setGenerationMode={setYoutubeSeoGenerationMode}
                onSubmit={handleGenerateYoutubeSeo}
                isLoading={isYoutubeSeoLoading}
              />
            </div>
            <div className="lg:w-1/3 flex flex-col">
              <YoutubeSeoDisplay
                result={youtubeSeoResult}
                isLoading={isYoutubeSeoLoading}
                error={youtubeSeoError}
                onDelete={handleDeleteYoutubeSeoResult}
              />
            </div>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <header className="w-full max-w-5xl mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
            Arul & Sri AI Tools
          </h1>
          <p className="mt-2 text-gray-400">Pilih alat AI yang ingin Anda gunakan.</p>
        </div>
         <div className="flex-shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-3 bg-gray-800/50 p-2 rounded-lg">
              <UserCircleIcon className="h-6 w-6 text-purple-400"/>
              <span className="text-sm text-gray-300 font-medium hidden md:inline">{currentUser}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 bg-gray-700 text-gray-300 hover:bg-gray-600"
                aria-label="Logout"
              >
                <LogoutIcon/>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 bg-gray-700 text-gray-300 hover:bg-gray-600"
            >
              <LoginIcon/>
              Login dengan Email
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-wrap justify-center gap-2 mb-8 bg-gray-800 p-1 rounded-lg shadow-md">
        <button
          onClick={() => setMode('nci')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'nci' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Nci Pintar
        </button>
         <button
          onClick={() => setMode('storyboard')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'storyboard' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Storyboard AI
        </button>
        <button
          onClick={() => setMode('youtube')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'youtube' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          YouTube by Arul
        </button>
        <button
          onClick={() => setMode('tts')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'tts' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Text to Speech
        </button>
        <button
          onClick={() => setMode('split')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'split' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Analisis Audio
        </button>
         <button
          onClick={() => setMode('workflow')}
          className={`px-4 sm:px-6 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            mode === 'workflow' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Sinkronisasi Visual
        </button>
      </div>
      
      {renderContent()}
      
      {currentUser && <HistoryPanel history={history} onLoadHistory={handleLoadHistory} onDeleteHistoryItem={handleDeleteHistoryItem} />}

      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={handleLogin}
      />

      <footer className="mt-12 text-center text-gray-500 text-sm">
        <p>Powered by Gemini API & Web Audio API</p>
      </footer>
    </div>
  );
};

export default App;
