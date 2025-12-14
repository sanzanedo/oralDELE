import React, { useEffect, useState } from 'react';
import { ChatMessage, FeedbackData, DifficultyLevel } from '../types';
import { generateFeedback } from '../services/feedbackService';
import { DIFFICULTY_LABELS } from '../constants';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface Props {
  history: ChatMessage[];
  difficulty: DifficultyLevel;
  onRestart: () => void;
}

const FeedbackReport: React.FC<Props> = ({ history, difficulty, onRestart }) => {
  const [data, setData] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        // If history is empty (user quit immediately), create mock history to avoid crash but show error in logic ideally
        const cleanHistory = history.length > 0 ? history : [{role: 'model', text: 'No hubo conversación.'} as ChatMessage];
        
        const result = await generateFeedback(cleanHistory, difficulty);
        setData(result);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, [history, difficulty]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
        <h2 className="text-xl font-semibold text-slate-700">Analizando tu entrevista...</h2>
        <p className="text-slate-500 text-center max-w-md mt-2">
          Evaluando desempeño para nivel {DIFFICULTY_LABELS[difficulty].sub}...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
        <div className="min-h-screen flex items-center justify-center flex-col gap-4">
            <p>Error al generar el reporte.</p>
            <button onClick={onRestart} className="text-blue-600 underline">Volver al inicio</button>
        </div>
    )
  }

  const chartData = [
    { subject: 'Gramática', A: data.grammarScore, fullMark: 10 },
    { subject: 'Fluidez', A: data.fluencyScore, fullMark: 10 },
    { subject: 'Vocabulario', A: data.vocabularyScore, fullMark: 10 },
  ];

  const average = ((data.grammarScore + data.fluencyScore + data.vocabularyScore) / 3).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 print:bg-white print:py-0 print:px-0">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Report with Chart */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 print:rounded-none print:shadow-none print:mb-6">
          <div className="bg-slate-800 text-white p-6 md:p-10 print:bg-slate-800 print:text-white">
            <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
              {/* Left Column: Score & Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="inline-block px-3 py-1 rounded-full bg-blue-600/20 text-blue-200 text-sm font-medium mb-4 border border-blue-500/30">
                    Nivel evaluado: {DIFFICULTY_LABELS[difficulty].sub}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">Resultados de tu Entrevista</h1>
                <p className="text-slate-400 mb-8 max-w-lg mx-auto md:mx-0">
                  Resumen de tu desempeño basado en los criterios del examen DELE.
                </p>
                
                <div className="flex items-center justify-center md:justify-start gap-4">
                     <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-blue-500 flex items-center justify-center text-4xl font-bold bg-slate-900 shadow-lg shadow-blue-900/50">
                            {average}
                        </div>
                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-blue-600 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">
                            Global
                        </div>
                     </div>
                     <div className="text-left pl-2">
                        <div className="text-sm text-slate-400 mb-1">Calificación Promedio</div>
                        <div className="flex gap-1 text-yellow-400">
                             {[1, 2, 3, 4, 5].map((star) => (
                                <svg key={star} className={`w-5 h-5 ${parseFloat(average) / 2 >= star ? 'fill-current' : 'text-slate-600'}`} fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                             ))}
                        </div>
                     </div>
                </div>
              </div>

              {/* Right Column: Radar Chart */}
              <div className="w-full md:w-[350px] h-[300px] flex-shrink-0">
                 <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                      <PolarGrid stroke="#475569" strokeDasharray="3 3" />
                      <PolarAngleAxis 
                        dataKey="subject" 
                        tick={{ fill: '#e2e8f0', fontSize: 13, fontWeight: 500 }} 
                      />
                      <PolarRadiusAxis 
                        angle={90} 
                        domain={[0, 10]} 
                        tick={false} 
                        axisLine={false} 
                      />
                      <Radar
                        name="Tu Puntuación"
                        dataKey="A"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        fill="#3b82f6"
                        fillOpacity={0.4}
                        isAnimationActive={false}
                      />
                    </RadarChart>
                 </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="p-8 bg-white print:p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                Comentario General
            </h3>
            <p className="text-slate-600 italic text-lg leading-relaxed border-l-4 border-slate-100 pl-4 py-2">
              "{data.overallComment}"
            </p>
          </div>
        </div>

        {/* Scores Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:grid-cols-3 print:gap-4 print:mb-6">
            {[
                { name: 'Gramática', score: data.grammarScore, color: 'text-blue-600', bg: 'bg-blue-600', icon: '✍️' },
                { name: 'Fluidez', score: data.fluencyScore, color: 'text-green-600', bg: 'bg-green-600', icon: '🗣️' },
                { name: 'Vocabulario', score: data.vocabularyScore, color: 'text-purple-600', bg: 'bg-purple-600', icon: '📖' },
            ].map((item) => (
                <div key={item.name} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border-slate-300 print:p-4">
                    <div className="flex justify-between items-start mb-4">
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">{item.name}</div>
                        <span className="text-2xl">{item.icon}</span>
                    </div>
                    <div className={`text-5xl font-bold mb-2 ${item.color}`}>{item.score}</div>
                    <div className="text-xs text-slate-400 mb-4">sobre 10</div>
                    <div className="w-full bg-slate-100 rounded-full h-2 print:bg-slate-200">
                        <div className={`h-2 rounded-full transition-all duration-1000 ${item.bg} print:bg-slate-600`} style={{ width: `${item.score * 10}%` }}></div>
                    </div>
                </div>
            ))}
        </div>

        {/* Detailed Analysis Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 print:grid-cols-1 print:gap-6">
            
            {/* Grammar Corrections */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-slate-300 print:break-inside-avoid">
                <div className="bg-red-50 p-6 border-b border-red-100 print:bg-red-50">
                    <h3 className="text-xl font-bold text-red-800 flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        Correcciones Gramaticales
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    {data.grammarCorrections.length === 0 ? (
                        <p className="text-slate-500 italic">¡Excelente! No se detectaron errores gramaticales significativos en la transcripción.</p>
                    ) : (
                        data.grammarCorrections.map((item, idx) => (
                            <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0 print:border-slate-200">
                                <div className="flex items-start gap-3 mb-2">
                                    <span className="text-red-500 font-bold text-lg leading-none" title="Original">×</span>
                                    <p className="text-slate-500 line-through text-sm decoration-red-300">{item.original}</p>
                                </div>
                                <div className="flex items-start gap-3 mb-2">
                                    <span className="text-green-500 font-bold text-lg leading-none" title="Corrección">✓</span>
                                    <p className="text-slate-800 font-medium">{item.correction}</p>
                                </div>
                                <p className="text-xs text-slate-500 ml-7 bg-slate-50 p-2 rounded block print:bg-slate-100">
                                    💡 {item.explanation}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Vocabulary Suggestions */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-slate-300 print:break-inside-avoid">
                <div className="bg-purple-50 p-6 border-b border-purple-100 print:bg-purple-50">
                    <h3 className="text-xl font-bold text-purple-800 flex items-center gap-2">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        Mejoras de Vocabulario
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    {data.vocabularySuggestions.length === 0 ? (
                        <p className="text-slate-500 italic">Tu vocabulario parece adecuado. ¡Sigue así!</p>
                    ) : (
                        data.vocabularySuggestions.map((item, idx) => (
                            <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0 print:border-slate-200">
                                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1">
                                     <span className="text-slate-500 text-sm">En lugar de:</span>
                                     <span className="text-slate-700 italic">"{item.original}"</span>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-2">
                                     <span className="text-purple-600 text-sm font-semibold">Usa:</span>
                                     <span className="text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded print:bg-purple-50">{item.suggestion}</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                    📝 {item.context}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 print:grid-cols-2 print:gap-6 print:mb-0">
            <div className="bg-white p-8 rounded-2xl shadow-sm border-t-4 border-green-500 print:shadow-none print:border-slate-200 print:border-t-4 print:border-t-green-500 print:break-inside-avoid">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                    <span className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3 text-lg print:bg-green-100">✓</span>
                    Puntos Fuertes
                </h3>
                <ul className="space-y-3">
                    {data.strengths.map((s, i) => (
                        <li key={i} className="flex items-start text-slate-600">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0 print:bg-green-600"></span>
                            {s}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border-t-4 border-orange-500 print:shadow-none print:border-slate-200 print:border-t-4 print:border-t-orange-500 print:break-inside-avoid">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                    <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mr-3 text-lg print:bg-orange-100">↑</span>
                    Consejos Generales
                </h3>
                <ul className="space-y-3">
                    {data.improvements.map((s, i) => (
                        <li key={i} className="flex items-start text-slate-600">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-orange-400 rounded-full flex-shrink-0 print:bg-orange-600"></span>
                            {s}
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Action Buttons (Hidden in Print) */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 no-print py-8">
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
             </svg>
             Descargar Informe PDF
          </button>

          <button
            onClick={onRestart}
            className="bg-white text-slate-700 border border-slate-300 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Practicar otro tema
          </button>
        </div>

      </div>
    </div>
  );
};

export default FeedbackReport;