import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MoodEntry } from '../types';
import { Colors, getMoodColor, getMoodEmoji } from '../constants/colors';
import { formatDateDisplay } from '../utils/dateUtils';

interface Props {
  entry: MoodEntry;
  onDelete?: (id: string) => void;
  onPress?: () => void;
}

export default function EntryCard({ entry, onDelete, onPress }: Props) {
  const moodColor = getMoodColor(entry.mood);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.75 : 1} disabled={!onPress}>
      <View style={[styles.card, { borderLeftColor: moodColor }]}>
        <View style={styles.header}>
          <Text style={styles.date}>{formatDateDisplay(entry.date)}</Text>
          {onDelete && (
            <TouchableOpacity onPress={() => onDelete(entry.id)} hitSlop={8}>
              <Ionicons name="trash-outline" size={18} color={Colors.textLight} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.metrics}>
          <View style={styles.moodRow}>
            <Text style={styles.emoji}>{getMoodEmoji(entry.mood)}</Text>
            <Text style={[styles.moodValue, { color: moodColor }]}>
              {entry.mood > 0 ? `+${entry.mood}` : String(entry.mood)}
            </Text>
          </View>
          <View style={styles.stats}>
            <Stat icon="moon-outline" label={`${entry.sleepHours}h`} />
            <Stat icon="star-outline" label={`質 ${entry.sleepQuality}/5`} />
            <Stat icon="flame-outline" label={`ST ${entry.stressLevel}/5`} />
          </View>
        </View>

        {!!entry.memo && (
          <Text style={styles.memo} numberOfLines={2}>
            {entry.memo}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

function Stat({ icon, label }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string }) {
  return (
    <View style={statStyles.row}>
      <Ionicons name={icon} size={13} color={Colors.textLight} />
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  label: { fontSize: 12, color: Colors.textLight },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  date: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emoji: { fontSize: 30 },
  moodValue: { fontSize: 24, fontWeight: 'bold' },
  stats: { flexDirection: 'row', gap: 12 },
  memo: {
    marginTop: 10,
    fontSize: 13,
    color: Colors.textLight,
    fontStyle: 'italic',
    lineHeight: 18,
  },
});
