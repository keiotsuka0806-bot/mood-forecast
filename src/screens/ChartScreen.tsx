import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Dimensions, StyleSheet } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { getAllEntries } from '../storage/moodStorage';
import { MoodEntry } from '../types';
import { Colors } from '../constants/colors';

const W = Dimensions.get('window').width - 32; // padding 16 * 2

const baseChartConfig = {
  backgroundGradientFrom: Colors.card,
  backgroundGradientTo: Colors.card,
  decimalPlaces: 1,
  labelColor: () => Colors.textLight,
  style: { borderRadius: 12 },
  propsForDots: { r: '4', strokeWidth: '2' },
};

function avg(arr: number[]): string {
  if (!arr.length) return '—';
  return (arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1);
}

export default function ChartScreen() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      getAllEntries().then((data) =>
        setEntries([...data].sort((a, b) => a.date.localeCompare(b.date))),
      );
    }, []),
  );

  if (entries.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>📊</Text>
        <Text style={styles.emptyTitle}>データが不足しています</Text>
        <Text style={styles.emptySub}>2日以上記録するとグラフが表示されます</Text>
      </View>
    );
  }

  const recent = entries.slice(-14);

  const labels = recent.map((e) => {
    const [, m, d] = e.date.split('-');
    return `${parseInt(m)}/${parseInt(d)}`;
  });

  // Mood shifted to 0-10 for chart display (chart-kit doesn't support negative Y)
  const moodShifted = recent.map((e) => e.mood + 5);
  const sleepData = recent.map((e) => e.sleepHours);
  const stressData = recent.map((e) => e.stressLevel);

  const allMoods = entries.map((e) => e.mood);
  const allSleep = entries.map((e) => e.sleepHours);
  const allStress = entries.map((e) => e.stressLevel);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ── Mood chart ── */}
      <ChartCard
        title="気分の推移"
        subtitle="過去14日間  ※ 0=最悪 → 10=最高"
      >
        <LineChart
          data={{ labels, datasets: [{ data: moodShifted, color: () => Colors.primary }] }}
          width={W}
          height={200}
          chartConfig={{
            ...baseChartConfig,
            color: (o = 1) => `rgba(108,99,255,${o})`,
            propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
          }}
          bezier
          fromZero
          segments={5}
          yAxisSuffix=""
          yAxisLabel=""
          style={styles.chart}
        />
      </ChartCard>

      {/* ── Sleep chart ── */}
      <ChartCard title="睡眠時間の推移" subtitle="過去14日間">
        <BarChart
          data={{ labels, datasets: [{ data: sleepData }] }}
          width={W}
          height={200}
          chartConfig={{
            ...baseChartConfig,
            color: (o = 1) => `rgba(123,104,238,${o})`,
          }}
          fromZero
          yAxisSuffix="h"
          yAxisLabel=""
          style={styles.chart}
        />
      </ChartCard>

      {/* ── Stress chart ── */}
      <ChartCard title="ストレスレベルの推移" subtitle="過去14日間  (1〜5)">
        <LineChart
          data={{ labels, datasets: [{ data: stressData }] }}
          width={W}
          height={200}
          chartConfig={{
            ...baseChartConfig,
            color: (o = 1) => `rgba(255,107,107,${o})`,
            propsForDots: { r: '4', strokeWidth: '2', stroke: '#FF6B6B' },
          }}
          bezier
          fromZero
          segments={5}
          yAxisSuffix=""
          yAxisLabel=""
          style={styles.chart}
        />
      </ChartCard>

      {/* ── Stats summary ── */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>統計サマリー</Text>
        <Text style={styles.cardSubtitle}>全記録 ({entries.length}日)</Text>
        <View style={styles.statsGrid}>
          <StatBox label="平均気分" value={avg(allMoods)} unit="/±5" color={Colors.primary} />
          <StatBox label="平均睡眠" value={avg(allSleep)} unit="h" color="#7B68EE" />
          <StatBox label="平均ストレス" value={avg(allStress)} unit="/5" color="#FF6B6B" />
          <StatBox label="記録数" value={String(entries.length)} unit="日" color={Colors.success} />
        </View>
      </View>
    </ScrollView>
  );
}

function ChartCard({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.chartCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

function StatBox({ label, value, unit, color }: {
  label: string; value: string; unit: string; color: string;
}) {
  return (
    <View style={[statStyles.box, { borderTopColor: color }]}>
      <Text style={statStyles.label}>{label}</Text>
      <View style={statStyles.row}>
        <Text style={[statStyles.value, { color }]}>{value}</Text>
        <Text style={statStyles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 3,
    elevation: 2,
  },
  label: { fontSize: 11, color: Colors.textLight, fontWeight: '600', marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  value: { fontSize: 26, fontWeight: 'bold' },
  unit: { fontSize: 13, color: Colors.textLight },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 32 },

  empty: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text, marginBottom: 8 },
  emptySub: { fontSize: 14, color: Colors.textLight, textAlign: 'center' },

  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  chart: { borderRadius: 8, marginLeft: -16 },

  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 3 },
  cardSubtitle: { fontSize: 12, color: Colors.textLight, marginBottom: 14 },

  statsCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
});
