import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useColors, SPACING } from '@/constants/design';

export default function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const colors = useColors();
  const translateY = useRef(new Animated.Value(-60)).current;
  const wasOffline = useRef(false);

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
        toValue: -60,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isOnline, translateY]);

  return (
    <Animated.View style={[styles.banner, { backgroundColor: colors.danger, transform: [{ translateY }] }]}>
      <View style={styles.inner}>
        <WifiOff size={16} color={colors.textPrimary} />
        <Text style={[styles.text, { color: colors.textPrimary }]}>No internet connection</Text>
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
    paddingTop: 44,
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
  },
});
