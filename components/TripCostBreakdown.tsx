import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { DollarSign, ChevronDown, ChevronUp, AlertCircle, Check, Info, Lightbulb, TrendingDown, TrendingUp, Eye, EyeOff } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { 
  calculateTripCost, 
  formatCurrency, 
  getBudgetFitColor, 
  getBudgetFitIcon,
  TripCostBreakdown as TripCostData,
  CostCategory 
} from '@/services/tripCostService';

interface TripCostBreakdownProps {
  destinationId: string;
  destinationName: string;
  duration: number;
  travelers: number;
  onCostCalculated?: (cost: TripCostData) => void;
}

export default function TripCostBreakdown({ 
  destinationId, 
  destinationName, 
  duration, 
  travelers,
  onCostCalculated 
}: TripCostBreakdownProps) {
  const { preferences } = useUserPreferences();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [showHiddenCosts, setShowHiddenCosts] = useState(true);
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['tripCost', destinationId, duration, travelers, preferences.budget],
    queryFn: () => calculateTripCost(destinationId, destinationName, duration, travelers, preferences.budget),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (data) {
      onCostCalculated?.(data);
      Animated.timing(progressAnim, {
        toValue: Math.min(data.budgetFit.percentageOfBudget / 100, 1.2),
        duration: 800,
        useNativeDriver: false,
      }).start();
    }
  }, [data]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Calculating trip costs...</Text>
        <Text style={styles.loadingSubtext}>Including hidden fees and taxes</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={32} color="#EF4444" />
        <Text style={styles.errorText}>Unable to calculate costs</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const budgetColor = getBudgetFitColor(data.budgetFit.status);
  const budgetIcon = getBudgetFitIcon(data.budgetFit.status);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1, 1.2],
    outputRange: ['0%', '100%', '100%'],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Trip Cost Breakdown</Text>
        <Text style={styles.subtitle}>
          {duration} days • {travelers} traveler{travelers > 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.totalCard}>
        <View style={styles.totalHeader}>
          <Text style={styles.totalLabel}>Estimated Total Cost</Text>
          <TouchableOpacity 
            style={styles.hiddenCostsToggle}
            onPress={() => setShowHiddenCosts(!showHiddenCosts)}
          >
            {showHiddenCosts ? <Eye size={16} color="#6B7280" /> : <EyeOff size={16} color="#6B7280" />}
            <Text style={styles.hiddenCostsToggleText}>
              {showHiddenCosts ? 'Showing hidden costs' : 'Hidden costs off'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.totalAmountRow}>
          <Text style={styles.totalAmount}>{formatCurrency(data.totalCost)}</Text>
          {data.hiddenCostsTotal > 0 && showHiddenCosts && (
            <View style={styles.hiddenCostsBadge}>
              <Text style={styles.hiddenCostsBadgeText}>
                +{formatCurrency(data.hiddenCostsTotal)} hidden
              </Text>
            </View>
          )}
        </View>

        <View style={styles.perStats}>
          <View style={styles.perStat}>
            <Text style={styles.perStatLabel}>Per person</Text>
            <Text style={styles.perStatValue}>{formatCurrency(data.costPerPerson)}</Text>
          </View>
          <View style={styles.perStatDivider} />
          <View style={styles.perStat}>
            <Text style={styles.perStatLabel}>Per day</Text>
            <Text style={styles.perStatValue}>{formatCurrency(data.costPerDay)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.budgetFitCard, { borderColor: budgetColor }]}>
        <View style={styles.budgetFitHeader}>
          <Text style={styles.budgetFitIcon}>{budgetIcon}</Text>
          <View style={styles.budgetFitInfo}>
            <Text style={[styles.budgetFitStatus, { color: budgetColor }]}>
              {data.budgetFit.status === 'under' ? 'Under Budget!' : 
               data.budgetFit.status === 'within' ? 'Within Budget' :
               data.budgetFit.status === 'over' ? 'Slightly Over Budget' : 'Over Budget'}
            </Text>
            <Text style={styles.budgetFitMessage}>{data.budgetFit.message}</Text>
          </View>
        </View>

        <View style={styles.budgetProgressContainer}>
          <View style={styles.budgetProgressTrack}>
            <Animated.View 
              style={[
                styles.budgetProgressFill, 
                { 
                  width: progressWidth,
                  backgroundColor: budgetColor,
                }
              ]} 
            />
            <View style={styles.budgetMarker} />
          </View>
          <View style={styles.budgetLabels}>
            <Text style={styles.budgetLabelText}>{formatCurrency(0)}</Text>
            <Text style={styles.budgetLabelText}>Budget: {formatCurrency(data.budgetFit.userBudget)}</Text>
          </View>
        </View>

        <View style={styles.budgetDifference}>
          {data.budgetFit.difference >= 0 ? (
            <View style={styles.budgetDiffPositive}>
              <TrendingDown size={14} color="#10B981" />
              <Text style={styles.budgetDiffPositiveText}>
                {formatCurrency(data.budgetFit.difference)} under budget
              </Text>
            </View>
          ) : (
            <View style={styles.budgetDiffNegative}>
              <TrendingUp size={14} color="#EF4444" />
              <Text style={styles.budgetDiffNegativeText}>
                {formatCurrency(Math.abs(data.budgetFit.difference))} over budget
              </Text>
            </View>
          )}
        </View>

        {data.budgetFit.suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <Text style={styles.suggestionsTitle}>Suggestions:</Text>
            {data.budgetFit.suggestions.slice(0, 3).map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <Text style={styles.suggestionBullet}>•</Text>
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Cost Categories</Text>
        
        {data.categories.map((category) => (
          <View key={category.id} style={styles.categoryCard}>
            <TouchableOpacity 
              style={styles.categoryHeader}
              onPress={() => toggleCategory(category.id)}
              activeOpacity={0.7}
            >
              <View style={styles.categoryLeft}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <View style={styles.categoryBarContainer}>
                    <View 
                      style={[
                        styles.categoryBar, 
                        { width: `${category.percentage}%`, backgroundColor: category.color }
                      ]} 
                    />
                  </View>
                </View>
              </View>
              <View style={styles.categoryRight}>
                <Text style={styles.categoryAmount}>{formatCurrency(category.totalAmount)}</Text>
                <Text style={styles.categoryPercentage}>{category.percentage}%</Text>
                {expandedCategory === category.id ? (
                  <ChevronUp size={16} color="#9CA3AF" />
                ) : (
                  <ChevronDown size={16} color="#9CA3AF" />
                )}
              </View>
            </TouchableOpacity>

            {expandedCategory === category.id && (
              <View style={styles.categoryExpanded}>
                <View style={styles.categoryBreakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Base cost</Text>
                    <Text style={styles.breakdownValue}>{formatCurrency(category.baseAmount)}</Text>
                  </View>
                  
                  {category.hiddenCosts.length > 0 && (
                    <>
                      <View style={styles.hiddenCostsHeader}>
                        <Info size={12} color="#F59E0B" />
                        <Text style={styles.hiddenCostsTitle}>Hidden costs included:</Text>
                      </View>
                      {category.hiddenCosts.map((hc) => (
                        <View key={hc.id} style={styles.hiddenCostRow}>
                          <View style={styles.hiddenCostInfo}>
                            <Text style={styles.hiddenCostName}>{hc.name}</Text>
                            <Text style={styles.hiddenCostDesc}>{hc.description}</Text>
                          </View>
                          <View style={styles.hiddenCostRight}>
                            <Text style={styles.hiddenCostAmount}>{formatCurrency(hc.amount)}</Text>
                            {hc.isOptional && (
                              <Text style={styles.optionalBadge}>Optional</Text>
                            )}
                          </View>
                        </View>
                      ))}
                    </>
                  )}
                </View>
              </View>
            )}
          </View>
        ))}
      </View>

      {data.tips.length > 0 && (
        <View style={styles.tipsSection}>
          <View style={styles.tipsHeader}>
            <Lightbulb size={18} color="#F59E0B" />
            <Text style={styles.tipsTitle}>Money-Saving Tips</Text>
          </View>
          {data.tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.disclaimer}>
        <Info size={14} color="#9CA3AF" />
        <Text style={styles.disclaimerText}>
          Estimates based on average prices. Actual costs may vary by season, availability, and booking time.
        </Text>
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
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
  totalCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  totalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  hiddenCostsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hiddenCostsToggleText: {
    fontSize: 11,
    color: '#6B7280',
  },
  totalAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '700' as const,
    color: '#111827',
  },
  hiddenCostsBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  hiddenCostsBadgeText: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: '#92400E',
  },
  perStats: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 16,
  },
  perStat: {
    flex: 1,
    alignItems: 'center',
  },
  perStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  perStatValue: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#374151',
  },
  perStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E7EB',
  },
  budgetFitCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    marginBottom: 16,
  },
  budgetFitHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  budgetFitIcon: {
    fontSize: 28,
  },
  budgetFitInfo: {
    flex: 1,
  },
  budgetFitStatus: {
    fontSize: 16,
    fontWeight: '700' as const,
    marginBottom: 4,
  },
  budgetFitMessage: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  budgetProgressContainer: {
    marginBottom: 12,
  },
  budgetProgressTrack: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  budgetProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetMarker: {
    position: 'absolute',
    right: 0,
    top: -2,
    bottom: -2,
    width: 3,
    backgroundColor: '#374151',
    borderRadius: 1,
  },
  budgetLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  budgetLabelText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  budgetDifference: {
    marginBottom: 12,
  },
  budgetDiffPositive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  budgetDiffPositiveText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#059669',
  },
  budgetDiffNegative: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  budgetDiffNegativeText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#DC2626',
  },
  suggestionsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  suggestionItem: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  suggestionBullet: {
    fontSize: 12,
    color: '#6B7280',
  },
  suggestionText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
    lineHeight: 16,
  },
  categoriesSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 12,
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 6,
  },
  categoryBarContainer: {
    height: 4,
    backgroundColor: '#F3F4F6',
    borderRadius: 2,
    overflow: 'hidden',
  },
  categoryBar: {
    height: '100%',
    borderRadius: 2,
  },
  categoryRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  categoryAmount: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#111827',
  },
  categoryPercentage: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  categoryExpanded: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    padding: 14,
    backgroundColor: '#FAFAFA',
  },
  categoryBreakdown: {
    gap: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  hiddenCostsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    marginBottom: 4,
  },
  hiddenCostsTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#F59E0B',
  },
  hiddenCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 18,
    borderLeftWidth: 2,
    borderLeftColor: '#FEF3C7',
    marginLeft: 6,
  },
  hiddenCostInfo: {
    flex: 1,
  },
  hiddenCostName: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  hiddenCostDesc: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 1,
  },
  hiddenCostRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  hiddenCostAmount: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  optionalBadge: {
    fontSize: 9,
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  tipsSection: {
    backgroundColor: '#FFFBEB',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#92400E',
  },
  tipItem: {
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 18,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 16,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 16,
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
