import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import './Theme.css';

type ColorMode = 'light' | 'dark';

export const DEFAULT_COLOR_MODE: ColorMode = 'dark';
const storageKey = 'deep-inventory-color-mode';
const ThemeContext = createContext<{ mode: ColorMode; toggleMode: () => void } | undefined>(undefined);

function readMode(): ColorMode {
    try {
        const storedMode = localStorage.getItem(storageKey);
        return storedMode === 'light' || storedMode === 'dark' ? storedMode : DEFAULT_COLOR_MODE;
    } catch {
        return DEFAULT_COLOR_MODE;
    }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ColorMode>(readMode);

    const toggleMode = () => {
        const next = mode === 'light' ? 'dark' : 'light';
        setMode(next);
        try {
            localStorage.setItem(storageKey, next);
        } catch {
            // The switch can still apply the mode for this visit.
        }
    };

    return (
        <ThemeContext.Provider value={{ mode, toggleMode }}>
            <div className="theme-surface theme-app" data-theme={mode}>
                {children}
            </div>
        </ThemeContext.Provider>
    );
}

export function useOptionalTheme() {
    return useContext(ThemeContext);
}

export function useTheme() {
    const theme = useContext(ThemeContext);
    if (!theme) throw new Error('ThemeProvider is required');
    return theme;
}
