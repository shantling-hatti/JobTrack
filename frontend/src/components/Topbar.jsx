import React from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ onMenuClick }) {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuth();

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="hidden lg:block text-sm text-slate-500 dark:text-slate-400">
        Welcome back, <span className="font-semibold text-slate-900 dark:text-white">{user?.full_name}</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
              {user?.full_name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              {user?.job_title || user?.email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
