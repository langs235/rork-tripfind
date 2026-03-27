import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  variant?: 'spinner' | 'skeleton';
}

export default function LoadingState({ 
  message = 'Loading...', 
  size = 'large',
  variant = 'spinner' 
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonContainer}>
          <View style={[styles.skeletonCard, styles.skeleton]} />
          <View style={[styles.skeletonCard, styles.skeleton, { marginTop: 16 }]} />
          <View style={[styles.skeletonCard, styles.skeleton, { marginTop: 16 }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color="#007AFF" />
      {message && <Text style={styles.message}>{message}</Text>}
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
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  skeletonContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  skeletonCard: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  skeleton: {
    backgroundColor: '#E0E0E0',
    opacity: 0.6,
  },
});
