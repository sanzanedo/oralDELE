import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from './audioUtils';
import { ChatMessage } from '../types';

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private nextStartTime: number = 0;
  private currentSession: Promise<any> | null = null;
  private sources: Set<AudioBufferSourceNode> = new Set();
  
  // Callbacks
  public onTranscriptUpdate: ((history: ChatMessage[]) => void) | null = null;
  public onStatusChange: ((isConnected: boolean) => void) | null = null;
  
  // State
  private currentInputTranscription = '';
  private currentOutputTranscription = '';
  private history: ChatMessage[] = [];

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async connect(systemInstruction: string) {
    // Reset state
    this.history = [];
    this.currentInputTranscription = '';
    this.currentOutputTranscription = '';
    this.nextStartTime = 0;
    
    // Init Audio Contexts
    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputNode = this.outputAudioContext.createGain();
    outputNode.connect(this.outputAudioContext.destination);

    // Get Mic Stream
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    // Establish Live Connection
    this.currentSession = this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: () => {
          this.onStatusChange?.(true);
          this.startAudioStreaming();
        },
        onmessage: async (message: LiveServerMessage) => {
          this.handleServerMessage(message, outputNode);
        },
        onclose: () => {
          this.onStatusChange?.(false);
        },
        onerror: (e) => {
          console.error('Gemini Live Error:', e);
          this.onStatusChange?.(false);
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
        },
        systemInstruction: systemInstruction,
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      }
    });
  }

  private startAudioStreaming() {
    if (!this.inputAudioContext || !this.stream || !this.currentSession) return;

    this.source = this.inputAudioContext.createMediaStreamSource(this.stream);
    this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = createBlob(inputData);
      
      this.currentSession?.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    this.source.connect(this.processor);
    this.processor.connect(this.inputAudioContext.destination);
  }

  private async handleServerMessage(message: LiveServerMessage, outputNode: GainNode) {
    // 1. Handle Transcriptions
    if (message.serverContent?.outputTranscription) {
      this.currentOutputTranscription += message.serverContent.outputTranscription.text;
    } else if (message.serverContent?.inputTranscription) {
      this.currentInputTranscription += message.serverContent.inputTranscription.text;
    }

    if (message.serverContent?.turnComplete) {
      if (this.currentInputTranscription.trim()) {
        this.history.push({ role: 'user', text: this.currentInputTranscription });
      }
      if (this.currentOutputTranscription.trim()) {
        this.history.push({ role: 'model', text: this.currentOutputTranscription });
      }
      
      this.currentInputTranscription = '';
      this.currentOutputTranscription = '';
      this.onTranscriptUpdate?.([...this.history]);
    }

    // 2. Handle Audio Output
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && this.outputAudioContext) {
      // Ensure we don't schedule in the past
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        this.outputAudioContext,
        24000,
        1
      );

      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputNode);
      
      source.addEventListener('ended', () => {
        this.sources.delete(source);
      });

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.sources.add(source);
    }

    // 3. Handle Interruption
    if (message.serverContent?.interrupted) {
      this.sources.forEach(s => {
        try { s.stop(); } catch(e) {}
      });
      this.sources.clear();
      this.nextStartTime = 0;
      this.currentOutputTranscription = ''; // Clear partial text on interrupt
    }
  }

  setMute(isMuted: boolean) {
    if (this.stream) {
      this.stream.getAudioTracks().forEach(track => {
        track.enabled = !isMuted;
      });
    }
  }

  async disconnect() {
    if (this.processor && this.source) {
      this.source.disconnect();
      this.processor.disconnect();
    }
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }

    if (this.inputAudioContext && this.inputAudioContext.state !== 'closed') {
      await this.inputAudioContext.close();
    }
    
    if (this.outputAudioContext && this.outputAudioContext.state !== 'closed') {
      await this.outputAudioContext.close();
    }

    this.sources.forEach(s => {
        try { s.stop(); } catch(e) {}
    });
    this.sources.clear();
    
    if (this.currentSession) {
      try {
        const session = await this.currentSession;
        session.close();
      } catch (e) {
        console.error("Error closing session", e);
      }
    }
    
    this.currentSession = null;
    this.onStatusChange?.(false);

    return this.history;
  }
}

export const liveService = new GeminiLiveService();