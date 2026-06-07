import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, getMoodColor, getMoodEmoji } from '../constants/colors';
import { MoodEntry } from '../types';
import { saveEntry, getEntryByDate } from '../storage/moodStorage';
import { todayString, formatDateDisplay } from '../utils/dateUtils';
import MoodSelector from '../components/MoodSelector';
import RatingSelector from '../components/RatingSelector';

export default function InputScreen() {
  const date = todayString();

  const [mood, setMood] = useState(0);
  const [sleepHours, setSleepHours] = useState('7');
  const [sleepQuality, setSleepQuality] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);
  const [alreadySaved, setAlreadySaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getEntryByDate(date).then((entry) => {
        if (entry) {
          setMood(entry.mood);
          setSleepHours(String(entry.sleepHours));
          setSleepQuality(entry.sleepQuality);
          setStressLevel(entry.stressLevel);
          setMemo(entry.memo);
          setAlreadySaved(true);
        } else {
          setAlreadySaved(false);
        }
      });
    }, [date]),
  );

  const handleSave = async () => {
    const hours = parseFloat(sleepHours);
    if (isNaN(hours) || hours < 0 || hours > 24) {
      Alert.alert('入力エラー', '睡眠時間は 0〜24 の数値を入力してください');
      return;
    }

    setSaving(true);
    const entry: MoodEntry = {
      id: `entry_${date}`,
      date,
      mood,
      sleepHours: hours,
      sleepQuality,
      stressLevel,
      memo,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveEntry(entry);
      setAlreadySaved(true);
      Alert.alert('保存完了 ✓', '今日の記録を保存しました');
    } catch {
      Alert.alert('エラー', '保存に失敗しました。もう一度お試しください');
    } finally {
      setSaving(false);
    }
  };

  const moodColor = getMoodColor(mood);
  const moodLabel = mood > 0 ? `+${mood}` : String(mood);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Date header ── */}
        <View style={styles.dateRow}>
          <Text style={styles.dateText}>{formatDateDisplay(date)}</Text>
          {alreadySaved && (
            <View style={styles.savedBadge}>
              <Text style={styles.savedBadgeText}>保存済</Text>
            </View>
          )}
        </View>

        {/* ── Mood ── */}
        <Section title="気分">
          <View style={styles.moodDisplay}>
            <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
            <Text style={[styles.moodValue, { color: moodColor }]}>{moodLabel}</Text>
          </View>
          <MoodSelector value={mood} onChange={setMood} />
          <View style={styles.moodHints}>
            <Text style={styles.hint}>← 最悪 (-5)</Text>
            <Text style={styles.hint}>(+5) 最高 →</Text>
          </View>
        </Section>

        {/* ── Sleep hours ── */}
        <Section title="睡眠時間">
          <View style={styles.sleepRow}>
            <TextInput
              style={styles.sleepInput}
              value={sleepHours}
              onChangeText={setSleepHours}
              keyboardType="decimal-pad"
              placeholder="7.5"
              maxLength={4}
              selectTextOnFocus
            />
            <Text style={styles.unit}>時間</Text>
          </View>
        </Section>

        {/* ── Sleep quality ── */}
        <Section title="睡眠の質">
          <RatingSelector
            value={sleepQuality}
            onChange={setSleepQuality}
            icon="moon"
            activeColor="#7B68EE"
          />
          <RatingHints low="眠れなかった" high="ぐっすり" />
        </Section>

        {/* ── Stress level ── */}
        <Section title="ストレスレベル">
          <RatingSelector
            value={stressLevel}
            onChange={setStressLevel}
            icon="flame"
            activeColor="#FF6B6B"
          />
          <RatingHints low="なし" high="かなり高い" />
        </Section>

        {/* ── Memo ── */}
        <Section title="メモ (任意)">
          <TextInput
            style={styles.memo}
            value={memo}
            onChangeText={setMemo}
            multiline
            numberOfLines={4}
            placeholder="今日の出来事や気づきを記録..."
            textAlignVertical="top"
            placeholderTextColor={Colors.textLight}
          />
        </Section>

        {/* ── Save button ── */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>
              {alreadySaved ? '更新する' : '保存する'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.card}>
      <Text style={sectionStyles.title}>{title}</Text>
      {children}
    </View>
  );
}

function RatingHints({ low, high }: { low: string; high: string }) {
  return (
    <View style={hintStyles.row}>
      <Text style={hintStyles.text}>{low}</Text>
      <Text style={hintStyles.text}>{high}</Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
});

const hintStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  text: { fontSize: 11, color: Colors.textLight },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 36 },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dateText: { fontSize: 15, fontWeight: '600', color: Colors.text },
  savedBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  savedBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  moodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 14,
  },
  moodEmoji: { fontSize: 48 },
  moodValue: { fontSize: 40, fontWeight: 'bold' },
  moodHints: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  hint: { fontSize: 11, color: Colors.textLight },

  sleepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sleepInput: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    width: 110,
    textAlign: 'center',
  },
  unit: { fontSize: 16, color: Colors.textLight },

  memo: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: Colors.text,
    minHeight: 100,
    lineHeight: 22,
  },

  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
