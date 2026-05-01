import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { DollarSign, ChevronDown, ChevronUp, AlertCircle, Info, Lightbulb, TrendingDown, TrendingUp, Eye, EyeOff } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import {
  calculateTripCost,
  formatCurrency,
  getBudgetFitColor,
  TripCostBreakdown as TripCostData,
} from '@/services/tripCostService';
import { useColors, SPACING, RADIUS } from '@/constants/design';

interface TripCostBreakdownProps {
  destinationId: string;
  destinationName: string;
  duration: number;
  travelers: number;
  onCostCalculated?: (cost: TripCostData) => void;
}

const BUDGET_STATUS_ICONS: Record<string, string> = {
  under: 'trending-down-outline',
  within: 'checkmark-circle-outline',
  over: 'trending-up-outline',
  far_over: 'alert-circle-outline',
};

export default function TripCostBreakdown({
  destinationId,
  destinationName,
  duration,
  travelers,
  onCostCalculated,
}: TripCostBreakdownProps) {
  const { preferences } = useUserPreferences();
  const colors = useColors();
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
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.loadingText, { color: colors.textPrimary }]}>Calculating trip costs...</Text>
        <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>Including hidden fees and taxes</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={32} color={colors.danger} />
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>Unable to calculate costs</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.accent }]} onPress={() => refetch()}>
          <Text style={[styles.retryButtonText, { color: colors.textPrimary }]}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const budgetColor = getBudgetFitColor(data.budgetFit.status);
  const budgetIconName = BUDGET_STATUS_ICONS[data.budgetFit.status] ?? 'alert-circle-outline';

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1, 1.2],
    outputRange: ['0%', '100%', '100%'],
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Trip Cost Breakdown</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {duration} days • {travelers} traveler{travelers > 1 ? 's' : ''}
        </Text>
      </View>

      <View style={[styles.totalCard, { backgroundColor: colors.surface }]}>
        <View style={styles.totalHeader}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Estimated Total Cost</Text>
          <TouchableOpacity
            style={styles.hiddenCostsToggle}
            onPress={() => setShowHiddenCosts(!showHiddenCosts)}
          >
            {showHiddenCosts
              ? <Eye size={16} color={colors.textMuted} />
              : <EyeOff size={16} color={colors.textMuted} />}
            <Text style={[styles.hiddenCostsToggleText, { color: colors.textMuted }]}>
              {showHiddenCosts ? 'Showing hidden costs' : 'Hidden costs off'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.totalAmountRow}>
          <Text style={[styles.totalAmount, { color: colors.textPrimary }]}>{formatCurrency(data.totalCost)}</Text>
          {data.hiddenCostsTotal > 0 && showHiddenCosts && (
            <View style={[styles.hiddenCostsBadge, { backgroundColor: colors.warning + '22' }]}>
              <Text style={[styles.hiddenCostsBadgeText, { color: colors.warning }]}>
                +{formatCurrency(data.hiddenCostsTotal)} hidden
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.perStats, { borderTopColor: colors.border }]}>
          <View style={styles.perStat}>
            <Text style={[styles.perStatLabel, { color: colors.textSecondary }]}>Per person</Text>
            <Text style={[styles.perStatValue, { color: colors.textPrimary }]}>{formatCurrency(data.costPerPerson)}</Text>
          </View>
          <View style={[styles.perStatDivider, { backgroundColor: colors.border }]} />
          <View style={styles.perStat}>
            <Text style={[styles.perStatLabel, { color: colors.textSecondary }]}>Per day</Text>
            <Text style={[styles.perStatValue, { color: colors.textPrimary }]}>{formatCurrency(data.costPerDay)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.budgetFitCard, { backgroundColor: colors.surface, borderColor: budgetColor }]}>
        <View style={styles.budgetFitHeader}>
          <Ionicons name={budgetIconName as any} size={28} color={budgetColor} />
          <View style={styles.budgetFitInfo}>
            <Text style={[styles.budgetFitStatus, { color: budgetColor }]}>
              {data.budgetFit.status === 'under' ? 'Under Budget!' :
               data.budgetFit.status === 'within' ? 'Within Budget' :
               data.budgetFit.status === 'over' ? 'Slightly Over Budget' : 'Over Budget'}
            </Text>
            <Text style={[styles.budgetFitMessage, { color: colors.textSecondary }]}>{data.budgetFit.message}</Text>
          </View>
        </View>

        <View style={styles.budgetProgressContainer}>
          <View style={[styles.budgetProgressTrack, { backgroundColor: colors.border }]}>
            <Animated.View
              style={[
                styles.budgetProgressFill,
                { width: progressWidth, backgroundColor: budgetColor },
              ]}
            />
            <View style={[styles.budgetMarker, { backgroundColor: colors.textPrimary }]} />
          </View>
          <View style={styles.budgetLabels}>
            <Text style={[styles.budgetLabelText, { color: colors.textMuted }]}>{formatCurrency(0)}</Text>
            <Text style={[styles.budgetLabelText, { color: colors.textMuted }]}>Budget: {formatCurrency(data.budgetFit.userBudget)}</Text>
          </View>
        </View>

        <View style={styles.budgetDifference}>
          {data.budgetFit.difference >= 0 ? (
            <View style={[styles.budgetDiffPositive, { backgroundColor: colors.success + '22' }]}>
              <TrendingDown size={14} color={colors.success} />
              <Text style={[styles.budgetDiffPositiveText, { color: colors.success }]}>
                {formatCurrency(data.budgetFit.difference)} under budget
              </Text>
            </View>
          ) : (
            <View style={[styles.budgetDiffNegative, { backgroundColor: colors.danger + '22' }]}>
              <TrendingUp size={14} color={colors.danger} />
              <Text style={[styles.budgetDiffNegativeText, { color: colors.danger }]}>
                {formatCurrency(Math.abs(data.budgetFit.difference))} over budget
              </Text>
            </View>
          )}
        </View>

        {data.budgetFit.suggestions.length > 0 && (
          <View style={[styles.suggestionsContainer, { backgroundColor: colors.surfaceRaised }]}>
            <Text style={[styles.suggestionsTitle, { color: colors.textPrimary }]}>Suggestions:</Text>
            {data.budgetFit.suggestions.slice(0, 3).map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <Text style={[styles.suggestionBullet, { color: colors.textMuted }]}>•</Text>
                <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>{suggestion}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.categoriesSection}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Cost Categories</Text>

        {data.categories.map((category) => (
          <View key={category.id} style={[styles.categoryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => toggleCategory(category.id)}
              activeOpacity={0.7}
            >
              <View style={styles.categoryLeft}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <View style={styles.categoryInfo}>
                  <Text style={[styles.categoryName, { color: colors.textPrimary }]}>{category.name}</Text>
                  <View style={[styles.categoryBarContainer, { backgroundColor: colors.surfaceRaised }]}>
                    <View
                      style={[
                        styles.categoryBar,
                        { width: `${category.percentage}%`, backgroundColor: category.color },
                      ]}
                    />
                  </View>
                </View>
              </View>
              <View style={styles.categoryRight}>
                <Text style={[styles.categoryAmount, { color: colors.textPrimary }]}>{formatCurrency(category.totalAmount)}</Text>
                <Text style={[styles.categoryPercentage, { color: colors.textMuted }]}>{category.percentage}%</Text>
                {expandedCategory === category.id ? (
                  <ChevronUp size={16} color={colors.textMuted} />
                ) : (
                  <ChevronDown size={16} color={colors.textMuted} />
                )}
              </View>
            </TouchableOpacity>

            {expandedCategory === category.id && (
              <View style={[styles.categoryExpanded, { borderTopColor: colors.border, backgroundColor: colors.surfaceRaised }]}>
                <View style={styles.categoryBreakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={[styles.breakdownLabel, { color: colors.textSecondary }]}>Base cost</Text>
                    <Text style={[styles.breakdownValue, { color: colors.textPrimary }]}>{formatCurrency(category.baseAmount)}</Text>
                  </View>

                  {category.hiddenCosts.length > 0 && (
                    <>
                      <View style={styles.hiddenCostsHeader}>
                        <Info size={12} color={colors.warning} />
                        <Text style={[styles.hiddenCostsTitle, { color: colors.warning }]}>Hidden costs included:</Text>
                      </View>
                      {category.hiddenCosts.map((hc) => (
                        <View key={hc.id} style={[styles.hiddenCostRow, { borderLeftColor: colors.warning + '44' }]}>
                          <View style={styles.hiddenCostInfo}>
                            <Text style={[styles.hiddenCostName, { color: colors.textPrimary }]}>{hc.name}</Text>
                            <Text style={[styles.hiddenCostDesc, { color: colors.textMuted }]}>{hc.description}</Text>
                          </View>
                          <View style={styles.hiddenCostRight}>
                            <Text style={[styles.hiddenCostAmount, { color: colors.textPrimary }]}>{formatCurrency(hc.amount)}</Text>
                            {hc.isOptional && (
                              <Text style={[styles.optionalBadge, { color: colors.textMuted, backgroundColor: colors.surfaceRaised }]}>Optional</Text>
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
        <View style={[styles.tipsSection, { backgroundColor: colors.warning + '15' }]}>
          <View style={styles.tipsHeader}>
            <Lightbulb size={18} color={colors.warning} />
            <Text style={[styles.tipsTitle, { color: colors.warning }]}>Money-Saving Tips</Text>
          </View>
          {data.tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>{tip}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={[styles.disclaimer, { backgroundColor: colors.surfaceRaised }]}>
        <Info size={14} color={colors.textMuted} />
        <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
          Estimates based on average prices. Actual costs may vary by season, availability, and booking time.
        </Text>
      </View>

      <View style={{ height: SPACING.xxxl }} />
    </ScrollView>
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
    marginTop: 4,
  },
  totalCard: {
    margin: SPACING.lg,
    borderRadius: RADIUS.large,
    padding: SPACING.xl,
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
    marginBottom: SPACING.sm,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  hiddenCostsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hiddenCostsToggleText: {
    fontSize: 11,
  },
  totalAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '700',
  },
  hiddenCostsBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  hiddenCostsBadgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  perStats: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: SPACING.lg,
  },
  perStat: {
    flex: 1,
    alignItems: 'center',
  },
  perStatLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  perStatValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  perStatDivider: {
    width: 1,
    height: 32,
  },
  budgetFitCard: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.large,
    padding: SPACING.lg,
    borderWidth: 2,
    marginBottom: SPACING.lg,
  },
  budgetFitHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  budgetFitInfo: {
    flex: 1,
  },
  budgetFitStatus: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  budgetFitMessage: {
    fontSize: 13,
    lineHeight: 18,
  },
  budgetProgressContainer: {
    marginBottom: SPACING.md,
  },
  budgetProgressTrack: {
    height: 8,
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
    borderRadius: 1,
  },
  budgetLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  budgetLabelText: {
    fontSize: 11,
  },
  budgetDifference: {
    marginBottom: SPACING.md,
  },
  budgetDiffPositive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: SPACING.sm,
    alignSelf: 'flex-start',
  },
  budgetDiffPositiveText: {
    fontSize: 13,
    fontWeight: '600',
  },
  budgetDiffNegative: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: SPACING.sm,
    alignSelf: 'flex-start',
  },
  budgetDiffNegativeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  suggestionsContainer: {
    borderRadius: SPACING.sm,
    padding: SPACING.md,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  suggestionItem: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: 4,
  },
  suggestionBullet: {
    fontSize: 12,
  },
  suggestionText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  categoriesSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  categoryCard: {
    borderRadius: RADIUS.medium,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
    borderWidth: 1,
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
    gap: SPACING.md,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  categoryBarContainer: {
    height: 4,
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
    fontWeight: '700',
  },
  categoryPercentage: {
    fontSize: 11,
  },
  categoryExpanded: {
    borderTopWidth: 1,
    padding: 14,
  },
  categoryBreakdown: {
    gap: SPACING.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 13,
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  hiddenCostsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  hiddenCostsTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  hiddenCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 18,
    borderLeftWidth: 2,
    marginLeft: 6,
  },
  hiddenCostInfo: {
    flex: 1,
  },
  hiddenCostName: {
    fontSize: 12,
    fontWeight: '500',
  },
  hiddenCostDesc: {
    fontSize: 10,
    marginTop: 1,
  },
  hiddenCostRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  hiddenCostAmount: {
    fontSize: 12,
    fontWeight: '600',
  },
  optionalBadge: {
    fontSize: 9,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  tipsSection: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.medium,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  tipItem: {
    marginBottom: SPACING.sm,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginHorizontal: SPACING.lg,
    padding: SPACING.md,
    borderRadius: SPACING.sm,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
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
