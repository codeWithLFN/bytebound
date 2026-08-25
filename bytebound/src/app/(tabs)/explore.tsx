import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard, BOOK_CARD_WIDTH } from '@/components/book-card';
import { SectionHeader } from '@/components/section-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TopicChip } from '@/components/topic-chip';
import { useAsync } from '@/hooks/use-async';
import { api } from '@/lib/api';
import type { BookSummary, Topic } from '@/types';

const PAGE_SIZE = 20;

export default function ExploreScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [results, setResults] = useState<BookSummary[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const requestIdRef = useRef(0);

  const topics = useAsync(() => api.getTopics(), []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch results whenever query or topics change
  useEffect(() => {
    const searching = debouncedQuery.length > 0;
    if (!searching && selectedTopics.length === 0) {
      setResults([]);
      setError(null);
      return;
    }

    const requestId = ++requestIdRef.current;
    setInitialLoading(true);
    setError(null);

    const fetchPromise = searching
      ? api.search(debouncedQuery, 1)
      : api.discover(selectedTopics);

    fetchPromise
      .then((res) => {
        if (requestId !== requestIdRef.current) return;
        setResults(res.results);
        setPage(1);
        setHasMore(res.results.length >= PAGE_SIZE);
      })
      .catch((err: unknown) => {
        if (requestId !== requestIdRef.current) return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
        setResults([]);
      })
      .finally(() => {
        if (requestId === requestIdRef.current) setInitialLoading(false);
      });
  }, [debouncedQuery, selectedTopics]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || initialLoading || debouncedQuery.length === 0) return;
    setLoadingMore(true);
    try {
      const res = await api.search(debouncedQuery, page + 1);
      setResults((prev) => [...prev, ...res.results]);
      setPage((p) => p + 1);
      setHasMore(res.results.length >= PAGE_SIZE);
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, initialLoading, debouncedQuery, page]);

  const toggleTopic = useCallback((id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }, []);

  const openBook = useCallback(
    (book: BookSummary) => router.push({ pathname: '/book/[md5]', params: { md5: book.md5 } }),
    [router],
  );

  const renderBook = useCallback(
    ({ item }: { item: BookSummary }) => (
      <Pressable onPress={() => openBook(item)} style={({ pressed }) => pressed && styles.pressed}>
        <BookCard book={item} width={BOOK_CARD_WIDTH} />
      </Pressable>
    ),
    [openBook],
  );

  const isBrowsing = debouncedQuery.length > 0 || selectedTopics.length > 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Explore</ThemedText>
        </ThemedView>

        {/* Search field */}
        <ThemedView style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search books, authors…"
            placeholderTextColor="#8e8e93"
            style={styles.input}
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </ThemedView>

        {/* Topic filter chips */}
        <FlatList
          horizontal
          data={topics.data?.topics ?? []}
          keyExtractor={(item: Topic) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          renderItem={({ item }: { item: Topic }) => (
            <TopicChip
              emoji={item.emoji}
              label={item.label}
              selected={selectedTopics.includes(item.id)}
              onPress={() => toggleTopic(item.id)}
            />
          )}
        />

        {/* Results */}
        <SectionHeader
          title={
            debouncedQuery
              ? `Results for “${debouncedQuery}”`
              : selectedTopics.length > 0
                ? 'Discover'
                : 'Browse'
          }
        />

        <FlatList
          data={results}
          keyExtractor={(item: BookSummary) => item.md5}
          numColumns={3}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            initialLoading ? (
              <ActivityIndicator style={styles.loader} color="#3c87f7" />
            ) : error ? (
              <ThemedText themeColor="textSecondary" style={styles.empty}>
                {error}
              </ThemedText>
            ) : !isBrowsing ? (
              <ThemedText themeColor="textSecondary" style={styles.empty}>
                Search for a book or pick a topic to start discovering.
              </ThemedText>
            ) : (
              <ThemedText themeColor="textSecondary" style={styles.empty}>
                No books found. Try different keywords.
              </ThemedText>
            )
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator style={styles.footerLoader} color="#3c87f7" /> : null
          }
          renderItem={renderBook}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  searchWrap: {
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(120,120,128,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  input: {
    fontSize: 16,
    paddingVertical: 11,
    color: '#000000',
  },
  chipRow: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  grid: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  loader: {
    marginTop: 60,
  },
  footerLoader: {
    paddingVertical: 20,
  },
  empty: {
    textAlign: 'center',
    marginTop: 60,
    paddingHorizontal: 32,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});