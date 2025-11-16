import { AppData, Chapter, SubjectName, TodoItem } from '../types';
import * as cacheService from './cacheService';

// The default structure for a new user.
const emptyData: AppData = {
  [SubjectName.Physics]: {
    chapters: [],
    todos: [],
  },
  [SubjectName.Chemistry]: {
    chapters: [],
    todos: [],
  },
  [SubjectName.Mathematics]: {
    chapters: [],
    todos: [],
  },
};

export const getData = async (): Promise<AppData> => {
  await new Promise(res => setTimeout(res, 300)); // Simulate network delay
  let data = cacheService.loadData();
  if (!data) {
    // Use a deep copy to avoid mutation issues
    data = JSON.parse(JSON.stringify(emptyData));
    cacheService.saveData(data);
  }
  return data;
};

export const updateChapterData = async (subject: SubjectName, chapterName: string, questions: number, confidence: number): Promise<void> => {
    const db = await getData();
    const subjectData = db[subject];
    let chapter = subjectData.chapters.find(c => c.name.toLowerCase() === chapterName.toLowerCase());
    const newDate = new Date().toISOString();

    if (chapter) {
        chapter.questionsSolved += questions;
        chapter.confidence = confidence;
        chapter.studySessions += 1;
        chapter.lastStudied = newDate;
        chapter.studySessionDates.push(newDate);
    } else {
        subjectData.chapters.push({
            name: chapterName,
            questionsSolved: questions,
            confidence: confidence,
            lastStudied: newDate,
            studySessions: 1,
            studySessionDates: [newDate],
        });
    }
    cacheService.saveData(db);
    await new Promise(res => setTimeout(res, 100));
};

export const addTodo = async (subject: SubjectName, task: string): Promise<void> => {
    const db = await getData();
    db[subject].todos.push({
        id: `${subject.charAt(0)}${Date.now()}`,
        task,
        completed: false,
        subject,
    });
    cacheService.saveData(db);
    await new Promise(res => setTimeout(res, 100));
}

export const toggleTodo = async (subject: SubjectName, todoId: string): Promise<void> => {
    const db = await getData();
    const todo = db[subject].todos.find(t => t.id === todoId);
    if (todo) {
        todo.completed = !todo.completed;
    }
    cacheService.saveData(db);
    await new Promise(res => setTimeout(res, 50));
}