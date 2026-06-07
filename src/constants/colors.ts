export const Colors = {
  primary: '#6C63FF',
  primaryLight: '#E8E7FF',
  background: '#F0F0F7',
  card: '#FFFFFF',
  text: '#2D2D2D',
  textLight: '#888888',
  border: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FF9800',
  danger: '#F44336',
} as const;

export const getMoodColor = (mood: number): string => {
  if (mood >= 3) return '#4CAF50';
  if (mood >= 1) return '#8BC34A';
  if (mood === 0) return '#FFC107';
  if (mood >= -2) return '#FF9800';
  return '#F44336';
};

export const getMoodEmoji = (mood: number): string => {
  if (mood >= 4) return '😄';
  if (mood >= 2) return '😊';
  if (mood >= 0) return '😐';
  if (mood >= -2) return '😔';
  return '😢';
};
