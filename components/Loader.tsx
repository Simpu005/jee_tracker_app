
import React from 'react';

const Loader: React.FC<{ size?: string }> = ({ size = 'w-8 h-8' }) => (
  <div className={`animate-spin rounded-full ${size} border-4 border-t-indigo-500 border-gray-200`}></div>
);

export default Loader;
