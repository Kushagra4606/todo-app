import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
}

const CustomButton: React.FC<Props> = ({ title, onPress, loading, variant = 'primary', style, disabled }) => {
  const variantStyle = variant === 'ghost' ? styles.ghost : variant === 'danger' ? styles.danger : styles.primary;
  const textStyle = variant === 'ghost' ? styles.ghostText : styles.text;

  return (
    <TouchableOpacity
      style={[styles.base, variantStyle, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading ? <ActivityIndicator color={colors.text} /> : <Text style={textStyle}>{title}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  disabled: { opacity: 0.6 },
  text: { color: '#fff', fontSize: 15, fontWeight: '700' },
  ghostText: { color: colors.text, fontSize: 15, fontWeight: '600' },
});

export default CustomButton;
