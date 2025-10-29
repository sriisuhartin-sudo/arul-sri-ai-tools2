import { Handler, HandlerEvent, HandlerContext } from "@netlify/functions";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { GenerationMode } from "../../src/types";

// Inisialisasi AI Client di dalam handler atau di scope global fungsi
// Pastikan API_KEY diambil dari environment variables di Netlify
const getAi = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable is not set.");
    }
    return new GoogleGenAI({ apiKey });
};

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const ai = getAi();
        const body = JSON.parse(event.body || '{}');
        const { tool, payload } = body;

        let response;

        switch (tool) {
            case 'nci': {
                const { prompt, mode } = payload;
                let model = 'gemini-2.5-flash';
                let config: any = {};
                if (mode === 'fast') model = 'gemini-2.5-flash-lite';
                if (mode === 'deep') { model = 'gemini-2.5-pro'; config.thinkingConfig = { thinkingBudget: 32768 }; }
                if (mode === 'accurate') config.tools = [{ googleSearch: {} }];

                response = await ai.models.generateContent({ model, contents: prompt, config });
                break;
            }
            case 'youtube': {
                const { audioPart, mode } = payload;
                let model = 'gemini-2.5-pro';
                let config: any = {};
                let promptText = `
                    Anda adalah seorang ahli SEO YouTube yang sangat berpengalaman. 
                    Analisis transkrip audio yang diberikan dan buatkan konten SEO berikut:
                    1.  **Judul Video**: Buat 1 judul yang menarik, informatif, dan dioptimalkan untuk pencarian.
                    2.  **Deskripsi Video**: Tulis deskripsi yang komprehensif, mencakup ringkasan konten, poin-poin penting, dan ajakan bertindak.
                    3.  **Hashtag**: Berikan 5-7 hashtag yang relevan dan populer.
                `;

                switch (mode) {
                    case 'fast': model = 'gemini-2.5-flash-lite'; break;
                    case 'deep': config.thinkingConfig = { thinkingBudget: 32768 }; break;
                    case 'accurate':
                        model = 'gemini-2.5-flash';
                        config.tools = [{ googleSearch: {} }];
                        promptText += `\nPastikan output menggunakan format yang ketat berikut:\n[TITLE]\nJudul Anda di sini\n[DESCRIPTION]\nDeskripsi Anda di sini\n[HASHTAGS]\n#hashtag1 #hashtag2`;
                        break;
                    case 'balanced': default:
                         promptText += '\nPastikan output hanya berupa JSON yang valid.';
                         config.responseMimeType = 'application/json';
                         config.responseSchema = { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, hashtags: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ['title', 'description', 'hashtags'] };
                        break;
                }
                const contents = { parts: [audioPart, { text: promptText }] };
                response = await ai.models.generateContent({ model, contents, config });
                break;
            }
            case 'tts': {
                 const { prompt, voice } = payload;
                 const ttsResponse = await ai.models.generateContent({
                    model: "gemini-2.5-flash-preview-tts",
                    contents: [{ parts: [{ text: prompt }] }],
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
                    },
                });
                // Kita hanya butuh data base64, jadi kita ekstrak di sini
                const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                if (!base64Audio) throw new Error("No audio data received from API.");
                return { statusCode: 200, body: JSON.stringify({ audio: base64Audio }) };
            }
            case 'workflow': {
                const { audioPart, imageCount, mode } = payload;
                let model = 'gemini-2.5-pro';
                let config: any = {};
                let promptText = `
                    Analisis audio narasi ini. Berdasarkan konten dan alur cerita, buatlah timeline visual untuk video.
                    Timeline harus terdiri dari tepat ${imageCount} gambar. 
                    Untuk setiap gambar, tentukan: 1. image_number, 2. start_time, 3. end_time, 4. reasoning.
                    Waktu mulai dan akhir harus berurutan dan mencakup seluruh durasi audio.
                `;

                switch (mode) {
                    case 'fast': model = 'gemini-2.5-flash-lite'; break;
                    case 'deep': config.thinkingConfig = { thinkingBudget: 32768 }; break;
                    case 'accurate':
                        model = 'gemini-2.5-flash';
                        config.tools = [{ googleSearch: {} }];
                        promptText += `\nPastikan output hanya teks biasa dengan format ketat berikut per gambar:\n[IMAGE 1]\nstart_time: [detik]\nend_time: [detik]\nreasoning: [alasan]\n[IMAGE 2]...`;
                        break;
                    case 'balanced': default:
                        promptText += '\nPastikan output hanya berupa JSON array yang valid.';
                        config.responseMimeType = 'application/json';
                        config.responseSchema = { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { image_number: { type: Type.INTEGER }, start_time: { type: Type.NUMBER }, end_time: { type: Type.NUMBER }, reasoning: { type: Type.STRING } }, required: ['image_number', 'start_time', 'end_time', 'reasoning'] } };
                        break;
                }
                const contents = { parts: [audioPart, { text: promptText }] };
                response = await ai.models.generateContent({ model, contents, config });
                break;
            }
            case 'storyboard': {
                const { prompt } = payload;
                const model = 'gemini-2.5-pro';
                const config: any = {
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            frames: {
                                type: Type.ARRAY,
                                items: { type: Type.OBJECT, properties: { frame_number: { type: Type.INTEGER }, shot_type: { type: Type.STRING }, narrative_snippet: { type: Type.STRING }, image_prompt: { type: Type.STRING } }, required: ['frame_number', 'shot_type', 'narrative_snippet', 'image_prompt'] },
                            },
                        },
                        required: ['frames'],
                    },
                    thinkingConfig: { thinkingBudget: 32768 },
                };
                response = await ai.models.generateContent({ model, contents: prompt, config });
                break;
            }
             case 'generateImage': {
                const { prompt, aspectRatio } = payload;
                const imageResponse = await ai.models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt: prompt,
                    config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: aspectRatio },
                });
                const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
                if (!base64ImageBytes) throw new Error("No image data received from API.");
                return { statusCode: 200, body: JSON.stringify({ image: base64ImageBytes }) };
            }
            case 'editImage': {
                const { base64ImageData, mimeType, prompt } = payload;
                 const editResponse = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: { parts: [{ inlineData: { data: base64ImageData, mimeType: mimeType } }, { text: prompt }] },
                    config: { responseModalities: [Modality.IMAGE] },
                });
                for (const part of editResponse.candidates[0].content.parts) {
                    if (part.inlineData) {
                        return { statusCode: 200, body: JSON.stringify({ image: part.inlineData.data }) };
                    }
                }
                throw new Error("No edited image received from API.");
            }
            default:
                return { statusCode: 400, body: 'Invalid tool specified' };
        }

        // Return the full GenerateContentResponse as JSON
        return {
            statusCode: 200,
            body: JSON.stringify(response),
        };

    } catch (error) {
        console.error('Error in Netlify function:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred.' }),
        };
    }
};

export { handler };
