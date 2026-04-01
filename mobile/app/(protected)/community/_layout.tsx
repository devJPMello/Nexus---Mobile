import { rootStackScreenOptions } from '@/constants/stackOptions';
import { Stack } from 'expo-router';

export default function CommunityLayout() {
  return (
    <Stack screenOptions={rootStackScreenOptions}>
      <Stack.Screen name="dicas" />
      <Stack.Screen name="duvidas" />
    </Stack>
  );
}
