import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react-native';
import { useColors, COLORS, BUTTON, RADIUS, SPACING } from '@/constants/design';

// Functional component handles the actual UI so hooks work correctly.
function ErrorFallback({ error, errorInfo, onReset }: {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  onReset: () => void;
}) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.iconContainer, { backgroundColor: colors.danger + '22' }]}>
          <AlertTriangle size={48} color={colors.danger} />
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]}>Something Went Wrong</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          We're sorry, but something unexpected happened. Please try again or contact support if the problem persists.
        </Text>

        {__DEV__ && error && (
          <ScrollView style={[styles.errorDetails, { backgroundColor: colors.danger + '15' }]} nestedScrollEnabled>
            <Text style={[styles.errorTitle, { color: colors.danger }]}>Error Details:</Text>
            <Text style={[styles.errorMessage, { color: colors.danger }]}>
              {error.toString()}
            </Text>
            {errorInfo?.componentStack && (
              <Text style={[styles.stackTrace, { color: colors.textMuted }]}>
                {errorInfo.componentStack}
              </Text>
            )}
          </ScrollView>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.accent }]}
            onPress={onReset}
            activeOpacity={0.8}
          >
            <RefreshCw size={18} color={colors.textPrimary} />
            <Text style={[styles.primaryButtonText, { color: colors.textPrimary }]}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: colors.accent + '1A', borderColor: colors.border }]}
            onPress={onReset}
            activeOpacity={0.8}
          >
            <Home size={18} color={colors.accent} />
            <Text style={[styles.secondaryButtonText, { color: colors.accent }]}>Go Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[ErrorBoundary] Caught error:', error);
    this.setState({ errorInfo });
    this.props.onError?.(error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    this.props.onReset?.();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <ErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onReset={this.handleReset}
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  content: {
    borderRadius: RADIUS.large,
    borderWidth: 1,
    padding: SPACING.xxl,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  errorDetails: {
    maxHeight: 150,
    width: '100%',
    borderRadius: RADIUS.small,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  errorTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  errorMessage: {
    fontSize: 11,
    fontFamily: 'monospace',
    marginBottom: SPACING.sm,
  },
  stackTrace: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
  actions: {
    width: '100%',
    gap: SPACING.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: BUTTON.height,
    borderRadius: BUTTON.radius,
    gap: SPACING.sm,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: BUTTON.height,
    borderRadius: BUTTON.radius,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
