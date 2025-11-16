import React, { useState, useCallback } from 'react';
import { SubjectData, SubjectName, AiSubjectReport } from '../types';
import { generateSubjectReport } from '../services/geminiService';
import ChapterCard from '../components/ChapterCard';
import TodoItem from '../components/TodoItem';
import Loader from '../components/Loader';
import Icon from '../components/Icon';

interface SubjectViewProps {
  subjectName: SubjectName;
  data: SubjectData;
  onToggleTodo: (subject: SubjectName, id: string) => void;
  onAddTodo: (subject: SubjectName, task: string) => Promise<void>;
  processingTodoId: string | null;
}

const ReportIcon = "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z";
const TodoIcon = "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z";
const ChaptersIcon = "M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z";
const RefreshIcon = "M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z";
const PlusIcon = "M12 5v14m-7-7h14";

const SubjectView: React.FC<SubjectViewProps> = ({ subjectName, data, onToggleTodo, onAddTodo, processingTodoId }) => {
  const [report, setReport] = useState<AiSubjectReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [showAddTodo, setShowAddTodo] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');

  const fetchReport = useCallback(async () => {
    setIsLoadingReport(true);
    const result = await generateSubjectReport(subjectName, data);
    setReport(result);
    setIsLoadingReport(false);
  }, [subjectName, data]);

  const handleAddNewTodo = async () => {
    if (!newTodoText.trim()) return;
    await onAddTodo(subjectName, newTodoText);
    setNewTodoText('');
    setShowAddTodo(false);
  };

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold text-gray-800">{subjectName}</h1>
      <p className="text-gray-500 mt-1">Your progress and analysis.</p>

      {/* AI Report Section */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
                <Icon path={ReportIcon} className="w-5 h-5 text-indigo-600 mr-2"/>
                <h2 className="text-lg font-semibold text-gray-700">AI Report</h2>
            </div>
            <button 
                onClick={fetchReport} 
                disabled={isLoadingReport} 
                className="p-2 rounded-full hover:bg-indigo-100/80 active:bg-indigo-200/80 transition-colors disabled:opacity-50"
                aria-label="Generate AI Report"
            >
                {isLoadingReport ? <Loader size="w-5 h-5" /> : <Icon path={RefreshIcon} className="w-5 h-5 text-indigo-600"/>}
            </button>
        </div>
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-200/50 min-h-[10rem] flex items-center justify-center">
          {isLoadingReport ? (
            <Loader />
          ) : report ? (
            <div className="space-y-3 w-full">
              <div>
                <p className="text-sm text-gray-500">Most Studied</p>
                <p className="font-semibold text-gray-800">{report.mostStudiedChapter}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Least Studied</p>
                <p className="font-semibold text-gray-800">{report.leastStudiedChapter}</p>
              </div>
              <div className="pt-2">
                <p className="text-sm text-gray-500">Overall Analysis</p>
                <p className="text-gray-700 leading-relaxed text-sm">{report.overallAnalysis}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center text-sm">Click the refresh button to generate an AI analysis of your progress.</p>
          )}
        </div>
      </div>
      
      {/* To-Do List Section */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
                <Icon path={TodoIcon} className="w-5 h-5 text-indigo-600 mr-2"/>
                <h2 className="text-lg font-semibold text-gray-700">To-Do List</h2>
            </div>
            <button 
                onClick={() => setShowAddTodo(!showAddTodo)}
                className="p-2 rounded-full hover:bg-indigo-100/80 active:bg-indigo-200/80 transition-colors"
                aria-label="Add new todo"
            >
                <Icon path={PlusIcon} className="w-5 h-5 text-indigo-600"/>
            </button>
        </div>
        {showAddTodo && (
            <div className="flex items-center space-x-2 p-2 bg-white/90 rounded-lg mb-3 shadow-sm border border-gray-200/50">
                <input 
                    type="text" 
                    value={newTodoText} 
                    onChange={e => setNewTodoText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNewTodo()}
                    placeholder="New task..."
                    className="flex-grow bg-transparent focus:outline-none p-1 text-gray-700"
                    autoFocus
                />
                <button 
                    onClick={handleAddNewTodo} 
                    className="bg-indigo-500 text-white rounded-md px-3 py-1 text-sm font-semibold hover:bg-indigo-600 transition-colors"
                >
                    Add
                </button>
            </div>
        )}
        <div className="space-y-2">
          {data.todos.length > 0 ? (
            data.todos.map(item => (
              <TodoItem 
                key={item.id} 
                item={item} 
                onToggle={onToggleTodo}
                isProcessing={processingTodoId === item.id}
              />
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No tasks here. Great job!</p>
          )}
        </div>
      </div>

      {/* Chapters Section */}
      <div className="mt-8">
        <div className="flex items-center mb-3">
            <Icon path={ChaptersIcon} className="w-5 h-5 text-indigo-600 mr-2"/>
            <h2 className="text-lg font-semibold text-gray-700">Chapters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.chapters.length > 0 ? (
            data.chapters.sort((a,b) => new Date(b.lastStudied).getTime() - new Date(a.lastStudied).getTime()).map(chapter => (
              <ChapterCard key={chapter.name} chapter={chapter} />
            ))
          ) : (
             <div className="md:col-span-2 text-center py-10 px-4 bg-white/70 backdrop-blur-sm rounded-xl shadow-md border border-gray-200/50">
                <Icon path={ChaptersIcon} className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-700">No Chapters Logged Yet</h3>
                <p className="text-gray-500 text-sm mt-1">
                    Go to the <strong className="font-medium text-indigo-500">Home</strong> tab to log your first study session!
                </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubjectView;