
export interface Silence {
  start: number;
  end: number;
}

export interface ProcessedAudio {
    name: string;
    blob: Blob;
    url: string;
}

export interface AnalysisResult {
  waveform: number[];
  silences: Silence[];
  duration: number;
  processedAudios?: ProcessedAudio[];
}

export type SplitOption = 'remove' | 'keep' | 'segment';

// --- Common AI Generation Types ---
export interface GroundingSource {
    uri: string;
    title: string;
}

export type GenerationMode = 'balanced' | 'fast' | 'accurate' | 'deep';


// --- Workflow Types ---
export interface WorkflowItem {
  image_number: number;
  start_time: number;
  end_time: number;
  reasoning: string;
}

export interface WorkflowResult {
    timeline: WorkflowItem[];
    sources: GroundingSource[] | null;
}

// --- YouTube SEO Types ---
export interface SeoContent {
    title: string;
    description: string;
    hashtags: string[];
}

export interface YoutubeSeoResult {
    content: SeoContent;
    sources: GroundingSource[] | null;
}

// --- Nci Pintar Types ---
export interface NciPintarResult {
    text: string;
    sources: GroundingSource[] | null;
}

// --- Storyboard Types ---
export interface StoryboardFrame {
  frame_number: number;
  shot_type: string;
  narrative_snippet: string;
  image_prompt: string;
  // UI-specific state
  id: string; // for react keys
  generated_image_base64?: string | null;
  generated_image_mime_type?: string;
  is_generating_image?: boolean;
  is_editing_image?: boolean;
}

export interface StoryboardResult {
  frames: StoryboardFrame[];
  sources: GroundingSource[] | null;
}


// --- History Types ---

export type HistoryType = 'youtube' | 'tts' | 'split' | 'workflow' | 'nci' | 'storyboard';

export interface HistoryItem<T> {
    id: number;
    timestamp: number;
    data: T;
}

export interface YoutubeSeoHistoryData {
    audioFileName: string;
    result: YoutubeSeoResult;
    generationMode: GenerationMode;
}

export interface TtsHistoryData {
    originalTtsText: string;
    ttsVoice: string;
    ttsStyle: string;
    generatedAudio: string; // base64 string
}

export interface SplitHistoryData {
    audioFileName: string;
    silenceThreshold: number;
    minSilenceDuration: number;
    silences: Silence[];
    duration: number;
}

export interface WorkflowHistoryData {
    audioFileName: string;
    imageCount: number;
    result: WorkflowResult;
    generationMode: GenerationMode;
}

export interface NciPintarHistoryData {
    prompt: string;
    result: NciPintarResult;
    generationMode: GenerationMode;
}

export interface StoryboardHistoryData {
    narrative: string;
    style: string;
    result: StoryboardResult;
}


export interface History {
    youtubeSeos: HistoryItem<YoutubeSeoHistoryData>[];
    tts: HistoryItem<TtsHistoryData>[];
    splits: HistoryItem<SplitHistoryData>[];
    workflows: HistoryItem<WorkflowHistoryData>[];
    ncis: HistoryItem<NciPintarHistoryData>[];
    storyboards: HistoryItem<StoryboardHistoryData>[];
}

export interface HistoryDataMap {
    youtube: YoutubeSeoHistoryData;
    tts: TtsHistoryData;
    split: SplitHistoryData;
    workflow: WorkflowHistoryData;
    nci: NciPintarHistoryData;
    storyboard: StoryboardHistoryData;
}
