import React, { useEffect, useState, useRef } from 'react';
import { Topic, ChatMessage, DifficultyLevel } from '../types';
import { liveService } from '../services/geminiLiveService';
import { SYSTEM_INSTRUCTION_BASE, SYSTEM_INSTRUCTION_SUFFIX, DIFFICULTY_INSTRUCTIONS, DIFFICULTY_LABELS } from '../constants';

interface Props {
  topic: Topic;
  difficulty: DifficultyLevel;
  onEndSession: (history: ChatMessage[]) => void;
  onBack: () => void;
}

const LiveSession: React.FC<Props> = ({ topic, difficulty, onEndSession, onBack }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [micStatus, setMicStatus] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [isMuted, setIsMuted] = useState(false);
  const [transcripts, setTranscripts] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const initSession = async () => {
      try {
        setMicStatus('pending');
        const instruction = `
          ${SYSTEM_INSTRUCTION_BASE}
          ${DIFFICULTY_INSTRUCTIONS[difficulty]}
          
          El tema de la conversación es: ${topic.starterPrompt}.
          
          ${SYSTEM_INSTRUCTION_SUFFIX}
        `;
        
        liveService.onStatusChange = (status) => setIsConnected(status);
        liveService.onTranscriptUpdate = (history) => {
            setTranscripts(history);
            // Auto scroll
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        };
        
        await liveService.connect(instruction);
        setMicStatus('granted');
      } catch (err: any) {
        console.error("Failed to connect", err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setMicStatus('denied');
        } else {
            alert("Error al conectar con el servicio de voz. Por favor verifica tu micrófono y recarga.");
            onBack();
        }
      }
    };

    initSession();
    
    const timer = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => {
      clearInterval(timer);
      liveService.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEnd = async () => {
    const history = await liveService.disconnect();
    onEndSession(history);
  };

  const handleToggleMute = () => {
    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    liveService.setMute(newMuteState);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (micStatus === 'denied') {
    return (
        <div className="flex flex-col h-screen bg-slate-900 text-white items-center justify-center p-8 text-center">
            <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4">Acceso al micrófono denegado</h2>
            <p className="text-slate-400 max-w-md mb-8">
                Para realizar la entrevista oral, es necesario acceder al micrófono. Por favor, verifica los permisos de tu navegador.
            </p>
            <button 
                onClick={onBack}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-full transition-colors"
            >
                Volver al menú
            </button>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-700 rounded-lg text-2xl">
                {topic.icon}
            </div>
            <div>
                <h2 className="font-bold text-lg">{topic.title}</h2>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="bg-slate-700 px-2 py-0.5 rounded text-slate-300">
                      {DIFFICULTY_LABELS[difficulty].sub}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                    {isConnected ? 'EN VIVO' : 'CONECTANDO...'}
                </div>
            </div>
        </div>
        <div className="flex items-center gap-4">
             {/* Mic Status Indicator (Header) */}
             <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full border ${isMuted ? 'bg-red-500/10 border-red-500/50 text-red-400' : 'bg-green-500/10 border-green-500/50 text-green-400'}`}>
                {isMuted ? (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" /></svg>
                        <span>Micrófono silenciado</span>
                    </>
                ) : (
                    <>
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                         <span>Micrófono activo</span>
                    </>
                )}
             </div>
             <div className="font-mono text-xl text-slate-300 w-16 text-right">
                {formatTime(elapsed)}
            </div>
        </div>
      </div>

      {/* Main Content - Visualizer area */}
      <div className="flex-1 overflow-hidden relative flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800">
         
         {/* Visualizer Circles */}
         <div className="relative w-64 h-64 flex items-center justify-center mb-8">
            {/* Outer Glow - stops if muted */}
            <div className={`absolute inset-0 bg-blue-500 rounded-full opacity-20 blur-3xl transition-transform duration-1000 ${isConnected && !isMuted ? 'scale-150' : 'scale-50'}`}></div>
            {/* Pulse Ring - stops if muted */}
            <div className={`absolute inset-0 border-4 border-blue-500/30 rounded-full transition-all duration-700 ${isConnected && !isMuted ? 'scale-110' : 'scale-90'}`}></div>
            
            {/* Center Icon Container */}
            <div className={`relative z-10 w-40 h-40 rounded-full flex items-center justify-center shadow-2xl border transition-colors duration-300 ${isMuted ? 'bg-slate-800 border-red-500/50' : 'bg-slate-800 border-slate-700'}`}>
                {isMuted ? (
                    <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3l18 18" />
                    </svg>
                ) : (
                    <svg className="w-16 h-16 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                )}
            </div>
         </div>

         <p className="text-slate-400 text-center max-w-md px-4">
            {isMuted 
                ? "Micrófono desactivado. Toca el botón de micrófono para hablar."
                : (transcripts.length === 0 
                    ? "El examinador comenzará a hablar en breve. Escucha y responde."
                    : "Habla con naturalidad. La IA te está escuchando.")
            }
         </p>
      </div>

      {/* Transcript Drawer (Bottom) */}
      <div className="h-1/3 bg-slate-900 border-t border-slate-700 flex flex-col">
         <div className="px-4 py-2 bg-slate-800/50 text-xs font-semibold text-slate-400 uppercase tracking-wider flex justify-between items-center">
            <span>Transcripción en tiempo real</span>
         </div>
         <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin" ref={scrollRef}>
            {transcripts.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                        msg.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-slate-700 text-slate-200 rounded-bl-none'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {transcripts.length === 0 && (
                <div className="text-center text-slate-600 italic mt-4">Esperando inicio de la conversación...</div>
            )}
         </div>
      </div>

      {/* Controls */}
      <div className="p-4 bg-slate-800 border-t border-slate-700 flex justify-center gap-4">
        <button
            onClick={handleToggleMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isMuted 
                    ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30' 
                    : 'bg-slate-700 text-white hover:bg-slate-600'
            }`}
            title={isMuted ? "Activar micrófono" : "Silenciar micrófono"}
        >
            {isMuted ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                </svg>
            ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
            )}
        </button>

        <button
            onClick={handleEnd}
            className="bg-slate-700 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all flex items-center gap-2"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Terminar Entrevista
        </button>
      </div>
    </div>
  );
};

export default LiveSession;