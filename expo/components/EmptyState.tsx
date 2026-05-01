import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Inbox, Search, MapPin, Users, Image as ImageIcon, Heart, Compass } from 'lucide-react-native';
import { useColors, BUTTON, RADIUS, SPACING } from '@/constants/design';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: 'inbox' | 'search' | 'map' | 'users' | 'image' | 'heart' | 'compass';
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title,
  message,
  icon = 'inbox',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const colors = useColors();

  const renderIcon = () => {
    const size = 56;
    const color = colors.accent + '88';
    switch (icon) {
      case 'search':  return <Search  size={size} color={color} />;
      case 'map':     return <MapPin  size={size} color={color} />;
      case 'users':   return <Users   size={size} color={color} />;
      case 'image':   return <ImageIcon size={size} color={color} />;
      case 'heart':   return <Heart   size={size} color={color} />;
      case 'compass': return <Compass size={size} color={color} />;
      default:        return <Inbox   size={size} color={color} />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.accent + '1A' }]}>
        {renderIcon()}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.accent }]}
          onPress={onAction}
          activeOpacity={0.85}
        >
          <Text style={styles.actionBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.huge,
    gap: SPACING.md,
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionBtn: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.lg,
    height: BUTTON.height,
    borderRadius: BUTTON.radius,
    justifyContent: 'center',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
