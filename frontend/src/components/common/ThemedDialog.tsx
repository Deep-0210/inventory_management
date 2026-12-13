import type { ComponentProps } from 'react';
import { Dialog } from '@material-tailwind/react';
import { useOptionalTheme } from './ThemeProvider';

export default function ThemedDialog({ className, ...props }: ComponentProps<typeof Dialog>) {
    const mode = useOptionalTheme()?.mode ?? 'light';
    return <Dialog {...props} data-theme={mode} className={['theme-surface', className].filter(Boolean).join(' ')} />;
}
