import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RootTabParamList } from '../types';
import { Colors } from '../constants/colors';
import InputScreen from '../screens/InputScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ChartScreen from '../screens/ChartScreen';
import HistoryScreen from '../screens/HistoryScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof RootTabParamList, [IoniconName, IoniconName]> = {
  Input:    ['add-circle',  'add-circle-outline'],
  Calendar: ['calendar',   'calendar-outline'],
  Charts:   ['bar-chart',  'bar-chart-outline'],
  History:  ['list',       'list-outline'],
};

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const [active, inactive] = TAB_ICONS[route.name as keyof RootTabParamList];
        return {
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? active : inactive} size={size} color={color} />
          ),
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textLight,
          tabBarStyle: {
            backgroundColor: Colors.card,
            borderTopColor: Colors.border,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
          },
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 17 },
        };
      }}
    >
      <Tab.Screen name="Input"    component={InputScreen}    options={{ title: '今日の記録', tabBarLabel: '記録' }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: 'カレンダー',  tabBarLabel: 'カレンダー' }} />
      <Tab.Screen name="Charts"   component={ChartScreen}   options={{ title: 'グラフ',      tabBarLabel: 'グラフ' }} />
      <Tab.Screen name="History"  component={HistoryScreen} options={{ title: '記録履歴',    tabBarLabel: '履歴' }} />
    </Tab.Navigator>
  );
}
