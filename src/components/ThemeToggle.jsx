import { SunIcon, MoonIcon } from '../utils/icons';

export default function ThemeToggle({ theme, onToggle, style }) {
  return (
    <button className="theme-toggle" aria-label="Toggle dark mode" title="Toggle theme" onClick={onToggle} style={style}>
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
