import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  selected: boolean;
  correct?: boolean | null;
  onPress: () => void;
  disabled?: boolean;
}

export function Choice({ label, selected, correct, onPress, disabled }: Props) {
  let bg = '#f5f5f5';
  if (correct === true) bg = '#c8e6c9';
  else if (correct === false) bg = '#ffcdd2';
  else if (selected) bg = '#bbdefb';

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.choice, { backgroundColor: bg }]}>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  choice: { padding: 16, borderRadius: 8, marginVertical: 6 },
  label: { fontSize: 16, color: '#222' },
});
