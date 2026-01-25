export interface CostCategory {
  id: string;
  name: string;
  icon: string;
  baseAmount: number;
  hiddenCosts: HiddenCost[];
  totalAmount: number;
  percentage: number;
  color: string;
}

export interface HiddenCost {
  id: string;
  name: string;
  amount: number;
  description: string;
  isOptional: boolean;
  frequency?: 'one-time' | 'daily' | 'per-person';
}

export interface TripCostBreakdown {
  destinationId: string;
  destinationName: string;
  duration: number;
  travelers: number;
  baseCost: number;
  hiddenCostsTotal: number;
  totalCost: number;
  costPerPerson: number;
  costPerDay: number;
  categories: CostCategory[];
  budgetFit: BudgetFitResult;
  tips: string[];
  generatedAt: number;
}

export interface BudgetFitResult {
  status: 'under' | 'within' | 'over' | 'significantly_over';
  userBudget: number;
  difference: number;
  percentageOfBudget: number;
  message: string;
  suggestions: string[];
}

const CATEGORY_CONFIGS = {
  flights: {
    name: 'Flights',
    icon: '✈️',
    color: '#3B82F6',
    hiddenCosts: [
      { id: 'baggage', name: 'Checked Baggage', multiplier: 0.15, description: 'Per bag, each way', isOptional: true, frequency: 'one-time' as const },
      { id: 'seat-selection', name: 'Seat Selection', multiplier: 0.08, description: 'Premium seat fees', isOptional: true, frequency: 'one-time' as const },
      { id: 'airport-transfer', name: 'Airport Transfers', multiplier: 0.12, description: 'To/from airport', isOptional: false, frequency: 'one-time' as const },
    ],
  },
  accommodation: {
    name: 'Accommodation',
    icon: '🏨',
    color: '#10B981',
    hiddenCosts: [
      { id: 'resort-fee', name: 'Resort/Service Fee', multiplier: 0.12, description: 'Daily facility charge', isOptional: false, frequency: 'daily' as const },
      { id: 'city-tax', name: 'City/Tourist Tax', multiplier: 0.05, description: 'Local tourism tax', isOptional: false, frequency: 'daily' as const },
      { id: 'cleaning-fee', name: 'Cleaning Fee', multiplier: 0.08, description: 'One-time cleaning charge', isOptional: false, frequency: 'one-time' as const },
    ],
  },
  food: {
    name: 'Food & Dining',
    icon: '🍽️',
    color: '#F59E0B',
    hiddenCosts: [
      { id: 'service-charge', name: 'Service Charges', multiplier: 0.15, description: 'Gratuity/service fees', isOptional: false, frequency: 'daily' as const },
      { id: 'beverages', name: 'Beverages', multiplier: 0.20, description: 'Drinks, alcohol', isOptional: true, frequency: 'daily' as const },
    ],
  },
  activities: {
    name: 'Activities',
    icon: '🎯',
    color: '#8B5CF6',
    hiddenCosts: [
      { id: 'booking-fees', name: 'Booking Fees', multiplier: 0.08, description: 'Online booking charges', isOptional: false, frequency: 'one-time' as const },
      { id: 'equipment', name: 'Equipment Rental', multiplier: 0.15, description: 'Gear and equipment', isOptional: true, frequency: 'one-time' as const },
      { id: 'guide-tips', name: 'Guide Tips', multiplier: 0.10, description: 'Gratuity for guides', isOptional: true, frequency: 'one-time' as const },
    ],
  },
  transport: {
    name: 'Local Transport',
    icon: '🚕',
    color: '#EF4444',
    hiddenCosts: [
      { id: 'surge-pricing', name: 'Peak/Surge Pricing', multiplier: 0.20, description: 'Rush hour premiums', isOptional: false, frequency: 'daily' as const },
      { id: 'parking', name: 'Parking Fees', multiplier: 0.10, description: 'Rental car parking', isOptional: true, frequency: 'daily' as const },
    ],
  },
  miscellaneous: {
    name: 'Miscellaneous',
    icon: '📦',
    color: '#6B7280',
    hiddenCosts: [
      { id: 'travel-insurance', name: 'Travel Insurance', multiplier: 0.05, description: 'Trip protection', isOptional: true, frequency: 'one-time' as const },
      { id: 'visa-fees', name: 'Visa/Entry Fees', multiplier: 0.03, description: 'Entry requirements', isOptional: false, frequency: 'per-person' as const },
      { id: 'sim-data', name: 'SIM/Data', multiplier: 0.02, description: 'Mobile connectivity', isOptional: true, frequency: 'one-time' as const },
      { id: 'souvenirs', name: 'Souvenirs & Gifts', multiplier: 0.08, description: 'Shopping buffer', isOptional: true, frequency: 'one-time' as const },
    ],
  },
};

const DESTINATION_COST_MULTIPLIERS: Record<string, number> = {
  'santorini': 1.3,
  'tokyo': 1.2,
  'bali': 0.6,
  'iceland': 1.5,
  'marrakech': 0.7,
  'barcelona': 1.1,
  'rome': 1.15,
  'new-zealand': 1.25,
  'maldives': 1.8,
  'vietnam': 0.5,
};

const BASE_DAILY_COSTS = {
  flights: 400,
  accommodation: 150,
  food: 60,
  activities: 50,
  transport: 30,
  miscellaneous: 20,
};

export async function calculateTripCost(
  destinationId: string,
  destinationName: string,
  duration: number,
  travelers: number,
  userBudget: number
): Promise<TripCostBreakdown> {
  console.log('[TripCost] Calculating costs for:', destinationName);
  console.log('[TripCost] Duration:', duration, 'days, Travelers:', travelers);

  await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 300));

  const costMultiplier = DESTINATION_COST_MULTIPLIERS[destinationId] || 1.0;
  
  const categories: CostCategory[] = Object.entries(CATEGORY_CONFIGS).map(([key, config]) => {
    const baseCost = key === 'flights' 
      ? BASE_DAILY_COSTS[key as keyof typeof BASE_DAILY_COSTS] * travelers * costMultiplier
      : BASE_DAILY_COSTS[key as keyof typeof BASE_DAILY_COSTS] * duration * travelers * costMultiplier;

    const hiddenCosts: HiddenCost[] = config.hiddenCosts.map(hc => {
      let amount = baseCost * hc.multiplier;
      
      if (hc.frequency === 'per-person') {
        amount = amount * travelers;
      } else if (hc.frequency === 'one-time') {
        amount = baseCost * hc.multiplier;
      }
      
      return {
        id: hc.id,
        name: hc.name,
        amount: Math.round(amount),
        description: hc.description,
        isOptional: hc.isOptional,
        frequency: hc.frequency,
      };
    });

    const hiddenCostsTotal = hiddenCosts.reduce((sum, hc) => sum + hc.amount, 0);
    const totalAmount = Math.round(baseCost + hiddenCostsTotal);

    return {
      id: key,
      name: config.name,
      icon: config.icon,
      baseAmount: Math.round(baseCost),
      hiddenCosts,
      totalAmount,
      percentage: 0,
      color: config.color,
    };
  });

  const baseCost = categories.reduce((sum, cat) => sum + cat.baseAmount, 0);
  const hiddenCostsTotal = categories.reduce((sum, cat) => 
    sum + cat.hiddenCosts.reduce((hcSum, hc) => hcSum + hc.amount, 0), 0
  );
  const totalCost = baseCost + hiddenCostsTotal;

  categories.forEach(cat => {
    cat.percentage = Math.round((cat.totalAmount / totalCost) * 100);
  });

  const budgetFit = calculateBudgetFit(totalCost, userBudget, travelers, destinationName);

  const tips = generateCostSavingTips(categories, budgetFit, destinationName);

  console.log('[TripCost] Total cost calculated:', totalCost);
  console.log('[TripCost] Hidden costs:', hiddenCostsTotal, `(${Math.round((hiddenCostsTotal / totalCost) * 100)}%)`);

  return {
    destinationId,
    destinationName,
    duration,
    travelers,
    baseCost,
    hiddenCostsTotal,
    totalCost,
    costPerPerson: Math.round(totalCost / travelers),
    costPerDay: Math.round(totalCost / duration),
    categories,
    budgetFit,
    tips,
    generatedAt: Date.now(),
  };
}

function calculateBudgetFit(
  totalCost: number,
  userBudget: number,
  travelers: number,
  destinationName: string
): BudgetFitResult {
  const totalBudget = userBudget * travelers;
  const difference = totalBudget - totalCost;
  const percentageOfBudget = Math.round((totalCost / totalBudget) * 100);

  let status: BudgetFitResult['status'];
  let message: string;
  const suggestions: string[] = [];

  if (percentageOfBudget <= 80) {
    status = 'under';
    message = `Great news! This trip is well under budget with $${difference.toLocaleString()} to spare.`;
    suggestions.push('Consider upgrading accommodations');
    suggestions.push('Add premium experiences or activities');
    suggestions.push('Extend your trip duration');
  } else if (percentageOfBudget <= 100) {
    status = 'within';
    message = `This trip fits your budget perfectly at ${percentageOfBudget}% of your limit.`;
    suggestions.push('Book early for better prices');
    suggestions.push('Consider travel insurance');
  } else if (percentageOfBudget <= 120) {
    status = 'over';
    message = `This trip is ${percentageOfBudget - 100}% over budget. You\'ll need an extra $${Math.abs(difference).toLocaleString()}.`;
    suggestions.push('Look for off-season travel dates');
    suggestions.push('Choose budget accommodations');
    suggestions.push('Cook some meals instead of dining out');
  } else {
    status = 'significantly_over';
    message = `${destinationName} exceeds your budget by $${Math.abs(difference).toLocaleString()}. Consider alternatives.`;
    suggestions.push('Shorten your trip duration');
    suggestions.push('Reduce number of travelers');
    suggestions.push('Explore more budget-friendly destinations');
    suggestions.push('Save more before booking');
  }

  return {
    status,
    userBudget: totalBudget,
    difference,
    percentageOfBudget,
    message,
    suggestions,
  };
}

function generateCostSavingTips(
  categories: CostCategory[],
  budgetFit: BudgetFitResult,
  destinationName: string
): string[] {
  const tips: string[] = [];

  const flightCategory = categories.find(c => c.id === 'flights');
  if (flightCategory) {
    tips.push(`💡 Book flights 6-8 weeks in advance to save up to 20% on ${destinationName} routes`);
  }

  const accommodationCategory = categories.find(c => c.id === 'accommodation');
  if (accommodationCategory && accommodationCategory.percentage > 25) {
    tips.push('🏠 Consider vacation rentals for stays longer than 5 nights');
  }

  tips.push('📱 Download offline maps to avoid data roaming charges');

  if (budgetFit.status === 'over' || budgetFit.status === 'significantly_over') {
    tips.push('🎫 Look for city passes that bundle attractions for savings');
    tips.push('🍽️ Eat lunch at restaurants instead of dinner for lower prices');
  }

  tips.push(`💳 Use a travel credit card with no foreign transaction fees`);

  return tips.slice(0, 5);
}

export function getBudgetFitColor(status: BudgetFitResult['status']): string {
  switch (status) {
    case 'under': return '#10B981';
    case 'within': return '#3B82F6';
    case 'over': return '#F59E0B';
    case 'significantly_over': return '#EF4444';
    default: return '#6B7280';
  }
}

export function getBudgetFitIcon(status: BudgetFitResult['status']): string {
  switch (status) {
    case 'under': return '✅';
    case 'within': return '👍';
    case 'over': return '⚠️';
    case 'significantly_over': return '❌';
    default: return '💰';
  }
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
