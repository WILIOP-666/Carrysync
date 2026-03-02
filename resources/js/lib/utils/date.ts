export function formatUTCDate(dateStr: string | null | undefined): string {
    if (!dateStr) return 'No date';

    // Try standard ISO parse first, normalize with Z if missing
    const normalized = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
    const date = new Date(normalized);

    if (!isNaN(date.getTime())) {
        const day = date.toLocaleString('en-US', { weekday: 'short' });
        const dd = date.getDate().toString().padStart(2, '0');
        const month = date.toLocaleString('en-US', { month: 'short' });
        const year = date.getFullYear();
        const time = date.toLocaleString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });

        return `${dd} ${day}, ${month} ${year} ${time}`;
        // → "24 Tue, Feb 2026 08:47 AM"
    }

    // Fallback: handle already-formatted string "22 Sun, Feb 2026 01:52 PM"
    const match = String(dateStr).match(
        /(\d{1,2})\s+\w+,\s+(\w+)\s+(\d{4})\s+(\d{1,2}):(\d{2})\s+(AM|PM)/i
    );

    if (match) {
        const [, day, month, year, hours, minutes, meridiem] = match;
        const reparsed = new Date(`${month} ${day}, ${year} ${hours}:${minutes} ${meridiem} UTC`);
        if (!isNaN(reparsed.getTime())) {
            const dd = reparsed.getDate().toString().padStart(2, '0');
            const dayName = reparsed.toLocaleString('en-US', { weekday: 'short' });
            const monthName = reparsed.toLocaleString('en-US', { month: 'short' });
            const yearNum = reparsed.getFullYear();
            const time = reparsed.toLocaleString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            });
            return `${dd} ${dayName}, ${monthName} ${yearNum} ${time}`;
        }
    }

    console.error('Could not parse date:', dateStr);
    return 'Invalid date';
}