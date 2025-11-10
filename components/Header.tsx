
import React from 'react';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon.tsx';

export const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <ShieldCheckIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="ml-3 text-2xl font-bold text-gray-800 dark:text-gray-100">
              Agentic Risk Assessment
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};
