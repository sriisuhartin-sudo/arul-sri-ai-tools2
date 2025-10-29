import { GenerateContentResponse } from "@google/genai";
import { YoutubeSeoResult, WorkflowItem, GenerationMode, GroundingSource, SeoContent, WorkflowResult, NciPintarResult, StoryboardResult, StoryboardFrame } from '../types';

const PROXY_URL = '/.netlify/functions/gemini-proxy';

// Helper function to call our secure proxy
async function callProxy(tool: string, payload: any) {
    const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tool, payload }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Request failed with status ${response.status}`);
    }
    return response.json();
}


const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const extractGroundingSources = (response: GenerateContentResponse): GroundingSource[] | null => {
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (!chunks) return null;
    
    return chunks
        .map(chunk => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Sumber tidak diketahui'
        }))
        .filter(source => source.uri);
};

const parseSeoText = (text: string): SeoContent => {
    const titleMatch = text.match(/\[TITLE\]\n?([\s\S]*?)\n?(\[DESCRIPTION\]|$)/);
    const descriptionMatch = text.match(/\[DESCRIPTION\]\n?([\s\S]*?)\n?(\[HASHTAGS\]|$)/);
    const hashtagsMatch = text.match(/\[HASHTAGS\]\n?([\s\S]*)/);

    const title = titleMatch ? titleMatch[1].trim() : 'Judul tidak dapat dibuat';
    const description = descriptionMatch ? descriptionMatch[1].trim() : 'Deskripsi tidak dapat dibuat.';
    const hashtags = hashtagsMatch ? hashtagsMatch[1].trim().split(/\s+/).filter(h => h.startsWith('#')) : [];
    
    return { title, description, hashtags };
};

const parseWorkflowText = (text: string, imageCount: number): WorkflowItem[] => {
    try {
        const segments = text.split(/\[IMAGE \d+\]/i).filter(s => s.trim() !== '');
        if (segments.length === 0) throw new Error("No segments found");

        return segments.map((segment, index) => {
            const startTimeMatch = segment.match(/start_time:\s*(\d+\.?\d*)/);
            const endTimeMatch = segment.match(/end_time:\s*(\d+\.?\d*)/);
            const reasoningMatch = segment.match(/reasoning:\s*([\s\S]*)/);

            if (!startTimeMatch || !endTimeMatch || !reasoningMatch) {
                throw new Error(`Gagal mem-parsing segmen #${index + 1}`);
            }

            return {
                image_number: index + 1,
                start_time: parseFloat(startTimeMatch[1]),
                end_time: parseFloat(endTimeMatch[1]),
                reasoning: reasoningMatch[1].trim(),
            };
        });
    } catch (e) {
        console.error("Failed to parse workflow text:", e);
        return [{ image_number: 1, start_time: 0, end_time: 0, reasoning: `Gagal mem-parsing workflow dari AI. Coba lagi atau gunakan mode lain. Error: ${(e as Error).message}` }];
    }
};


export const generateYoutubeSeo = async (audioFile: File, mode: GenerationMode): Promise<YoutubeSeoResult> => {
    try {
        const audioPart = await fileToGenerativePart(audioFile);
        const response: GenerateContentResponse = await callProxy('youtube', { audioPart, mode });
        
        const sources = extractGroundingSources(response);
        let content: SeoContent;

        if (mode === 'accurate') {
            content = parseSeoText(response.text);
        } else {
            const jsonString = response.text.trim();
            content = JSON.parse(jsonString);
        }
        
        if (!content.title || !content.description || !Array.isArray(content.hashtags)) {
            throw new Error("Invalid structure received from API.");
        }

        return { content, sources };

    } catch (error) {
        console.error("Error generating YouTube SEO:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal menghasilkan konten SEO. Silakan coba lagi.");
    }
};

export const generateSpeech = async (text: string, voice: string, style: string): Promise<string> => {
    const prompt = style ? `Ucapkan dengan gaya ${style}: ${text}` : text;
    try {
        const data = await callProxy('tts', { prompt, voice });
        return data.audio;
    } catch (error) {
        console.error("Error generating speech:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal menghasilkan suara. Silakan coba lagi.");
    }
};

export const generateWorkflow = async (audioFile: File, imageCount: number, mode: GenerationMode): Promise<WorkflowResult> => {
    try {
        const audioPart = await fileToGenerativePart(audioFile);
        const response: GenerateContentResponse = await callProxy('workflow', { audioPart, imageCount, mode });
        
        const sources = extractGroundingSources(response);
        let timeline: WorkflowItem[];

        if (mode === 'accurate') {
            timeline = parseWorkflowText(response.text, imageCount);
        } else {
            const jsonString = response.text.trim();
            timeline = JSON.parse(jsonString);
        }
        
        if (!Array.isArray(timeline)) {
             throw new Error("Invalid structure received from API. Expected an array.");
        }
        return { timeline, sources };

    } catch (error) {
        console.error("Error generating workflow:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal membuat workflow. Silakan coba lagi.");
    }
};

export const generateNciPintarResponse = async (prompt: string, mode: GenerationMode): Promise<NciPintarResult> => {
    try {
        const response: GenerateContentResponse = await callProxy('nci', { prompt, mode });
        const sources = extractGroundingSources(response);
        return { text: response.text.trim(), sources };
    } catch (error) {
        console.error("Error in Nci Pintar:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal mendapatkan respons dari Nci Pintar. Silakan coba lagi.");
    }
};

export const generateStoryboard = async (narrative: string, style: string): Promise<StoryboardResult> => {
    const prompt = `
        Anda adalah seorang sutradara dan seniman storyboard profesional dengan kemampuan analisis narasi yang sangat tajam.
        Tugas Anda adalah membaca narasi cerita berikut, menganalisisnya secara mendalam, dan memecahnya menjadi serangkaian frame storyboard yang logis, sinematik, dan optimal.
        **PRINSIP UTAMA:**
        1.  **PROTOKOL PENGUNCIAN KARAKTER (SANGAT PENTING):** Penampilan karakter HARUS 100% KONSISTEN. Deskripsikan karakter secara sangat rinci di 'image_prompt' untuk frame PERTAMA, lalu WAJIB SALIN & TEMPEL deskripsi itu ke setiap 'image_prompt' berikutnya.
        2.  **PEMBAGIAN ADEGAN AKURAT:** Pecah narasi menjadi adegan-adegan kunci.
        3.  **SINEMATIK DAN EFEKTIF:** Gunakan jenis shot yang bervariasi.
        **OUTPUT YANG DIHARAPKAN:**
        Hasilkan HANYA output JSON yang valid. Untuk setiap frame, sediakan: frame_number, shot_type, narrative_snippet, image_prompt.
        ---
        Narasi Cerita:
        ${narrative}
        ---
        Gaya Visual yang Diinginkan:
        ---
        ${style}
        ---
        `;

    try {
        const response: GenerateContentResponse = await callProxy('storyboard', { prompt });
        const sources = extractGroundingSources(response);
        
        const jsonString = response.text.trim();
        const parsedJson = JSON.parse(jsonString);
        const frames: Omit<StoryboardFrame, 'id'>[] = parsedJson.frames;

        if (!Array.isArray(frames)) {
            throw new Error("Struktur tidak valid diterima dari API. Diharapkan sebuah array.");
        }
        
        return { frames: frames.map(f => ({...f, id: `${Date.now()}-${f.frame_number}`})), sources };
    } catch (error) {
        console.error("Error generating storyboard:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal membuat storyboard. Silakan coba lagi atau gunakan mode lain.");
    }
};

export const generateImageFromPrompt = async (prompt: string, aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9"): Promise<string> => {
    try {
        const data = await callProxy('generateImage', { prompt, aspectRatio });
        return data.image;
    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal menghasilkan gambar. Silakan coba lagi.");
    }
};


export const editImageWithPrompt = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    try {
        const data = await callProxy('editImage', { base64ImageData, mimeType, prompt });
        return data.image;
    } catch (error) {
        console.error("Error editing image:", error);
        if (error instanceof Error) throw error;
        throw new Error("Gagal mengedit gambar. Silakan coba lagi.");
    }
};
