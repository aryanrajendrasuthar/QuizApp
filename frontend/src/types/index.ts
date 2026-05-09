export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  stats: {
    totalQuizzes: number;
    totalScore: number;
    bestScore: number;
    averageScore: number;
  };
  createdAt: string;
}

export interface Question {
  _id: string;
  text: string;
  options: string[];
  points: number;
  quizId?: string;
  // correctIndex and explanation only present in results
  correctIndex?: number;
  explanation?: string;
}

export interface Quiz {
  _id: string;
  title: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  timePerQuestion: number;
  isPublished: boolean;
  playCount: number;
  questionCount: number;
  createdBy?: string;
  questions?: Question[];
}

export interface Answer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeTaken: number;
  pointsEarned: number;
}

export interface BackendAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeTaken: number;
  pointsEarned: number;
  correctIndex: number;
  explanation: string;
  questionText: string;
  options: string[];
}

export interface QuizSession {
  sessionId: string;
  quizId: string;
  questions: Question[];
  timePerQuestion: number;
  totalQuestions: number;
}

export interface QuizResults {
  sessionId: string;
  score: number;
  maxPossibleScore: number;
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  lifelinesUsed: {
    fiftyFifty: boolean;
    skips: number;
    hints: number;
  };
  answers: BackendAnswer[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  totalScore: number;
  totalQuizzes: number;
  averageScore: number;
}

export interface Category {
  name: string;
  quizCount: number;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
