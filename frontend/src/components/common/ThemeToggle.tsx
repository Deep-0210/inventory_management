import { FiMoon, FiSun } from 'react-icons/fi';
import { useTheme } from './ThemeProvider';

export default function ThemeToggle() {
    const { mode, toggleMode } = useTheme();
    const isDark = mode === 'dark';
    const label = isDark ? 'Light mode' : 'Dark mode';
    const action = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    const Icon = isDark ? FiSun : FiMoon;

    return (
        <button
            className="theme-toggle"
            type="button"
            aria-label={action}
            title={action}
            onClick={toggleMode}
        >
            <Icon aria-hidden="true" />
            <span>{label}</span>
        </button>
    );
}
