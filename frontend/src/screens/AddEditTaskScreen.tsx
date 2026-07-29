import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch } from '../store/hooks';
import { addTask, editTask } from '../store/tasksSlice';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import DateTimeField from '../components/DateTimeField';
import { colors } from '../theme/colors';
import { AppStackParamList } from '../navigation/types';
import { Priority } from '../types';

type Props = NativeStackScreenProps<AppStackParamList, 'AddEditTask'>;

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

const AddEditTaskScreen: React.FC<Props> = ({ route, navigation }) => {
  const existing = route.params?.task;
  const dispatch = useAppDispatch();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium');
  const [scheduledAt, setScheduledAt] = useState(existing?.scheduledAt ? new Date(existing.scheduledAt) : new Date());
  const [deadline, setDeadline] = useState(
    existing?.deadline ? new Date(existing.deadline) : new Date(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Give your task a title');
      return;
    }
    setError('');
    setSaving(true);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || 'General',
      priority,
      scheduledAt: scheduledAt.toISOString(),
      deadline: deadline.toISOString(),
    };

    try {
      if (existing) {
        await dispatch(editTask({ id: existing._id, payload })).unwrap();
      } else {
        await dispatch(addTask(payload)).unwrap();
      }
      navigation.goBack();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Could not save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <CustomInput label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Finish project review" />
        <CustomInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Add any extra detail (optional)"
          multiline
          numberOfLines={3}
          style={styles.multiline}
        />
        <CustomInput label="Category / Tag" value={category} onChangeText={setCategory} placeholder="e.g. Work, Personal" />

        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.priorityChip,
                { borderColor: colors.priority[p] },
                priority === p && { backgroundColor: colors.priority[p] },
              ]}
            >
              <Text style={[styles.priorityText, priority === p && styles.priorityTextActive]}>
                {p[0].toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <DateTimeField label="Scheduled for" value={scheduledAt} onChange={setScheduledAt} />
        <DateTimeField label="Deadline" value={deadline} onChange={setDeadline} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <CustomButton
          title={existing ? 'Save Changes' : 'Add Task'}
          onPress={handleSave}
          loading={saving}
          style={styles.saveButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 60 },
  label: { color: colors.textMuted, fontSize: 13, marginBottom: 8, fontWeight: '600' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  priorityRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  priorityChip: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  priorityText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  priorityTextActive: { color: '#0F1220' },
  error: { color: colors.danger, fontSize: 13, marginBottom: 12, textAlign: 'center' },
  saveButton: { marginTop: 8 },
});

export default AddEditTaskScreen;
