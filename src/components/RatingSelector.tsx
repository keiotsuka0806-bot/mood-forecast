import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';

type IconName = 'moon' | 'flame' | 'star';

interface Props {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  icon: IconName;
  activeColor: string;
}

export default function RatingSelector({ value, onChange, max = 5, icon, activeColor }: Props) {
  return (
    <View style={styles.container}>
      {Array.from({ length: max }, (_, i) => i + 1).map((i) => (
        <TouchableOpacity key={i} onPress={() => onChange(i)} style={styles.item} activeOpacity={0.7}>
          <Ionicons
            name={i <= value ? icon : (`${icon}-outline` as any)}
            size={34}
            color={i <= value ? activeColor : Colors.border}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
  },
  item: {
    padding: 2,
  },
});
