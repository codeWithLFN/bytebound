import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { coverUrl } from '@/lib/api';
import type { BookSummary } from '@/types';

export const BOOK_CARD_WIDTH = 128;

type BookCardProps = {
  book: BookSummary;
  width?: number;
  onPress?: (book: BookSummary) => void;
};

function BookCardComponent({ book, width = BOOK_CARD_WIDTH, onPress }: BookCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(book)}
      style={({ pressed }) => [styles.container, { width }, pressed && styles.pressed]}>
      <View style={[styles.coverWrapper, { width, height: Math.round(width * 1.5) }]}>
        <Image
          source={{ uri: coverUrl(book.md5) }}
          recyclingKey={book.md5}
          transition={200}
          style={styles.cover}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.55)']}
          style={styles.coverOverlay}
          pointerEvents="none"
        />
        <View style={styles.formatBadge}>
          <ThemedText style={styles.formatText}>{book.format?.toUpperCase()}</ThemedText>
        </View>
      </View>
      <ThemedText numberOfLines={2} style={styles.title}>
        {book.title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" numberOfLines={1} style={styles.author}>
        {book.author || 'Unknown author'}
      </ThemedText>
    </Pressable>
  );
}

export const BookCard = memo(BookCardComponent);

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  coverWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(120,120,128,0.16)',
  },
  cover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  formatBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  formatText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '600',
  },
  author: {
    fontSize: 11,
    lineHeight: 14,
  },
});