import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type TopicChipProps = {
  emoji: string;
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

function TopicChipComponent({ emoji, label, selected = false, onPress }: TopicChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: theme.backgroundElement },
        selected && { backgroundColor: '#3c87f7' },
        pressed && styles.pressed,
      ]}>
      <ThemedText style={[styles.emoji, selected && styles.selectedText]}>{emoji}</ThemedText>
      <ThemedText style={[styles.label, selected && styles.selectedText]}>{label}</ThemedText>
    </Pressable>
  );
}

export const TopicChip = memo(TopicChipComponent);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
  emoji: {
    fontSize: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  selectedText: {
    color: '#ffffff',
  },
});