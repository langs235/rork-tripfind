import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, Animated } from 'react-native';
import { useColors, RADIUS, SPACING } from '@/constants/design';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  variant?: 'spinner' | 'skeleton';
}

function Pulse({ style }: { style: object }) {
  const opacity = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.85, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 750, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);
  return <Animated.View style={[style, { opacity }]} />;
}

export default function LoadingState({
  message = 'Loading...',
  size = 'large',
  variant = 'spinner',
}: LoadingStateProps) {
  const colors = useColors();

  if (variant === 'skeleton') {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonContainer}>
          <Pulse style={[styles.skeletonHeader, { backgroundColor: colors.surfaceRaised }]} />
          <Pulse style={[styles.skeletonCardLarge, { backgroundColor: colors.surfaceRaised }]} />
          <Pulse style={[styles.skeletonCardMedium, { backgroundColor: colors.surfaceRaised }]} />
          <Pulse style={[styles.skeletonCardSmall, { backgroundColor: colors.surfaceRaised }]} />
          <View style={styles.skeletonRow}>
            <Pulse style={[styles.skeletonPill, { backgroundColor: colors.surfaceRaised }]} />
            <Pulse style={[styles.skeletonPill, { width: '40%', backgroundColor: colors.surfaceRaised }]} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={colors.accent} />
      {message ? <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  message: {
    marginTop: SPACING.lg,
    fontSize: 15,
    fontWeight: '500',
  },
  skeletonContainer: {
    width: '100%',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  skeletonHeader: {
    width: '55%',
    height: 22,
    borderRadius: RADIUS.small,
  },
  skeletonCardLarge: {
    width: '100%',
    height: 180,
    borderRadius: RADIUS.large,
  },
  skeletonCardMedium: {
    width: '100%',
    height: 120,
    borderRadius: RADIUS.large,
  },
  skeletonCardSmall: {
    width: '100%',
    height: 80,
    borderRadius: RADIUS.large,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  skeletonPill: {
    width: '55%',
    height: 36,
    borderRadius: 18,
  },
});
