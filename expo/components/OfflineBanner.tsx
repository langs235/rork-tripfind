import React, { useEffect, useRef, useCallback } from 'react';
import { Animated, Text, StyleSheet, View, LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WifiOff } from 'lucide-react-native';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useColors, SPACING } from '@/constants/design';

export default function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  // Start with a large enough value — onLayout will refine it
  const bannerHeight = useRef(120);
  const translateY = useRef(new Animated.Value(-120)).current;
  const wasOffline = useRef(false);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const h = e.nativeEvent.layout.height;
      bannerHeight.current = h;
      // If currently hidden, snap to the correct off-screen position silently
      if (isOnline && !wasOffline.current) {
        translateY.setValue(-h);
      }
    },
    [isOnline, translateY],
  );

  useEffect(() => {
    if (!isOnline) {
      wasOffline.current = true;
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
    } else if (wasOffline.current) {
      Animated.timing(translateY, {
        toValue: -bannerHeight.current,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isOnline, translateY]);

  return (
    <Animated.View
      onLayout={handleLayout}
      style={[
        styles.banner,
        {
          backgroundColor: colors.danger,
          transform: [{ translateY }],
          paddingTop: insets.top + SPACING.sm,
        },
      ]}
    >
      <View style={styles.inner}>
        <WifiOff size={16} color="#fff" strokeWidth={2} />
        <Text style={styles.text}>No internet connection</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingBottom: SPACING.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
});
