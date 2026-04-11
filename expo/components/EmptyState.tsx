import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Inbox, Search, MapPin, Users, Image as ImageIcon, Heart, Compass } from 'lucide-react-native';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: 'inbox' | 'search' | 'map' | 'users' | 'image' | 'heart' | 'compass';
  /** Label for the action button */
  actionLabel?: string;
  onAction?: () => void;
  /** Optional accent color for the action button and icon */
  accentColor?: string;
}

export default function EmptyState({
  title,
  message,
  icon = 'inbox',
  actionLabel,
  onAction,
  accentColor = '#6B4EFF',
}: EmptyStateProps) {
  const renderIcon = () => {
    const size = 56;
    const color = accentColor + '55';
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
      <View style={[styles.iconWrap, { backgroundColor: accentColor + '12' }]}>
        {renderIcon()}
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: accentColor }]}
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
    padding: 40,
    gap: 12,
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionBtn: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
