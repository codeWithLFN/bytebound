import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { Image, Pressable, StyleSheet, useColorScheme, View, type ImageSourcePropType } from 'react-native';
import type { ReactNode } from 'react';

import { ThemedText } from './themed-text';
import { Colors, Spacing, BottomTabInset } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={styles.screen} />
      <TabList asChild>
        <CustomTabBar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon={require('@/assets/images/tabIcons/home.png')} label="Home" />
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon={require('@/assets/images/tabIcons/explore.png')} label="Explore" />
          </TabTrigger>
        </CustomTabBar>
      </TabList>
    </Tabs>
  );
}

function CustomTabBar({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <View
      style={[
        styles.tabBar,
        { backgroundColor: colors.background, borderTopColor: colors.backgroundElement },
      ]}>
      {children}
    </View>
  );
}

function TabButton({
  icon,
  label,
  isFocused,
  ...props
}: TabTriggerSlotProps & { icon: ImageSourcePropType; label: string }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <Pressable {...props} style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <Image
        source={icon}
        style={[styles.icon, { tintColor: isFocused ? colors.text : colors.textSecondary }]}
      />
      <ThemedText
        type="small"
        themeColor={isFocused ? 'text' : 'textSecondary'}
        style={styles.label}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two + BottomTabInset,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  label: {
    fontSize: 11,
  },
});
