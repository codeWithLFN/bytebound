import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TopicChip } from '@/components/topic-chip';
import { useAsync } from '@/hooks/use-async';
import { api } from '@/lib/api';
import { saveInterests } from '@/lib/interests';

type Slide = {
  emoji: string;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    emoji: '📚',
    title: 'Welcome to Bytebound',
    description:
      'Millions of books at your fingertips. Search, discover and start reading in seconds.',
  },
  {
    emoji: '🔥',
    title: 'Trending & Personalised',
    description:
      'See what the world is reading this week and get recommendations tuned to your taste.',
  },
  {
    emoji: '⚡',
    title: 'Fast, Flexible Sources',
    description:
      'Every book comes with multiple mirrors — pick the fastest one and open it instantly.',
  },
];

const INTERESTS_STEP = SLIDES.length;

export function OnboardingSlider({ onComplete }: { onComplete: () => void }) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide | null>>(null);
  const [index, setIndex] = useState(0);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const topics = useAsync(() => api.getTopics(), []);
  const isLast = index === INTERESTS_STEP;

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index && next >= 0 && next <= INTERESTS_STEP) {
      setIndex(next);
    }
  };

  const goToSlide = (target: number) => {
    listRef.current?.scrollToIndex({ index: target, animated: true });
  };

  const handleNext = () => {
    if (isLast) {
      saveInterests(selectedTopics);
      onComplete();
    } else {
      goToSlide(index + 1);
    }
  };

  const toggleTopic = (id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const renderSlide = ({ item }: { item: Slide }) => (
    <ThemedView style={[styles.slide, { width }]}>
      <ThemedView type="backgroundElement" style={styles.iconCircle}>
        <ThemedText style={styles.emoji}>{item.emoji}</ThemedText>
      </ThemedView>
      <ThemedText type="subtitle" style={styles.slideTitle}>
        {item.title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.slideDescription}>
        {item.description}
      </ThemedText>
    </ThemedView>
  );

  const renderInterests = () => (
    <ThemedView style={[styles.slide, styles.interestsSlide, { width }]}>
      <ThemedView type="backgroundElement" style={styles.iconCircle}>
        <ThemedText style={styles.emoji}>✨</ThemedText>
      </ThemedView>
      <ThemedText type="subtitle" style={styles.slideTitle}>
        What do you love to read?
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.slideDescription}>
        Pick a few topics — we'll tailor your recommendations.
      </ThemedText>

      <FlatList
        data={topics.data?.topics ?? []}
        keyExtractor={(item) => item.id}
        numColumns={3}
        columnWrapperStyle={styles.chipRow}
        contentContainerStyle={styles.chipGrid}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          topics.loading ? (
            <ActivityIndicator color="#3c87f7" />
          ) : (
            <ThemedText themeColor="textSecondary" style={styles.topicsError}>
              Couldn't load topics — you can pick them later in the app.
            </ThemedText>
          )
        }
        renderItem={({ item }) => (
          <TopicChip
            emoji={item.emoji}
            label={item.label}
            selected={selectedTopics.includes(item.id)}
            onPress={() => toggleTopic(item.id)}
          />
        )}
      />
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.topBar}>
          <ThemedText type="code">bytebound</ThemedText>
          {!isLast && (
            <Pressable onPress={() => { saveInterests(selectedTopics); onComplete(); }} hitSlop={12}>
              <ThemedText themeColor="textSecondary">Skip</ThemedText>
            </Pressable>
          )}
        </ThemedView>

        <FlatList
          ref={listRef}
          data={[...SLIDES, null]}
          keyExtractor={(item, i) => item?.title ?? `interests-${i}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onMomentumScrollEnd={handleScrollEnd}
          getItemLayout={(_, slideIndex) => ({
            length: width,
            offset: width * slideIndex,
            index: slideIndex,
          })}
          renderItem={({ item, index: i }) =>
            item ? renderSlide({ item }) : i === INTERESTS_STEP ? renderInterests() : null
          }
        />

        <ThemedView style={styles.footer}>
          <ThemedView style={styles.dotsRow}>
            {[...SLIDES, null].map((slide, dotIndex) => (
              <Pressable
                key={slide?.title ?? `dot-${dotIndex}`}
                onPress={() => goToSlide(dotIndex)}
                hitSlop={8}>
                <ThemedView
                  type={dotIndex === index ? 'backgroundSelected' : 'backgroundElement'}
                  style={[styles.dot, dotIndex === index && styles.dotActive]}
                />
              </Pressable>
            ))}
          </ThemedView>

          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            <ThemedText style={styles.buttonText}>
              {isLast ? 'Start Reading' : 'Next'}
            </ThemedText>
          </Pressable>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 500,
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingHorizontal: 32,
  },
  interestsSlide: {
    justifyContent: 'flex-start',
    paddingTop: 20,
  },
  iconCircle: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 56,
  },
  slideTitle: {
    textAlign: 'center',
  },
  slideDescription: {
    textAlign: 'center',
    maxWidth: 320,
  },
  chipGrid: {
    alignSelf: 'stretch',
    paddingBottom: 12,
    gap: 10,
  },
  chipRow: {
    justifyContent: 'center',
    gap: 10,
  },
  topicsError: {
    textAlign: 'center',
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 24,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 32,
  },
  button: {
    backgroundColor: '#3c87f7',
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
});