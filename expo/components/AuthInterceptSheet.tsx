import React, { useRef, useEffect } from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSignUp: () => void;
  onSignIn: () => void;
}

function SheetContent({ onClose, onSignUp, onSignIn }: Omit<Props, 'visible'>) {
  const orbScale   = useRef(new Animated.Value(1)).current;
  const iconScale  = useRef(new Animated.Value(1)).current;
  const glowAnim   = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(orbScale,  { toValue: 1.2, duration: 3000, useNativeDriver: true }),
      Animated.timing(orbScale,  { toValue: 1,   duration: 3000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(iconScale, { toValue: 1.08, duration: 2000, useNativeDriver: true }),
      Animated.timing(iconScale, { toValue: 1,    duration: 2000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim,  { toValue: 0.9, duration: 1500, useNativeDriver: true }),
      Animated.timing(glowAnim,  { toValue: 0.4, duration: 1500, useNativeDriver: true }),
    ])).start();
  }, []);

  const btnOpacity = glowAnim.interpolate({ inputRange: [0.4, 0.9], outputRange: [0.88, 1] });

  return (
    <View style={styles.sheet}>
      {/* Dark gradient background */}
      <LinearGradient
        colors={['#0f0820', '#12103a', '#0a1a2a']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Orb */}
      <Animated.View style={[styles.orb, { transform: [{ scale: orbScale }] }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(108,99,255,0.4)', 'transparent']}
          style={styles.orbCircle}
        />
      </Animated.View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.handle} />

        {/* Icon */}
        <Animated.View style={[styles.iconWrap, { transform: [{ scale: iconScale }] }]}>
          <LinearGradient
            colors={['#6C63FF', '#4F46E5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconGrad}
          >
            <Ionicons name="map-outline" size={28} color="#fff" />
          </LinearGradient>
        </Animated.View>

        <Text style={styles.title}>One step away</Text>
        <Text style={styles.subtitle}>
          Create a free account to check{'\n'}your trip and build your plan.
        </Text>

        {/* Primary CTA */}
        <Animated.View style={[styles.primaryBtnWrap, { opacity: btnOpacity }]}>
          <TouchableOpacity style={styles.primaryBtn} onPress={onSignUp} activeOpacity={0.85}>
            <LinearGradient
              colors={['#6C63FF', '#4F46E5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryBtnGrad}
            >
              <Ionicons name="sparkles-outline" size={17} color="#fff" />
              <Text style={styles.primaryBtnText}>Create free account</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Secondary CTA */}
        <TouchableOpacity style={styles.secondaryBtn} onPress={onSignIn} activeOpacity={0.8}>
          <Ionicons name="log-in-outline" size={16} color="rgba(255,255,255,0.7)" />
          <Text style={styles.secondaryBtnText}>I already have an account</Text>
        </TouchableOpacity>

        {/* Dismiss */}
        <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
          <Text style={styles.dismissText}>Maybe later</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function AuthInterceptSheet({ visible, onClose, onSignUp, onSignIn }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      {visible && (
        <SheetContent onClose={onClose} onSignUp={onSignUp} onSignIn={onSignIn} />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7,7,13,0.7)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    paddingBottom: 44,
  },
  orb: {
    position: 'absolute',
    top: -80,
    right: -60,
    pointerEvents: 'none',
  },
  orbCircle: {
    width: 250,
    height: 250,
    borderRadius: 125,
  },
  content: {
    zIndex: 5,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center',
    marginTop: 12,
  },
  iconWrap: {
    marginTop: 20,
    marginBottom: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 32,
    elevation: 10,
  },
  iconGrad: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  primaryBtnWrap: {
    alignSelf: 'stretch',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 8,
  },
  primaryBtn: { alignSelf: 'stretch' },
  primaryBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  secondaryBtn: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 14,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  dismissText: { fontSize: 12, color: 'rgba(255,255,255,0.25)', textAlign: 'center' },
});
