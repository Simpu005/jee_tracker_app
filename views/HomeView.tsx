import React, { useState } from 'react';
import Loader from '../components/Loader';
import Icon from '../components/Icon';

interface HomeViewProps {
  onProcessLog: (log: string) => Promise<string>;
}

const PaperPlaneIcon = "M2.01 21L23 12 2.01 3 2 10l15 2-15 2z";
const AIEnhanceIcon = "M12 2.5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 12 2.5zm5.58 12.22-1.89-1.89-1.89 1.89a.5.5 0 0 1-.71 0l-.88-.88-.88.88a.5.5 0 0 1-.71 0l-1.89-1.89-1.89 1.89a.5.5 0 0 1-.71 0l-.88-.88a.5.5 0 0 1 0-.71l1.89-1.89-1.89-1.89a.5.5 0 0 1 0-.71l.88-.88a.5.5 0 0 1 .71 0l1.89 1.89 1.89-1.89a.5.5 0 0 1 .71 0l.88.88.88-.88a.5.5 0 0 1 .71 0l1.89 1.89 1.89-1.89a.5.5 0 0 1 .71 0l.88.88a.5.5 0 0 1 0 .71l-1.89 1.89 1.89 1.89a.5.5 0 0 1 0 .71l-.88.88a.5.5 0 0 1-.71 0z";


const HomeView: React.FC<HomeViewProps> = ({ onProcessLog }) => {
  const [logText, setLogText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');

  const handleSubmit = async () => {
    if (!logText.trim()) return;
    setIsLoading(true);
    setAiFeedback('');
    const feedback = await onProcessLog(logText);
    setAiFeedback(feedback);
    setLogText('');
    setIsLoading(false);
  };

  return (
    <div className="p-4 pb-24 flex flex-col h-full">
      <h1 className="text-2xl font-bold text-gray-800">Study Log</h1>
      <p className="text-gray-500 mt-1">What did you accomplish today?</p>

      <div className="mt-6 flex-grow flex flex-col">
        <div className="relative flex-grow">
          <textarea
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            placeholder="e.g., Today I revised Kinematics in Physics, solved 25 questions, and feel pretty confident. For math, I started complex numbers. Tomorrow's todo: solve 20 math problems."
            className="w-full h-full p-4 pr-12 text-gray-700 bg-white/60 backdrop-blur-sm border border-gray-300/50 rounded-xl resize-none focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            rows={8}
          />
        </div>

        {aiFeedback && (
          <div className="mt-4">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md border border-gray-200/50">
                <div className="flex items-start">
                    <Icon path={AIEnhanceIcon} className="w-6 h-6 text-indigo-500 mr-3 mt-1 flex-shrink-0" />
                    <div className="flex-1 overflow-hidden">
                        <h3 className="font-semibold text-gray-800">AI Feedback</h3>
                        <div className="mt-2 max-h-40 overflow-y-auto pr-2 text-sm text-gray-700/90 whitespace-pre-wrap">
                            {aiFeedback}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        )}
      </div>

      <div className="mt-4">
        <button
          onClick={handleSubmit}
          disabled={isLoading || !logText.trim()}
          className="w-full flex items-center justify-center text-lg font-semibold py-3 px-6 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          {isLoading ? (
            <Loader size="w-6 h-6" />
          ) : (
            <>
              <Icon path={PaperPlaneIcon} className="w-5 h-5 mr-3" />
              <span>Process with AI</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default HomeView;
