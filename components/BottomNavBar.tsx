
import React from 'react';
import { SubjectName } from '../types';
import Icon from './Icon';

type View = SubjectName | 'Home';

interface BottomNavBarProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const ICONS = {
    Home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    Physics: "M11.956 2.003a2.002 2.002 0 011.984 1.397l3.963 11.89-6.953-2.318-6.953 2.318 3.963-11.89a2 2 0 011.996-1.397zM12 6.003v10",
    Chemistry: "M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm-2.06-9.62a.5.5 0 00-.4.2l-1.3 2.25a.5.5 0 00.43.77h2.6a.5.5 0 00.44-.77l-1.28-2.25a.5.5 0 00-.4-.2zM12 7a1 1 0 00-1 1v2a1 1 0 102 0V8a1 1 0 00-1-1z",
    Mathematics: "M13.5 4.5l-3 6 3 6M10.5 4.5l-3 6 3 6M6 4.5l-3 6 3 6"
};

const NavItem: React.FC<{
  label: View;
  iconPath: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, iconPath, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
    >
      <div className={`relative w-16 h-8 flex items-center justify-center`}>
          <div className={`absolute top-0 w-16 h-8 rounded-full transition-all duration-300 ${isActive ? 'bg-indigo-100 scale-100' : 'scale-0'}`}></div>
          <Icon path={iconPath} className="w-6 h-6 z-10"/>
      </div>
      <span className={`text-xs font-medium z-10 transition-all duration-300 ${isActive ? 'text-indigo-700' : 'text-gray-600'}`}>{label}</span>
    </button>
  );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeView, setActiveView }) => {
  const navItems: View[] = ['Home', SubjectName.Physics, SubjectName.Chemistry, SubjectName.Mathematics];
  
  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto h-20">
        <div className="bg-white/80 backdrop-blur-md shadow-[0_-2px_10px_rgba(0,0,0,0.05)] border-t border-gray-200/60 rounded-t-2xl flex justify-around items-center h-full">
            {navItems.map(item => (
                <NavItem
                    key={item}
                    label={item}
                    iconPath={ICONS[item]}
                    isActive={activeView === item}
                    onClick={() => setActiveView(item)}
                />
            ))}
        </div>
    </div>
  );
};

export default BottomNavBar;
