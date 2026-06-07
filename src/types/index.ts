export interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: number; // -5 to +5
  sleepHours: number; // 0 to 12
  sleepQuality: number; // 1 to 5
  stressLevel: number; // 1 to 5
  memo: string;
  createdAt: string; // ISO string
}

export type RootTabParamList = {
  Input: undefined;
  Calendar: undefined;
  Charts: undefined;
  History: undefined;
};
