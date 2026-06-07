import React, { useState, useCallback } from 'react';
import { View, FlatList, Text, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAllEntries, deleteEntry } from '../storage/moodStorage';
import { MoodEntry } from '../types';
import { Colors } from '../constants/colors';
import EntryCard from '../components/EntryCard';

export default function HistoryScreen() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  const load = async () => {
    setEntries(await getAllEntries());
  };

  const handleDelete = (id: string) => {
    Alert.alert('削除の確認', 'この記録を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(id);
          load();
        },
      },
    ]);
  };

  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>📝</Text>
        <Text style={styles.emptyTitle}>記録がありません</Text>
        <Text style={styles.emptySub}>「記録」タブから今日の気分を入力してみましょう</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={entries}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <EntryCard entry={item} onDelete={handleDelete} />}
      ListHeaderComponent={
        <Text style={styles.count}>{entries.length}件の記録</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 32 },
  count: { fontSize: 13, color: Colors.textLight, fontWeight: '500', marginBottom: 12 },

  empty: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text, marginBottom: 8 },
  emptySub: { fontSize: 15, color: Colors.textLight, textAlign: 'center', lineHeight: 24 },
});
