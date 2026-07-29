import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '../theme/colors';

interface Props {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
}

const DateTimeField: React.FC<Props> = ({ label, value, onChange }) => {
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TouchableOpacity style={styles.field} onPress={() => setShowDate(true)}>
          <Text style={styles.value}>{value.toLocaleDateString()}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.field} onPress={() => setShowTime(true)}>
          <Text style={styles.value}>{value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </TouchableOpacity>
      </View>

      {showDate && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, selected) => {
            setShowDate(false);
            if (selected) {
              const merged = new Date(value);
              merged.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
              onChange(merged);
            }
          }}
        />
      )}

      {showTime && (
        <DateTimePicker
          value={value}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, selected) => {
            setShowTime(false);
            if (selected) {
              const merged = new Date(value);
              merged.setHours(selected.getHours(), selected.getMinutes());
              onChange(merged);
            }
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { color: colors.textMuted, fontSize: 13, marginBottom: 6, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  field: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  value: { color: colors.text, fontSize: 14 },
});

export default DateTimeField;
