import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { Plane, Train, Bus, Car, Ship, Clock, Leaf, DollarSign, ChevronDown, ChevronUp, Check, AlertCircle } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import {
  optimizeRoute,
  formatDuration,
  OptimizedRoute,
  TransportOption,
  RouteSegment,
} from '@/services/routeOptimizationService';
import { useColors, SPACING, RADIUS } from '@/constants/design';

interface RouteOptimizationProps {
  origin: { name: string; coordinates: { lat: number; lng: number } };
  destination: { name: string; coordinates: { lat: number; lng: number } };
  onRouteSelect?: (route: OptimizedRoute) => void;
}

export default function RouteOptimization({ origin, destination, onRouteSelect }: RouteOptimizationProps) {
  const colors = useColors();
  const [selectedOptimization, setSelectedOptimization] = useState<'balanced' | 'fastest' | 'cheapest' | 'eco-friendly'>('balanced');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [expandedSegment, setExpandedSegment] = useState<number | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const TransportIcon = ({ type, size = 18, color }: { type: TransportOption['type']; size?: number; color?: string }) => {
    const c = color ?? colors.textPrimary;
    switch (type) {
      case 'flight': return <Plane size={size} color={c} />;
      case 'train': return <Train size={size} color={c} />;
      case 'bus': return <Bus size={size} color={c} />;
      case 'ferry': return <Ship size={size} color={c} />;
      case 'car':
      case 'transfer': return <Car size={size} color={c} />;
      default: return <Plane size={size} color={c} />;
    }
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['routeOptimization', origin.name, destination.name, selectedOptimization],
    queryFn: () => optimizeRoute(origin, destination, selectedOptimization),
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    if (data?.recommendedRoute) {
      setSelectedRouteId(data.recommendedRoute.id);
      onRouteSelect?.(data.recommendedRoute);
    }
  }, [data]);

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: ['balanced', 'fastest', 'cheapest', 'eco-friendly'].indexOf(selectedOptimization),
      friction: 8,
      tension: 50,
      useNativeDriver: true,
    }).start();
  }, [selectedOptimization]);

  const handleRouteSelect = (route: OptimizedRoute) => {
    setSelectedRouteId(route.id);
    onRouteSelect?.(route);
  };

  const selectedRoute = data?.routes.find(r => r.id === selectedRouteId) || data?.recommendedRoute;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.loadingText, { color: colors.textPrimary }]}>Optimizing your route...</Text>
        <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>Finding the best transport options</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={32} color={colors.danger} />
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>Unable to optimize route</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.accent }]} onPress={() => refetch()}>
          <Text style={[styles.retryButtonText, { color: colors.textPrimary }]}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!data) return null;

  const optimizationOptions = [
    { key: 'balanced' as const, label: 'Best', icon: Check },
    { key: 'fastest' as const, label: 'Fast', icon: Clock },
    { key: 'cheapest' as const, label: 'Cheap', icon: DollarSign },
    { key: 'eco-friendly' as const, label: 'Eco', icon: Leaf },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Route Options</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{origin.name} → {destination.name}</Text>
      </View>

      <View style={[styles.optimizationTabs, { backgroundColor: colors.surfaceRaised }]}>
        <Animated.View
          style={[
            styles.tabIndicator,
            {
              backgroundColor: colors.accent,
              transform: [{
                translateX: slideAnim.interpolate({
                  inputRange: [0, 1, 2, 3],
                  outputRange: [0, 75, 150, 225],
                }),
              }],
            },
          ]}
        />
        {optimizationOptions.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={styles.optimizationTab}
            onPress={() => setSelectedOptimization(opt.key)}
            activeOpacity={0.7}
          >
            <opt.icon
              size={14}
              color={selectedOptimization === opt.key ? colors.textPrimary : colors.textSecondary}
            />
            <Text style={[
              styles.tabText,
              { color: selectedOptimization === opt.key ? colors.textPrimary : colors.textSecondary },
            ]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedRoute && (
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Clock size={16} color={colors.accent} />
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{formatDuration(selectedRoute.totalDuration)}</Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total time</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <DollarSign size={16} color={colors.success} />
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>${selectedRoute.totalPrice}</Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total cost</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <Leaf size={16} color={colors.warning} />
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{selectedRoute.totalCarbonEmission}kg</Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>CO₂</Text>
            </View>
          </View>
        </View>
      )}

      <ScrollView style={styles.routesList} showsVerticalScrollIndicator={false}>
        {data.routes.map((route) => (
          <TouchableOpacity
            key={route.id}
            style={[
              styles.routeCard,
              { backgroundColor: colors.surface },
              selectedRouteId === route.id && { borderColor: colors.accent, backgroundColor: colors.surfaceRaised },
            ]}
            onPress={() => handleRouteSelect(route)}
            activeOpacity={0.8}
          >
            <View style={styles.routeHeader}>
              <View style={styles.routeNameRow}>
                <Text style={[styles.routeName, { color: colors.textPrimary }]}>{route.name}</Text>
                {route.id === data.recommendedRoute.id && (
                  <View style={[styles.recommendedBadge, { backgroundColor: colors.success + '22' }]}>
                    <Text style={[styles.recommendedText, { color: colors.success }]}>Recommended</Text>
                  </View>
                )}
              </View>
              {selectedRouteId === route.id && (
                <View style={[styles.selectedCheck, { backgroundColor: colors.accent }]}>
                  <Check size={14} color={colors.textPrimary} />
                </View>
              )}
            </View>

            <View style={styles.routeSegments}>
              {route.segments.map((segment, index) => (
                <View key={index} style={styles.segmentContainer}>
                  <View style={styles.segmentMain}>
                    <View style={[styles.segmentIcon, { backgroundColor: colors.accent + '22' }]}>
                      <TransportIcon type={segment.recommendedOption.type} size={16} color={colors.accent} />
                    </View>
                    <View style={styles.segmentInfo}>
                      <Text style={[styles.segmentRoute, { color: colors.textPrimary }]}>
                        {segment.from.name} → {segment.to.name}
                      </Text>
                      <Text style={[styles.segmentDetails, { color: colors.textSecondary }]}>
                        {segment.recommendedOption.provider} • {formatDuration(segment.recommendedOption.duration)} • ${segment.recommendedOption.price}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.expandButton}
                      onPress={() => setExpandedSegment(expandedSegment === index ? null : index)}
                    >
                      {expandedSegment === index ? (
                        <ChevronUp size={16} color={colors.textMuted} />
                      ) : (
                        <ChevronDown size={16} color={colors.textMuted} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {expandedSegment === index && (
                    <View style={[styles.alternativeOptions, { backgroundColor: colors.surfaceRaised }]}>
                      <Text style={[styles.alternativeTitle, { color: colors.textSecondary }]}>Alternative options:</Text>
                      {segment.transportOptions
                        .filter(opt => opt.id !== segment.recommendedOption.id)
                        .slice(0, 3)
                        .map((option) => (
                          <View key={option.id} style={styles.alternativeOption}>
                            <TransportIcon type={option.type} size={16} color={colors.textMuted} />
                            <View style={styles.alternativeInfo}>
                              <Text style={[styles.alternativeProvider, { color: colors.textPrimary }]}>{option.provider}</Text>
                              <Text style={[styles.alternativeDetails, { color: colors.textMuted }]}>
                                {formatDuration(option.duration)} • ${option.price} • {option.carbonEmission}kg CO₂
                              </Text>
                            </View>
                          </View>
                        ))}
                    </View>
                  )}

                  {index < route.segments.length - 1 && (
                    <View style={styles.segmentConnector}>
                      <View style={[styles.connectorLine, { backgroundColor: colors.border }]} />
                    </View>
                  )}
                </View>
              ))}
            </View>

            <View style={[styles.routeStats, { borderTopColor: colors.border }]}>
              <View style={styles.routeStat}>
                <Clock size={12} color={colors.textMuted} />
                <Text style={[styles.routeStatText, { color: colors.textSecondary }]}>{formatDuration(route.totalDuration)}</Text>
              </View>
              <View style={styles.routeStat}>
                <DollarSign size={12} color={colors.textMuted} />
                <Text style={[styles.routeStatText, { color: colors.textSecondary }]}>${route.totalPrice}</Text>
              </View>
              <View style={styles.routeStat}>
                <Leaf size={12} color={colors.textMuted} />
                <Text style={[styles.routeStatText, { color: colors.textSecondary }]}>{route.totalCarbonEmission}kg</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {data.optimizationNotes.length > 0 && (
          <View style={[styles.notesContainer, { backgroundColor: colors.warning + '1A' }]}>
            <View style={styles.notesHeader}>
              <Ionicons name="bulb-outline" size={14} color={colors.warning} />
              <Text style={[styles.notesTitle, { color: colors.warning }]}>Optimization insights</Text>
            </View>
            {data.optimizationNotes.map((note, index) => (
              <Text key={index} style={[styles.noteText, { color: colors.textSecondary }]}>• {note}</Text>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: SPACING.xs,
  },
  optimizationTabs: {
    flexDirection: 'row',
    margin: SPACING.lg,
    borderRadius: RADIUS.medium,
    padding: 4,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 71,
    height: 36,
    borderRadius: SPACING.sm,
  },
  optimizationTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
    zIndex: 1,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '500',
  },
  summaryCard: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.medium,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  summaryLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 40,
  },
  routesList: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  routeCard: {
    borderRadius: RADIUS.medium,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  routeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  routeName: {
    fontSize: 15,
    fontWeight: '600',
  },
  recommendedBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 10,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '600',
  },
  selectedCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeSegments: {
    marginBottom: SPACING.md,
  },
  segmentContainer: {
    marginBottom: SPACING.sm,
  },
  segmentMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentIcon: {
    width: 32,
    height: 32,
    borderRadius: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  segmentInfo: {
    flex: 1,
  },
  segmentRoute: {
    fontSize: 13,
    fontWeight: '500',
  },
  segmentDetails: {
    fontSize: 11,
    marginTop: 2,
  },
  expandButton: {
    padding: SPACING.sm,
  },
  segmentConnector: {
    paddingLeft: SPACING.lg,
    height: 16,
  },
  connectorLine: {
    width: 1,
    height: '100%',
  },
  alternativeOptions: {
    borderRadius: SPACING.sm,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    marginLeft: 44,
  },
  alternativeTitle: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  alternativeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 6,
  },
  alternativeInfo: {
    flex: 1,
  },
  alternativeProvider: {
    fontSize: 12,
    fontWeight: '500',
  },
  alternativeDetails: {
    fontSize: 10,
  },
  routeStats: {
    flexDirection: 'row',
    gap: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  routeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeStatText: {
    fontSize: 12,
    fontWeight: '500',
  },
  notesContainer: {
    borderRadius: RADIUS.medium,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  notesTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  noteText: {
    fontSize: 12,
    marginBottom: 4,
    lineHeight: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxxl,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: SPACING.lg,
  },
  loadingSubtext: {
    fontSize: 13,
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxxl,
  },
  errorText: {
    fontSize: 14,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  retryButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: 10,
    borderRadius: SPACING.sm,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
