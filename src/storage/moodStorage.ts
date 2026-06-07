import AsyncStorage from '@react-native-async-storage/async-storage';
import { MoodEntry } from '../types';

const STORAGE_KEY = '@mood_forecast_entries';

export const getAllEntries = async (): Promise<MoodEntry[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const entries: MoodEntry[] = JSON.parse(raw);
    return entries.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
};

export const getEntryByDate = async (date: string): Promise<MoodEntry | null> => {
  const entries = await getAllEntries();
  return entries.find((e) => e.date === date) ?? null;
};

export const saveEntry = async (entry: MoodEntry): Promise<void> => {
  const entries = await getAllEntries();
  const idx = entries.findIndex((e) => e.date === entry.date);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

export const deleteEntry = async (id: string): Promise<void> => {
  const entries = await getAllEntries();
  const updated = entries.filter((e) => e.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};
