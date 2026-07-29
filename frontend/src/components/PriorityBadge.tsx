import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { Priority } from '../types';

const LABEL: Record<Priority, string> = { high: 'High', medium: 'Medium', low: 'Low' };

const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => (
  <View
    style={[
      styles.badge,
      { backgroundColor: `${colors.priority[priority]}22`, borderColor: colors.priority[priority] },
    ]}
  >
    <View style={[styles.dot, { backgroundColor: colors.priority[priority] }]} />
    <Text style={[styles.text, { color: colors.priority[priority] }]}>{LABEL[priority]}</Text>
  </View>
);

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  text: { fontSize: 11, fontWeight: '700' },
});

export default PriorityBadge;
