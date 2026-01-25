import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { Plane, Train, Bus, Car, Ship, ArrowRight, Clock, Leaf, DollarSign, ChevronDown, ChevronUp, Check, AlertCircle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { 
  optimizeRoute, 
  formatDuration, 
  getTransportIcon,
  OptimizedRoute,
  TransportOption,
  RouteSegment 
} from '@/services/routeOptimizationService';

interface RouteOptimizationProps {
  origin: { name: string; coordinates: { lat: number; lng: number } };
  destination: { name: string; coordinates: { lat: number; lng: number } };
  onRouteSelect?: (route: OptimizedRoute) => void;
}

const TransportIcon = ({ type, size = 18, color = '#374151' }: { type: TransportOption['type']; size?: number; color?: string }) => {
  switch (type) {
    case 'flight': return <Plane size={size} color={color} />;
    case 'train': return <Train size={size} color={color} />;
    case 'bus': return <Bus size={size} color={color} />;
    case 'ferry': return <Ship size={size} color={color} />;
    case 'car':
    case 'transfer': return <Car size={size} color={color} />;
    default: return <Plane size={size} color={color} />;
  }
};

export default function RouteOptimization({ origin, destination, onRouteSelect }: RouteOptimizationProps) {
  const [selectedOptimization, setSelectedOptimization] = useState<'balanced' | 'fastest' | 'cheapest' | 'eco-friendly'>('balanced');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [expandedSegment, setExpandedSegment] = useState<number | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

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

  const handleOptimizationChange = (type: typeof selectedOptimization) => {
    setSelectedOptimization(type);
  };

  const handleRouteSelect = (route: OptimizedRoute) => {
    setSelectedRouteId(route.id);
    onRouteSelect?.(route);
  };

  const selectedRoute = data?.routes.find(r => r.id === selectedRouteId) || data?.recommendedRoute;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Optimizing your route...</Text>
        <Text style={styles.loadingSubtext}>Finding the best transport options</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={32} color="#EF4444" />
        <Text style={styles.errorText}>Unable to optimize route</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Try Again</Text>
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
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Route Options</Text>
        <Text style={styles.subtitle}>{origin.name} → {destination.name}</Text>
      </View>

      <View style={styles.optimizationTabs}>
        <Animated.View 
          style={[
            styles.tabIndicator, 
            { 
              transform: [{ 
                translateX: slideAnim.interpolate({
                  inputRange: [0, 1, 2, 3],
                  outputRange: [0, 75, 150, 225],
                })
              }] 
            }
          ]} 
        />
        {optimizationOptions.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={styles.optimizationTab}
            onPress={() => handleOptimizationChange(opt.key)}
            activeOpacity={0.7}
          >
            <opt.icon 
              size={14} 
              color={selectedOptimization === opt.key ? '#fff' : '#6B7280'} 
            />
            <Text style={[
              styles.tabText,
              selectedOptimization === opt.key && styles.tabTextActive
            ]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedRoute && (
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Clock size={16} color="#7C3AED" />
              <Text style={styles.summaryValue}>{formatDuration(selectedRoute.totalDuration)}</Text>
              <Text style={styles.summaryLabel}>Total time</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <DollarSign size={16} color="#10B981" />
              <Text style={styles.summaryValue}>${selectedRoute.totalPrice}</Text>
              <Text style={styles.summaryLabel}>Total cost</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Leaf size={16} color="#F59E0B" />
              <Text style={styles.summaryValue}>{selectedRoute.totalCarbonEmission}kg</Text>
              <Text style={styles.summaryLabel}>CO₂</Text>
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
              selectedRouteId === route.id && styles.routeCardSelected
            ]}
            onPress={() => handleRouteSelect(route)}
            activeOpacity={0.8}
          >
            <View style={styles.routeHeader}>
              <View style={styles.routeNameRow}>
                <Text style={styles.routeName}>{route.name}</Text>
                {route.id === data.recommendedRoute.id && (
                  <View style={styles.recommendedBadge}>
                    <Text style={styles.recommendedText}>Recommended</Text>
                  </View>
                )}
              </View>
              {selectedRouteId === route.id && (
                <View style={styles.selectedCheck}>
                  <Check size={14} color="#fff" />
                </View>
              )}
            </View>

            <View style={styles.routeSegments}>
              {route.segments.map((segment, index) => (
                <View key={index} style={styles.segmentContainer}>
                  <View style={styles.segmentMain}>
                    <View style={styles.segmentIcon}>
                      <TransportIcon type={segment.recommendedOption.type} size={16} color="#7C3AED" />
                    </View>
                    <View style={styles.segmentInfo}>
                      <Text style={styles.segmentRoute}>
                        {segment.from.name} → {segment.to.name}
                      </Text>
                      <Text style={styles.segmentDetails}>
                        {segment.recommendedOption.provider} • {formatDuration(segment.recommendedOption.duration)} • ${segment.recommendedOption.price}
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.expandButton}
                      onPress={() => setExpandedSegment(expandedSegment === index ? null : index)}
                    >
                      {expandedSegment === index ? (
                        <ChevronUp size={16} color="#9CA3AF" />
                      ) : (
                        <ChevronDown size={16} color="#9CA3AF" />
                      )}
                    </TouchableOpacity>
                  </View>

                  {expandedSegment === index && (
                    <View style={styles.alternativeOptions}>
                      <Text style={styles.alternativeTitle}>Alternative options:</Text>
                      {segment.transportOptions
                        .filter(opt => opt.id !== segment.recommendedOption.id)
                        .slice(0, 3)
                        .map((option) => (
                          <View key={option.id} style={styles.alternativeOption}>
                            <Text style={styles.alternativeEmoji}>{getTransportIcon(option.type)}</Text>
                            <View style={styles.alternativeInfo}>
                              <Text style={styles.alternativeProvider}>{option.provider}</Text>
                              <Text style={styles.alternativeDetails}>
                                {formatDuration(option.duration)} • ${option.price} • {option.carbonEmission}kg CO₂
                              </Text>
                            </View>
                          </View>
                        ))}
                    </View>
                  )}

                  {index < route.segments.length - 1 && (
                    <View style={styles.segmentConnector}>
                      <View style={styles.connectorLine} />
                    </View>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.routeStats}>
              <View style={styles.routeStat}>
                <Clock size={12} color="#6B7280" />
                <Text style={styles.routeStatText}>{formatDuration(route.totalDuration)}</Text>
              </View>
              <View style={styles.routeStat}>
                <DollarSign size={12} color="#6B7280" />
                <Text style={styles.routeStatText}>${route.totalPrice}</Text>
              </View>
              <View style={styles.routeStat}>
                <Leaf size={12} color="#6B7280" />
                <Text style={styles.routeStatText}>{route.totalCarbonEmission}kg</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {data.optimizationNotes.length > 0 && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesTitle}>💡 Optimization insights</Text>
            {data.optimizationNotes.map((note, index) => (
              <Text key={index} style={styles.noteText}>• {note}</Text>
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
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  optimizationTabs: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    margin: 16,
    borderRadius: 12,
    padding: 4,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 71,
    height: 36,
    backgroundColor: '#7C3AED',
    borderRadius: 8,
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
    fontWeight: '500' as const,
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#fff',
  },
  summaryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 4,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  routesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  routeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  routeCardSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#FAFAFF',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  routeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  routeName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  recommendedBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#059669',
  },
  selectedCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeSegments: {
    marginBottom: 12,
  },
  segmentContainer: {
    marginBottom: 8,
  },
  segmentMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  segmentInfo: {
    flex: 1,
  },
  segmentRoute: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#111827',
  },
  segmentDetails: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  expandButton: {
    padding: 8,
  },
  segmentConnector: {
    paddingLeft: 16,
    height: 16,
  },
  connectorLine: {
    width: 1,
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  alternativeOptions: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginLeft: 44,
  },
  alternativeTitle: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 8,
  },
  alternativeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  alternativeEmoji: {
    fontSize: 16,
  },
  alternativeInfo: {
    flex: 1,
  },
  alternativeProvider: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  alternativeDetails: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  routeStats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  routeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeStatText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  notesContainer: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  notesTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#92400E',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 12,
    color: '#78350F',
    marginBottom: 4,
    lineHeight: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginTop: 16,
  },
  loadingSubtext: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
