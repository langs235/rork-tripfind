import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, Animated } from 'react-native';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  variant?: 'spinner' | 'skeleton';
  color?: string;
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
  color = '#6B4EFF',
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonContainer}>
          <Pulse style={styles.skeletonHeader} />
          <Pulse style={styles.skeletonCardLarge} />
          <Pulse style={styles.skeletonCardMedium} />
          <Pulse style={styles.skeletonCardSmall} />
          <View style={styles.skeletonRow}>
            <Pulse style={styles.skeletonPill} />
            <Pulse style={[styles.skeletonPill, { width: '40%' }]} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    marginTop: 14,
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },
  skeletonContainer: {
    width: '100%',
    paddingHorizontal: 20,
    gap: 14,
  },
  skeletonHeader: {
    width: '55%',
    height: 22,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  skeletonCardLarge: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
  },
  skeletonCardMedium: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
  },
  skeletonCardSmall: {
    width: '100%',
    height: 80,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  skeletonPill: {
    width: '55%',
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0E0E0',
  },
});
