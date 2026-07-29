import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <View style={styles.wrapper}>
    <Text style={styles.emoji}>🗒️</Text>
    <Text style={styles.text}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emoji: { fontSize: 42, marginBottom: 12 },
  text: { color: colors.textMuted, fontSize: 14 },
});

export default EmptyState;
