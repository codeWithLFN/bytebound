import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard, BOOK_CARD_WIDTH } from '@/components/book-card';
import { GlassCard } from '@/components/glass-card';
import { SectionHeader } from '@/components/section-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TopicChip } from '@/components/topic-chip';
import { useAsync } from '@/hooks/use-async';
import { api } from '@/lib/api';
import { loadInterests, saveInterests } from '@/lib/interests';
import type { BookSummary, Topic } from '@/types';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const [interests, setInterests] = useState<string[]>([]);
  const [interestsReady, setInterestsReady] = useState(false);

  useEffect(() => {
    loadInterests().then((ids) => {
      setInterests(ids);
      setInterestsReady(true);
    });
  }, []);

  const topics = useAsync(() => api.getTopics(), []);
  const trending = useAsync(
    () => api.trending(interests),
    [interests.join(',')],
    interestsReady,
  );
  const recommended = useAsync(
    () => api.recommendations(interests),
    [interests.join(',')],
    interestsReady,
  );

  const toggleTopic = useCallback(
    (id: string) => {
      setInterests((prev) => {
        const next = prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id];
        saveInterests(next);
        return next;
      });
    },
    [],
  );

  const openBook = useCallback(
    (book: BookSummary) => router.push({ pathname: '/book/[md5]', params: { md5: book.md5 } }),
    [router],
  );

  const refreshing = trending.loading || recommended.loading;
  const refreshAll = useCallback(() => {
    trending.refresh();
    recommended.refresh();
  }, [trending.refresh, recommended.refresh]);

  const renderBook = useCallback(
    ({ item }: { item: BookSummary }) => <BookCard book={item} onPress={openBook} />,
    [openBook],
  );

  return (
    <ThemedView style={styles.container}>
      {/* Ambient gradient backdrop */}
      <LinearGradient
        colors={['rgba(60,159,254,0.22)', 'rgba(2,116,223,0.05)', 'transparent']}
        style={styles.backdrop}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={[0]}
          keyExtractor={() => 'home'}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing && !topics.loading} onRefresh={refreshAll} />
          }
          renderItem={() => (
            <>
              {/* Header */}
              <ThemedView style={styles.header}>
                <ThemedView>
                  <ThemedText themeColor="textSecondary" style={styles.greeting}>
                    {greeting()}
                  </ThemedText>
                  <ThemedText type="subtitle">Bytebound</ThemedText>
                </ThemedView>
                <GlassCard radius={28} interactive style={styles.avatarWrap}>
                  <Image
                    source={require('@/assets/images/expo-logo.png')}
                    style={styles.avatar}
                  />
                </GlassCard>
              </ThemedView>

              {/* Search shortcut */}
              <Pressable
                onPress={() => router.push('/explore')}
                style={({ pressed }) => [styles.searchPill, pressed && styles.pressed]}>
                <Text style={styles.searchIcon}>⌕</Text>
                <ThemedText themeColor="textSecondary">Search books, authors…</ThemedText>
              </Pressable>

              {/* Your interests */}
              <SectionHeader title="Your interests" />
              <FlatList
                horizontal
                data={topics.data?.topics ?? []}
                keyExtractor={(item: Topic) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
                ListEmptyComponent={
                  topics.loading ? (
                    <ActivityIndicator style={styles.inlineLoader} />
                  ) : (
                    <ThemedText themeColor="textSecondary" style={styles.emptyChips}>
                      No topics available right now.
                    </ThemedText>
                  )
                }
                renderItem={({ item }: { item: Topic }) => (
                  <TopicChip
                    emoji={item.emoji}
                    label={item.label}
                    selected={interests.includes(item.id)}
                    onPress={() => toggleTopic(item.id)}
                  />
                )}
              />

              {/* Trending */}
              <SectionHeader title="Trending this week" />
              {trending.error ? (
                <ThemedText themeColor="textSecondary" style={styles.sectionError}>
                  {trending.error}
                </ThemedText>
              ) : (
                <FlatList
                  horizontal
                  data={trending.data?.results ?? []}
                  keyExtractor={(item: BookSummary) => item.md5}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carousel}
                  ItemSeparatorComponent={() => <ThemedView style={{ width: 16 }} />}
                  ListEmptyComponent={
                    trending.loading ? (
                      <ActivityIndicator style={styles.inlineLoader} />
                    ) : (
                      <ThemedText themeColor="textSecondary" style={styles.emptyChips}>
                        Nothing trending yet — pull to refresh.
                      </ThemedText>
                    )
                  }
                  renderItem={renderBook}
                />
              )}

              {/* Recommended */}
              <SectionHeader title="Recommended for you" />
              {recommended.error ? (
                <ThemedText themeColor="textSecondary" style={styles.sectionError}>
                  {recommended.error}
                </ThemedText>
              ) : (
                <FlatList
                  horizontal
                  data={recommended.data?.results ?? []}
                  keyExtractor={(item: BookSummary) => item.md5}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carouselBottom}
                  ItemSeparatorComponent={() => <ThemedView style={{ width: 16 }} />}
                  ListEmptyComponent={
                    recommended.loading ? (
                      <ActivityIndicator style={styles.inlineLoader} />
                    ) : (
                      <ThemedText themeColor="textSecondary" style={styles.emptyChips}>
                        Pick a few interests to get recommendations.
                      </ThemedText>
                    )
                  }
                  renderItem={renderBook}
                />
              )}

              <ThemedView style={{ height: 40 }} />
            </>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: -80,
    left: 0,
    right: 0,
    height: 420,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 2,
  },
  avatarWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 34,
    height: 32,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: 'rgba(120,120,128,0.12)',
  },
  searchIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8e8e93',
  },
  chipRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 8,
  },
  carousel: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  carouselBottom: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  inlineLoader: {
    width: BOOK_CARD_WIDTH,
    paddingVertical: 60,
  },
  emptyChips: {
    paddingHorizontal: 4,
    paddingVertical: 12,
    fontSize: 13,
  },
  sectionError: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.7,
  },
});