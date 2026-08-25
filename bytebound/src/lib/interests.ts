import AsyncStorage from '@react-native-async-storage/async-storage';

const INTERESTS_KEY = 'bytebound.interestTopics';

export async function loadInterests(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(INTERESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export async function saveInterests(topicIds: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(INTERESTS_KEY, JSON.stringify(topicIds));
  } catch {}
}