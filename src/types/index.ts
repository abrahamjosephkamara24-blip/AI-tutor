export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface WeakTopic {
  topic: string;
  count: number; // number of times struggled
  lastSeen: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface QuizResult {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  topic: string;
}

export interface QuizSession {
  id: string;
  questions: QuizQuestion[];
  results: QuizResult[];
  startedAt: number;
  completedAt?: number;
}

export interface TutorState {
  messages: Message[];
  weakTopics: WeakTopic[];
  quizSessions: QuizSession[];
  activeQuiz: QuizSession | null;
}
