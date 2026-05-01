import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AlertCircle, RefreshCw } from 'lucide-react-native';
import { useColors, BUTTON, RADIUS, SPACING } from '@/constants/design';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
}

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load content. Please try again.',
  onRetry,
  retryText = 'Retry',
}: ErrorStateProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <AlertCircle size={64} color={colors.danger} />
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry && (
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: colors.accent }]}
          onPress={onRetry}
          activeOpacity={0.7}
        >
          <RefreshCw size={18} color={colors.textPrimary} style={styles.retryIcon} />
          <Text style={[styles.retryText, { color: colors.textPrimary }]}>{retryText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxxl,
  },
  iconContainer: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xxl,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: BUTTON.height,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BUTTON.radius,
    gap: SPACING.sm,
  },
  retryIcon: {
    marginRight: 0,
  },
  retryText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
