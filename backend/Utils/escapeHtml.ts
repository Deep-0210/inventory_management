const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

export function escapeHtml(value: string | number | undefined): string {
    return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}
