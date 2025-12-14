export enum AppState {
  HOME = 'HOME',
  SESSION = 'SESSION',
  FEEDBACK = 'FEEDBACK'
}

export enum TopicId {
  ENVIRONMENT = 'environment',
  TECHNOLOGY = 'technology',
  HEALTH = 'health',
  WORK = 'work',
  EDUCATION = 'education',
  CULTURE = 'culture'
}

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER', // ~B1
  INTERMEDIATE = 'INTERMEDIATE', // ~B2
  ADVANCED = 'ADVANCED' // ~C1
}

export interface Topic {
  id: TopicId;
  title: string;
  description: string;
  icon: string;
  starterPrompt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GrammarCorrection {
  original: string;
  correction: string;
  explanation: string;
}

export interface VocabularySuggestion {
  original: string;
  suggestion: string;
  context: string;
}

export interface FeedbackData {
  grammarScore: number;
  fluencyScore: number;
  vocabularyScore: number;
  strengths: string[];
  improvements: string[];
  overallComment: string;
  grammarCorrections: GrammarCorrection[];
  vocabularySuggestions: VocabularySuggestion[];
}