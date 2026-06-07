import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { getMoodColor } from '../constants/colors';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const MOOD_VALUES = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5] as const;

export default function MoodSelector({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {MOOD_VALUES.map((v) => {
        const selected = v === value;
        const color = getMoodColor(v);
        return (
          <TouchableOpacity
            key={v}
            style={[styles.button, { borderColor: color }, selected && { backgroundColor: color }]}
            onPress={() => onChange(v)}
            activeOpacity={0.7}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {v > 0 ? `+${v}` : String(v)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
  },
  labelSelected: {
    color: '#fff',
  },
});
