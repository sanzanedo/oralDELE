import React, { useState } from 'react';
import { AppState, Topic, ChatMessage, DifficultyLevel } from './types';
import TopicSelector from './components/TopicSelector';
import LiveSession from './components/LiveSession';
import FeedbackReport from './components/FeedbackReport';
import { DIFFICULTY_LABELS } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>(DifficultyLevel.INTERMEDIATE);
  const [sessionHistory, setSessionHistory] = useState<ChatMessage[]>([]);

  const handleTopicSelect = (topic: Topic, difficulty: DifficultyLevel) => {
    setSelectedTopic(topic);
    setSelectedDifficulty(difficulty);
    setAppState(AppState.SESSION);
  };

  const handleEndSession = (history: ChatMessage[]) => {
    setSessionHistory(history);
    setAppState(AppState.FEEDBACK);
  };

  const handleRestart = () => {
    setSelectedTopic(null);
    setSessionHistory([]);
    setAppState(AppState.HOME);
  };

  const handleBackFromSession = () => {
    setSelectedTopic(null);
    setAppState(AppState.HOME);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {appState === AppState.HOME && (
        <>
          <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">ES</div>
                <span className="font-bold text-slate-800 text-lg">Practica Oral</span>
             </div>
             <div className="text-sm text-slate-500">
                Simulador DELE
             </div>
          </nav>
          <TopicSelector onSelect={handleTopicSelect} />
        </>
      )}

      {appState === AppState.SESSION && selectedTopic && (
        <LiveSession 
          topic={selectedTopic} 
          difficulty={selectedDifficulty}
          onEndSession={handleEndSession} 
          onBack={handleBackFromSession}
        />
      )}

      {appState === AppState.FEEDBACK && (
        <FeedbackReport 
          history={sessionHistory} 
          difficulty={selectedDifficulty}
          onRestart={handleRestart} 
        />
      )}
    </div>
  );
};

export default App;