import React, { useState } from 'react';
import { Topic, DifficultyLevel } from '../types';
import { TOPICS, DIFFICULTY_LABELS } from '../constants';

interface Props {
  onSelect: (topic: Topic, difficulty: DifficultyLevel) => void;
}

const TopicSelector: React.FC<Props> = ({ onSelect }) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>(DifficultyLevel.INTERMEDIATE);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Practica tu Español</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
          Selecciona un nivel y un tema para comenzar tu entrevista simulada con IA.
          Mejora tu fluidez y recibe correcciones personalizadas.
        </p>

        {/* Difficulty Selector */}
        <div className="inline-flex bg-white rounded-full p-1 border border-slate-200 shadow-sm mb-8">
          {Object.values(DifficultyLevel).map((level) => (
            <button
              key={level}
              onClick={() => setSelectedDifficulty(level)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedDifficulty === level
                  ? 'bg-blue-600 text-white shadow-md transform scale-105'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span className="block">{DIFFICULTY_LABELS[level].label}</span>
              <span className={`text-xs block ${selectedDifficulty === level ? 'text-blue-200' : 'text-slate-400'}`}>
                {DIFFICULTY_LABELS[level].sub}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => onSelect(topic, selectedDifficulty)}
            className="group relative bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 text-left flex flex-col h-full"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
              {topic.icon}
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
              {topic.title}
            </h3>
            <p className="text-slate-500 text-sm flex-grow">
              {topic.description}
            </p>
            <div className="mt-4 flex items-center text-blue-600 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity">
              <span>Comenzar práctica ({DIFFICULTY_LABELS[selectedDifficulty].sub})</span>
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TopicSelector;