const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const todayString = (): string => formatDate(new Date());

// "YYYY-MM-DD" → "YYYY年M月D日 (曜)"
export const formatDateDisplay = (dateStr: string): string => {
  // Append T00:00:00 to avoid UTC offset shifting the day
  const date = new Date(`${dateStr}T00:00:00`);
  const weekday = WEEKDAYS[date.getDay()];
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 (${weekday})`;
};
