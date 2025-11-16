import React from 'react';
import { Chapter } from '../types';

interface ChapterCardProps {
  chapter: Chapter;
}

const ConfidenceBar: React.FC<{ level: number }> = ({ level }) => {
  const width = `${level * 20}%`;
  const colors = [
    'bg-red-500',    // 1
    'bg-orange-500', // 2
    'bg-yellow-500', // 3
    'bg-lime-500',   // 4
    'bg-green-500'   // 5
  ];
  const color = colors[Math.max(0, Math.min(level - 1, 4))];

  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
      <div className={`h-2.5 rounded-full ${color}`} style={{ width }}></div>
    </div>
  );
};

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter }) => {

  const timeAgo = (dateStr: string): string => {
    const date = new Date(dateStr);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    return "Today";
  };

  const getSessionsThisWeek = (dates: string[]): number => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(startOfWeek.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    return dates.filter(dateStr => new Date(dateStr) >= startOfWeek).length;
  };

  const sessionsThisWeek = getSessionsThisWeek(chapter.studySessionDates || []);
  const renderStudyHistory = () => (sessionsThisWeek > 1 ? `Studied ${sessionsThisWeek} times this week` : sessionsThisWeek === 1 ? 'Studied once this week' : 'Not studied this week');
    
  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-200/50 flex flex-col">
      <h3 className="font-semibold text-lg text-gray-800">{chapter.name}</h3>
      <div className="mt-3 space-y-3 text-sm text-gray-600">
        <div className="flex justify-between items-center">
          <span>Questions Solved</span>
          <span className="font-medium text-indigo-600">{chapter.questionsSolved}</span>
        </div>
        <div className="flex justify-between items-center">
          <span>Study Sessions</span>
          <span className="font-medium text-indigo-600">{chapter.studySessions}</span>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between items-center">
             <span>Confidence</span>
             <span className="font-medium text-gray-700">{chapter.confidence}/5</span>
          </div>
          <ConfidenceBar level={chapter.confidence} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-200/80">
        <div className="flex justify-between items-center text-xs">
          <span className="font-medium text-gray-500">{renderStudyHistory()}</span>
          <span className="text-gray-400">Last: {timeAgo(chapter.lastStudied)}</span>
        </div>
      </div>
    </div>
  );
};

export default ChapterCard;