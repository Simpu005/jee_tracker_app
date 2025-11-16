import React, { useState, useEffect, useCallback } from 'react';
import { AppData, SubjectName, AiTodoUpdate } from './types';
import * as firebaseService from './services/firebaseService';
import * as geminiService from './services/geminiService';
import BottomNavBar from './components/BottomNavBar';
import HomeView from './views/HomeView';
import SubjectView from './views/SubjectView';
import Loader from './components/Loader';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<SubjectName | 'Home'>('Home');
  const [appData, setAppData] = useState<AppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingTodoId, setProcessingTodoId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    // To prevent flashing on quick updates, only show loader on initial load
    if (!appData) setIsLoading(true);
    const data = await firebaseService.getData();
    setAppData(data);
    setIsLoading(false);
  }, [appData]);

  useEffect(() => {
    loadData();
  }, []);

  const handleProcessLog = async (log: string): Promise<string> => {
    const result = await geminiService.processStudyLog(log);
    
    if (result && result.updates) {
      for (const update of result.updates) {
        const subjectEnum = SubjectName[update.subject as keyof typeof SubjectName];
        if (subjectEnum) {
            await firebaseService.updateChapterData(subjectEnum, update.chapter, update.questionsSolved, update.confidence);
        }
      }
    }
    
    if (result && result.newTodos) {
      for (const todo of result.newTodos) {
         const subjectEnum = SubjectName[todo.subject as keyof typeof SubjectName];
         if (subjectEnum) {
            await firebaseService.addTodo(subjectEnum, todo.task);
         }
      }
    }

    await loadData();
    
    let responseMessage = result.feedback || "Your log has been processed!";
    const updatesCount = result.updates?.length || 0;
    const todosCount = result.newTodos?.length || 0;

    if (updatesCount > 0) {
        responseMessage += `\n\n- Updated ${updatesCount} chapter(s).`;
    }
    if (todosCount > 0) {
        responseMessage += `\n- Added ${todosCount} new task(s) to your to-do lists.`;
    }
    
    return responseMessage;
  };

  const handleToggleTodo = async (subject: SubjectName, todoId: string) => {
    if (processingTodoId) return; // Prevent concurrent operations

    const todo = appData?.[subject]?.todos.find(t => t.id === todoId);
    if (!todo) return;
    
    // If we are marking the todo as COMPLETE
    if (!todo.completed) {
      setProcessingTodoId(todoId);
      try {
          const aiUpdate: AiTodoUpdate | null = await geminiService.getUpdateFromTodo(todo.task);
          
          if (aiUpdate) {
              await firebaseService.updateChapterData(
                  subject, 
                  aiUpdate.chapter, 
                  aiUpdate.questionsSolved, 
                  aiUpdate.confidence
              );
          }
      } catch (error) {
          console.error("Failed to process To-Do with AI:", error);
      }
    }

    // Always toggle the state, regardless of AI result
    await firebaseService.toggleTodo(subject, todoId);
    
    // Refresh UI and clear processing state
    await loadData();
    setProcessingTodoId(null);
  };

  const handleAddTodo = async (subject: SubjectName, task: string) => {
    if (!task.trim()) return;
    await firebaseService.addTodo(subject, task);
    await loadData();
  };

  const renderContent = () => {
    if (isLoading || !appData) {
      return (
        <div className="flex-grow flex items-center justify-center">
          <Loader size="w-12 h-12" />
        </div>
      );
    }

    if (activeView === 'Home') {
      return <HomeView onProcessLog={handleProcessLog} />;
    }
    
    const subject = activeView as SubjectName;
    return <SubjectView 
              subjectName={subject} 
              data={appData[subject]} 
              onToggleTodo={handleToggleTodo} 
              onAddTodo={handleAddTodo}
              processingTodoId={processingTodoId}
            />;
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div 
        className="w-full h-48 bg-cover bg-center absolute top-0 left-0 opacity-20"
        style={{backgroundImage: 'url(https://picsum.photos/seed/jee/1200/400)'}}>
      </div>
      <div className="relative mx-auto max-w-lg min-h-screen bg-slate-100/50 backdrop-blur-lg shadow-2xl flex flex-col">
        <main className="flex-grow">
          {renderContent()}
        </main>
        <BottomNavBar activeView={activeView} setActiveView={setActiveView} />
      </div>
    </div>
  );
};

export default App;