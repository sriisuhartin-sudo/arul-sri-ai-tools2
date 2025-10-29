import { Silence, ProcessedAudio, SplitOption } from '../types';

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// Reusable WAV creation utility from raw PCM data.
export function createWavBlob(pcmData: Int16Array, sampleRate: number, numChannels: number): Blob {
  const headerSize = 44;
  const dataSize = pcmData.length * 2; // 16-bit samples
  const buffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < pcmData.length; i++) {
    view.setInt16(44 + i * 2, pcmData[i], true);
  }

  return new Blob([view], { type: 'audio/wav' });
}


function audioBufferToInt16Array(audioBuffer: AudioBuffer): Int16Array {
    const numChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const result = new Int16Array(length * numChannels);
    const channels = Array.from({ length: numChannels }, (_, i) => audioBuffer.getChannelData(i));
    
    let offset = 0;
    for (let i = 0; i < length; i++) {
        for (let j = 0; j < numChannels; j++) {
            const sample = Math.max(-1, Math.min(1, channels[j][i]));
            result[offset++] = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        }
    }
    return result;
}

export const processAudioSplits = async (
  audioBuffer: AudioBuffer,
  silences: Silence[],
  option: SplitOption
): Promise<ProcessedAudio[]> => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const { sampleRate, numberOfChannels, duration } = audioBuffer;

    if (option === 'keep') {
        return [];
    }
    
    const soundSegments: { start: number; end: number }[] = [];
    let lastEnd = 0;
    silences.forEach(silence => {
        if (silence.start > lastEnd) {
            soundSegments.push({ start: lastEnd, end: silence.start });
        }
        lastEnd = silence.end;
    });
    if (duration > lastEnd) {
        soundSegments.push({ start: lastEnd, end: duration });
    }

    if (soundSegments.length === 0) return [];

    if (option === 'remove') {
        const totalLength = soundSegments.reduce((sum, seg) => sum + (seg.end - seg.start), 0);
        const newBuffer = audioContext.createBuffer(
            numberOfChannels,
            Math.ceil(totalLength * sampleRate),
            sampleRate
        );
        
        let currentPosition = 0;
        for (const channel of Array.from({ length: numberOfChannels }, (_, i) => i)) {
            const newChannelData = newBuffer.getChannelData(channel);
            const originalChannelData = audioBuffer.getChannelData(channel);
            let targetPosition = 0;

            soundSegments.forEach(segment => {
                const startSample = Math.floor(segment.start * sampleRate);
                const endSample = Math.floor(segment.end * sampleRate);
                const segmentData = originalChannelData.subarray(startSample, endSample);
                newChannelData.set(segmentData, targetPosition);
                targetPosition += segmentData.length;
            });
        }
        
        const pcmData = audioBufferToInt16Array(newBuffer);
        const blob = createWavBlob(pcmData, newBuffer.sampleRate, newBuffer.numberOfChannels);
        return [{ name: 'audio_tanpa_jeda.wav', blob, url: URL.createObjectURL(blob) }];
    }

    if (option === 'segment') {
        const processedAudios: ProcessedAudio[] = [];
        for (const [index, segment] of soundSegments.entries()) {
            const startSample = Math.floor(segment.start * sampleRate);
            const endSample = Math.floor(segment.end * sampleRate);
            const segmentLength = endSample - startSample;

            if (segmentLength <= 0) continue;

            const segmentBuffer = audioContext.createBuffer(numberOfChannels, segmentLength, sampleRate);

            for (const channel of Array.from({ length: numberOfChannels }, (_, i) => i)) {
                const originalChannelData = audioBuffer.getChannelData(channel);
                const segmentData = originalChannelData.subarray(startSample, endSample);
                segmentBuffer.getChannelData(channel).set(segmentData);
            }

            const pcmData = audioBufferToInt16Array(segmentBuffer);
            const blob = createWavBlob(pcmData, segmentBuffer.sampleRate, segmentBuffer.numberOfChannels);
            processedAudios.push({
                name: `segmen_${String(index + 1).padStart(2, '0')}.wav`,
                blob,
                url: URL.createObjectURL(blob)
            });
        }
        return processedAudios;
    }

    return [];
};


/**
 * Analyzes an AudioBuffer to find segments of silence.
 * @param audioBuffer The audio data to analyze.
 * @param threshold The amplitude threshold below which audio is considered silent (e.g., 0.01).
 * @param minSilenceDuration The minimum duration in seconds for a segment to be considered silence.
 * @returns A promise that resolves to an array of objects, each with 'start' and 'end' times for a silent segment.
 */
export const analyzeAudioForSilence = async (
  audioBuffer: AudioBuffer,
  threshold: number,
  minSilenceDuration: number
): Promise<{ start: number; end: number }[]> => {
  const channelData = audioBuffer.getChannelData(0); // Analyze the first channel
  const sampleRate = audioBuffer.sampleRate;
  const minSilenceSamples = sampleRate * minSilenceDuration;
  
  const silences = [];
  let inSilence = false;
  let silenceStartSample = 0;

  for (let i = 0; i < channelData.length; i++) {
    const sample = channelData[i];
    
    if (Math.abs(sample) < threshold) {
      if (!inSilence) {
        inSilence = true;
        silenceStartSample = i;
      }
    } else {
      if (inSilence) {
        inSilence = false;
        const silenceEndSample = i;
        if (silenceEndSample - silenceStartSample >= minSilenceSamples) {
          silences.push({
            start: silenceStartSample / sampleRate,
            end: silenceEndSample / sampleRate,
          });
        }
      }
    }
  }
  
  // Check for trailing silence
  if (inSilence) {
    const silenceEndSample = channelData.length -1;
     if (silenceEndSample - silenceStartSample >= minSilenceSamples) {
        silences.push({
            start: silenceStartSample / sampleRate,
            end: silenceEndSample / sampleRate,
        });
     }
  }

  return silences;
};

/**
 * Extracts and normalizes waveform data from an AudioBuffer for visualization.
 * @param audioBuffer The audio data to process.
 * @param points The number of data points to generate for the waveform. Defaults to 600.
 * @returns A promise that resolves to an array of numbers (0-1) representing the waveform.
 */
export const getWaveformData = async (
  audioBuffer: AudioBuffer,
  points: number = 600
): Promise<number[]> => {
    const channelData = audioBuffer.getChannelData(0);
    const sampleSize = Math.floor(channelData.length / points);
    const waveformData = [];

    for (let i = 0; i < points; i++) {
        const start = i * sampleSize;
        let max = 0;
        for (let j = 0; j < sampleSize; j++) {
            const val = Math.abs(channelData[start + j]);
            if (val > max) {
                max = val;
            }
        }
        waveformData.push(max);
    }
    return waveformData;
};