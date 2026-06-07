import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { getAllEntries, getEntryByDate } from '../storage/moodStorage';
import { MoodEntry } from '../types';
import { Colors, getMoodColor } from '../constants/colors';
import EntryCard from '../components/EntryCard';

type MarkedDates = Record<string, { selected: boolean; selectedColor: string; selectedTextColor: string }>;

const LEGEND = [
  { label: '最高 (+3〜+5)', color: '#4CAF50' },
  { label: '良い (+1〜+2)', color: '#8BC34A' },
  { label: '普通 (0)', color: '#FFC107' },
  { label: '悪い (-1〜-2)', color: '#FF9800' },
  { label: '最悪 (-3〜-5)', color: '#F44336' },
] as const;

export default function CalendarScreen() {
  const [markedDates, setMarkedDates] = useState<MarkedDates>({});
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getAllEntries().then((entries) => {
        const marks: MarkedDates = {};
        entries.forEach((e) => {
          marks[e.date] = {
            selected: true,
            selectedColor: getMoodColor(e.mood),
            selectedTextColor: '#fff',
          };
        });
        setMarkedDates(marks);
      });
    }, []),
  );

  const handleDayPress = async (day: { dateString: string }) => {
    const entry = await getEntryByDate(day.dateString);
    if (entry) {
      setSelectedEntry(entry);
      setModalVisible(true);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Calendar
          markedDates={markedDates}
          onDayPress={handleDayPress}
          theme={{
            calendarBackground: Colors.card,
            textSectionTitleColor: Colors.textLight,
            todayTextColor: Colors.primary,
            dayTextColor: Colors.text,
            textDisabledColor: Colors.border,
            arrowColor: Colors.primary,
            monthTextColor: Colors.text,
            indicatorColor: Colors.primary,
            textDayFontWeight: '500',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '600',
          }}
          style={styles.calendar}
        />

        {/* Legend */}
        <View style={styles.legendCard}>
          <Text style={styles.legendTitle}>カラー凡例</Text>
          <View style={styles.legendGrid}>
            {LEGEND.map((item) => (
              <View key={item.label} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <Text style={styles.legendLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Detail modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>記録の詳細</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={12}>
                <Text style={styles.sheetClose}>閉じる</Text>
              </TouchableOpacity>
            </View>
            {selectedEntry && <EntryCard entry={selectedEntry} />}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 12, paddingBottom: 32 },

  calendar: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },

  legendCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  legendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  legendLabel: { fontSize: 12, color: Colors.text },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 36,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  sheetClose: { fontSize: 16, color: Colors.primary, fontWeight: '600' },
});
