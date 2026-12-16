import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const MODES = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export default function ThemeSwitcher({ compact = false }) {
  const { theme, resolvedTheme, setTheme, cycleTheme } = useTheme();

  if (compact) {
    const Icon = resolvedTheme === 'dark' ? Moon : Sun;
    return (
      <button
        type="button"
        onClick={cycleTheme}
        title={`Theme: ${theme} (click to switch)`}
        aria-label="Toggle theme"
        className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)',
        }}
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="grid grid-cols-3 gap-1 rounded-xl p-1"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-color)',
      }}
    >
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-all duration-150"
            style={
              active
                ? {
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--accent-primary)',
                    boxShadow: 'var(--shadow-card)',
                  }
                : {
                    color: 'var(--text-secondary)',
                  }
            }
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
