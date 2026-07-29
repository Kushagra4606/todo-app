import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { Task } from '../types';
import PriorityBadge from './PriorityBadge';

interface Props {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onPress: () => void;
}

const formatDeadline = (iso: string) => {
  const date = new Date(iso);
  const diffHours = (date.getTime() - Date.now()) / (1000 * 60 * 60);

  const timeLabel = date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffHours < 0) return { label: `Overdue · ${timeLabel}`, overdue: true };
  if (diffHours < 24) return { label: `Due today · ${timeLabel}`, overdue: false };
  return { label: `Due ${timeLabel}`, overdue: false };
};

const TaskItem: React.FC<Props> = ({ task, onToggle, onDelete, onPress }) => {
  const deadlineInfo = formatDeadline(task.deadline);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <TouchableOpacity
        onPress={onToggle}
        style={styles.checkboxWrap}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <View style={[styles.checkbox, task.completed && styles.checkboxChecked]}>
          {task.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, task.completed && styles.titleCompleted]} numberOfLines={1}>
          {task.title}
        </Text>
        {!!task.description && (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        )}
        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          <Text style={[styles.deadline, deadlineInfo.overdue && !task.completed && styles.deadlineOverdue]}>
            {deadlineInfo.label}
          </Text>
        </View>
      </View>

      <TouchableOpacity onPress={onDelete} style={styles.deleteButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={styles.deleteIcon}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkboxWrap: { paddingTop: 2, marginRight: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.primary },
  checkmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  content: { flex: 1 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 2 },
  titleCompleted: { textDecorationLine: 'line-through', color: colors.textMuted },
  description: { color: colors.textMuted, fontSize: 13, marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deadline: { color: colors.textMuted, fontSize: 12 },
  deadlineOverdue: { color: colors.danger, fontWeight: '700' },
  deleteButton: { paddingLeft: 10, paddingTop: 2 },
  deleteIcon: { color: colors.textMuted, fontSize: 16 },
});

export default TaskItem;
