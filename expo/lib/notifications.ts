import Constants from 'expo-constants';
import { Platform } from 'react-native';

// expo-notifications push token support was removed from Expo Go in SDK 53.
// We use dynamic imports so the module never loads in Expo Go, preventing
// the DevicePushTokenAutoRegistration crash on Android.
const isExpoGo = Constants.appOwnership === 'expo';

export async function requestNotificationPermission(): Promise<boolean> {
  if (isExpoGo || Platform.OS === 'web') return false;
  const Notifications = await import('expo-notifications');
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function registerForPushNotifications(): Promise<string | null> {
  if (isExpoGo || Platform.OS === 'web') return null;

  const Notifications = await import('expo-notifications');

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('tripfind', {
      name: 'Trip Updates',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6B4EFF',
      sound: 'default',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  try {
    const projectId =
      (Constants.expoConfig?.extra as Record<string, unknown> | undefined)?.eas?.projectId as string | undefined ??
      Constants.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    return tokenData.data;
  } catch {
    return null;
  }
}

export async function scheduleCompletionNotification(
  destinationName: string,
  delaySeconds = 100,
): Promise<string | null> {
  if (isExpoGo || Platform.OS === 'web') return null;
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return null;
    const Notifications = await import('expo-notifications');
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '✈️ Your trip is ready!',
        body: `Your ${destinationName} trip options are ready to view.`,
        sound: true,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: delaySeconds },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelNotification(notificationId: string | null): Promise<void> {
  if (!notificationId || isExpoGo || Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // ignore
  }
}
