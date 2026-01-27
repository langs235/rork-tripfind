import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Inbox, Search, MapPin, Users, Image as ImageIcon } from 'lucide-react-native';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: 'inbox' | 'search' | 'map' | 'users' | 'image';
}

export default function EmptyState({ 
  title, 
  message,
  icon = 'inbox'
}: EmptyStateProps) {
  const renderIcon = () => {
    const iconSize = 64;
    const iconColor = '#CCCCCC';
    
    switch (icon) {
      case 'search':
        return <Search size={iconSize} color={iconColor} />;
      case 'map':
        return <MapPin size={iconSize} color={iconColor} />;
      case 'users':
        return <Users size={iconSize} color={iconColor} />;
      case 'image':
        return <ImageIcon size={iconSize} color={iconColor} />;
      default:
        return <Inbox size={iconSize} color={iconColor} />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {renderIcon()}
      </View>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});
