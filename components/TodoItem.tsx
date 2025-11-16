
import React from 'react';
import { TodoItem as TodoItemType, SubjectName } from '../types';
import Loader from './Loader';

interface TodoItemProps {
  item: TodoItemType;
  onToggle: (subject: SubjectName, id: string) => void;
  isProcessing: boolean;
}

const TodoItem: React.FC<TodoItemProps> = ({ item, onToggle, isProcessing }) => {
  const handleToggle = () => {
    if (isProcessing) return; // Prevent clicking while processing
    onToggle(item.subject as SubjectName, item.id);
  };

  return (
    <div 
        className={`flex items-center p-3 rounded-lg transition-all duration-200 cursor-pointer ${item.completed ? 'bg-green-100/50 text-gray-500' : 'bg-white/80 hover:bg-gray-50'}`}
        onClick={handleToggle}
    >
      <div className="w-5 h-5 flex-shrink-0 mr-3 flex items-center justify-center">
        {isProcessing ? (
          <Loader size="w-5 h-5" />
        ) : (
          <div className={`w-5 h-5 rounded-md flex items-center justify-center border-2 ${item.completed ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300'}`}>
            {item.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
          </div>
        )}
      </div>
      <span className={`flex-grow ${item.completed ? 'line-through' : ''}`}>{item.task}</span>
    </div>
  );
};

export default TodoItem;
