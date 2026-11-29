import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../webgl/reactiveOrbScene';

interface ThemeToggleProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1 rounded-xl border border-[#DCE2EC] dark:border-[#242D3F] bg-white/97 dark:bg-[#0B0E16]/97 p-1 shadow-[0_8px_24px_rgba(16,17,20,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
    >
      <button
        type="button"
        onClick={() => onChange('light')}
        aria-pressed={theme === 'light'}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677FF] ${
          theme === 'light'
            ? 'bg-[#1677FF] text-white'
            : 'text-[#3F4856] dark:text-[#CBD5E1] hover:text-[#090B10] dark:hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
        Light
      </button>
      <button
        type="button"
        onClick={() => onChange('dark')}
        aria-pressed={theme === 'dark'}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677FF] ${
          theme === 'dark'
            ? 'bg-[#1677FF] text-white'
            : 'text-[#3F4856] dark:text-[#CBD5E1] hover:text-[#090B10] dark:hover:text-white'
        }`}
      >
        <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
        Dark
      </button>
    </div>
  );
}
