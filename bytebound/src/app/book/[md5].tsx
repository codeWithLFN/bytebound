import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/glass-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAsync } from '@/hooks/use-async';
import { api, coverUrl } from '@/lib/api';
import type { DownloadLink } from '@/types';

function MetaChip({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <ThemedView style={styles.metaChip}>
      <ThemedText themeColor="textSecondary" style={styles.metaLabel}>
        {label}
      </ThemedText>
      <ThemedText style={styles.metaValue} numberOfLines={1}>
        {value}
      </ThemedText>
    </ThemedView>
  );
}

export default function BookScreen() {
  const { md5 } = useLocalSearchParams<{ md5: string }>();
  const [linksVisible, setLinksVisible] = useState(false);
  const [links, setLinks] = useState<DownloadLink[]>([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linksError, setLinksError] = useState<string | null>(null);

  const book = useAsync(() => api.getBook(md5), [md5]);

  useEffect(() => {
    if (!linksVisible || links.length > 0 || linksLoading) return;
    setLinksLoading(true);
    setLinksError(null);
    api
      .getLinks(md5)
      .then((res) => setLinks(res.links))
      .catch((error: unknown) =>
        setLinksError(error instanceof Error ? error.message : 'Could not load links.'),
      )
      .finally(() => setLinksLoading(false));
  }, [linksVisible, md5, links.length, linksLoading]);

  const openLink = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {});
  }, []);

  const details = book.data;

  return (
    <ThemedView style={styles.container}>
      {/* Hero backdrop */}
      {details?.cover && (
        <>
          <Image source={{ uri: details.cover }} style={styles.heroBackdrop} blurRadius={18} />
          <LinearGradient
            colors={['rgba(0,0,0,0.35)', 'transparent', 'rgba(0,0,0,0.55)']}
            style={styles.heroOverlay}
            pointerEvents="none"
          />
        </>
      )}

      <SafeAreaView style={styles.safeArea}>
        {/* Top bar */}
        <ThemedView style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <GlassCard radius={22} interactive style={styles.circleButton}>
              <ThemedText style={styles.backIcon}>‹</ThemedText>
            </GlassCard>
          </Pressable>
        </ThemedView>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {book.loading && (
            <ActivityIndicator size="large" style={styles.loader} color="#3c87f7" />
          )}
          {book.error && !details && (
            <ThemedText themeColor="textSecondary" style={styles.errorText}>
              {book.error}
            </ThemedText>
          )}

          {details && (
            <>
              {/* Cover */}
              <ThemedView style={styles.coverWrap}>
                <Image
                  source={{ uri: details.cover ?? coverUrl(details.md5) }}
                  transition={250}
                  style={styles.cover}
                />
              </ThemedView>

              {/* Title & author */}
              <ThemedText type="subtitle" style={styles.title}>
                {details.title}
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.author}>
                {details.author || 'Unknown author'}
              </ThemedText>

              {/* Meta chips */}
              <ThemedView style={styles.metaRow}>
                <MetaChip label="Year" value={details.year} />
                <MetaChip label="Language" value={details.language} />
                <MetaChip label="Format" value={details.format?.toUpperCase()} />
                <MetaChip label="Size" value={details.filesize} />
              </ThemedView>

              {/* CTA */}
              <Pressable
                onPress={() => setLinksVisible(true)}
                style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
                <ThemedText style={styles.ctaText}>Read · Get the book</ThemedText>
              </Pressable>

              {/* Description */}
              {details.description ? (
                <GlassCard radius={24} style={styles.descriptionCard}>
                  <ThemedText type="smallBold" style={styles.sectionTitle}>
                    About this book
                  </ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.description}>
                    {details.description.replace(/<[^>]*>/g, '').trim()}
                  </ThemedText>
                </GlassCard>
              ) : null}

              {/* Extra meta */}
              {(details.publisher || details.isbn) && (
                <GlassCard radius={24} style={styles.descriptionCard}>
                  <MetaChip label="Publisher" value={details.publisher} />
                  <MetaChip label="ISBN" value={details.isbn} />
                </GlassCard>
              )}

              <ThemedView style={{ height: 40 }} />
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Download links sheet */}
      <Modal
        visible={linksVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setLinksVisible(false)}>
        <ThemedView style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setLinksVisible(false)} />
          <GlassCard radius={32} style={styles.sheet}>
            <ThemedView style={styles.sheetHandle} />
            <ThemedText type="smallBold" style={styles.sheetTitle}>
              Choose a source
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.sheetSubtitle}>
              Opens in your browser or system reader.
            </ThemedText>

            {linksLoading && <ActivityIndicator style={styles.sheetLoader} color="#3c87f7" />}
            {linksError && (
              <ThemedText themeColor="textSecondary" style={styles.sheetError}>
                {linksError}
              </ThemedText>
            )}

            {!linksLoading && !linksError && links.length === 0 && (
              <ThemedText themeColor="textSecondary" style={styles.sheetError}>
                No mirrors available for this book right now.
              </ThemedText>
            )}

            <ScrollView style={styles.linksList} showsVerticalScrollIndicator={false}>
              {links.map((link) => (
                <Pressable
                  key={`${link.label}-${link.url}`}
                  onPress={() => openLink(link.url)}
                  style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}>
                  <ThemedView style={styles.linkIconWrap}>
                    <ThemedText style={styles.linkIcon}>↓</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.linkTextWrap}>
                    <ThemedText numberOfLines={1} style={styles.linkLabel}>
                      {link.label}
                    </ThemedText>
                    <ThemedText themeColor="textSecondary" style={styles.linkSpeed}>
                      {link.speed}
                      {link.source ? ` · ${link.source}` : ''}
                    </ThemedText>
                  </ThemedView>
                  <ThemedText style={styles.linkChevron}>›</ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </GlassCard>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroBackdrop: {
    position: 'absolute',
    top: -60,
    left: -40,
    right: -40,
    height: 480,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 480,
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  circleButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: -2,
  },
  content: {
    paddingBottom: 40,
  },
  loader: {
    marginTop: 120,
  },
  errorText: {
    textAlign: 'center',
    paddingHorizontal: 32,
    marginTop: 80,
  },
  coverWrap: {
    alignSelf: 'center',
    width: 200,
    height: 300,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(120,120,128,0.16)',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  title: {
    textAlign: 'center',
    fontSize: 26,
    lineHeight: 32,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  author: {
    textAlign: 'center',
    fontSize: 15,
    marginTop: 6,
    paddingHorizontal: 24,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 18,
  },
  metaChip: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(120,120,128,0.14)',
    maxWidth: '48%',
  },
  metaLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  cta: {
    marginHorizontal: 20,
    marginTop: 22,
    backgroundColor: '#3c87f7',
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  descriptionCard: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '70%',
    paddingBottom: 30,
    paddingTop: 8,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(120,120,128,0.35)',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    textAlign: 'center',
  },
  sheetSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
  },
  sheetLoader: {
    marginVertical: 28,
  },
  sheetError: {
    textAlign: 'center',
    marginVertical: 24,
    paddingHorizontal: 24,
    fontSize: 13,
  },
  linksList: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.7,
  },
  linkIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(60,135,247,0.15)',
  },
  linkIcon: {
    color: '#3c87f7',
    fontSize: 17,
    fontWeight: '700',
  },
  linkTextWrap: {
    flex: 1,
    gap: 1,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  linkSpeed: {
    fontSize: 12,
  },
  linkChevron: {
    fontSize: 20,
    color: '#8e8e93',
  },
});