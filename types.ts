export enum SubjectName {
  Physics = 'Physics',
  Chemistry = 'Chemistry',
  Mathematics = 'Mathematics',
}

export interface Chapter {
  name: string;
  questionsSolved: number;
  confidence: number; // 1-5 scale
  lastStudied: string; // ISO date string
  studySessions: number;
  studySessionDates: string[]; // Array of ISO date strings
}

export interface TodoItem {
  id: string;
  task: string;
  completed: boolean;
  subject: SubjectName | 'General';
}

export interface SubjectData {
  chapters: Chapter[];
  todos: TodoItem[];
}

export interface AppData {
  [SubjectName.Physics]: SubjectData;
  [SubjectName.Chemistry]: SubjectData;
  [SubjectName.Mathematics]: SubjectData;
}

export interface AiSubjectReport {
    mostStudiedChapter: string;
    leastStudiedChapter: string;
    overallAnalysis: string;
}

export interface AiTodoUpdate {
  chapter: string;
  questionsSolved: number;
  confidence: number;
}
