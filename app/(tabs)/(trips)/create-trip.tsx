import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  ChevronRight,
  X,
  Plane,
  Mountain,
  Palmtree,
  Building2,
  Tent,
  Ship,
} from 'lucide-react-native';

const TRIP_TYPES = [
  { id: 'adventure', name: 'Adventure', icon: Mountain, color: '#10B981' },
  { id: 'beach', name: 'Beach', icon: Palmtree, color: '#0EA5E9' },
  { id: 'city', name: 'City Break', icon: Building2, color: '#8B5CF6' },
  { id: 'camping', name: 'Camping', icon: Tent, color: '#F59E0B' },
  { id: 'cruise', name: 'Cruise', icon: Ship, color: '#3B82F6' },
  { id: 'flight', name: 'Multi-city', icon: Plane, color: '#EC4899' },
];

const BUDGET_OPTIONS = [
  { id: 'budget', label: 'Budget', range: '$0 - $1,000' },
  { id: 'moderate', label: 'Moderate', range: '$1,000 - $3,000' },
  { id: 'luxury', label: 'Luxury', range: '$3,000 - $5,000' },
  { id: 'premium', label: 'Premium', range: '$5,000+' },
];

export default function CreateTripScreen() {
  const router = useRouter();
  const [tripName, setTripName] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [travelers, setTravelers] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleCreateTrip = () => {
    if (!isFormValid) {
      console.log('Form is not valid - please fill in trip name and destination');
      return;
    }
    console.log('Creating trip:', {
      tripName,
      destination,
      selectedType,
      selectedBudget,
      travelers,
      startDate,
      endDate,
    });
    router.push('/(tabs)/(trips)/planner');
  };

  const isFormValid = tripName.trim() && destination.trim();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Trip Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Summer Adventure 2024"
              placeholderTextColor="#9CA3AF"
              value={tripName}
              onChangeText={setTripName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Destination</Text>
            <View style={styles.inputWithIcon}>
              <MapPin size={18} color="#6B7280" />
              <TextInput
                style={styles.textInputWithIcon}
                placeholder="Where are you going?"
                placeholderTextColor="#9CA3AF"
                value={destination}
                onChangeText={setDestination}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Type</Text>
          <View style={styles.typesGrid}>
            {TRIP_TYPES.map((type) => {
              const IconComponent = type.icon;
              const isSelected = selectedType === type.id;
              return (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeCard,
                    isSelected && { borderColor: type.color, backgroundColor: `${type.color}10` },
                  ]}
                  onPress={() => setSelectedType(type.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.typeIconContainer, { backgroundColor: `${type.color}20` }]}>
                    <IconComponent size={22} color={type.color} />
                  </View>
                  <Text style={[styles.typeName, isSelected && { color: type.color }]}>
                    {type.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dates</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>Start Date</Text>
              <TouchableOpacity style={styles.dateButton}>
                <Calendar size={16} color="#6B7280" />
                <Text style={styles.dateButtonText}>
                  {startDate || 'Select date'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>End Date</Text>
              <TouchableOpacity style={styles.dateButton}>
                <Calendar size={16} color="#6B7280" />
                <Text style={styles.dateButtonText}>
                  {endDate || 'Select date'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travelers</Text>
          <View style={styles.travelersRow}>
            <View style={styles.travelersInfo}>
              <Users size={20} color="#6B7280" />
              <Text style={styles.travelersLabel}>Number of travelers</Text>
            </View>
            <View style={styles.travelersCounter}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setTravelers(Math.max(1, travelers - 1))}
              >
                <Text style={styles.counterButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.travelersCount}>{travelers}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => setTravelers(travelers + 1)}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget</Text>
          <View style={styles.budgetGrid}>
            {BUDGET_OPTIONS.map((option) => {
              const isSelected = selectedBudget === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[styles.budgetCard, isSelected && styles.budgetCardSelected]}
                  onPress={() => setSelectedBudget(option.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.budgetLabel, isSelected && styles.budgetLabelSelected]}>
                    {option.label}
                  </Text>
                  <Text style={[styles.budgetRange, isSelected && styles.budgetRangeSelected]}>
                    {option.range}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!isFormValid && (
          <Text style={styles.validationHint}>Please fill in trip name and destination to continue</Text>
        )}
        <TouchableOpacity
          style={[styles.createButton, !isFormValid && styles.createButtonDisabled]}
          onPress={handleCreateTrip}
          activeOpacity={isFormValid ? 0.8 : 1}
        >
          <Text style={[styles.createButtonText, !isFormValid && styles.createButtonTextDisabled]}>
            Create Trip
          </Text>
          <ChevronRight size={20} color={isFormValid ? "#FFFFFF" : "#94A3B8"} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#4B5563',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  textInputWithIcon: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  typesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeCard: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  typeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeName: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#4B5563',
    textAlign: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#4B5563',
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  dateButtonText: {
    fontSize: 14,
    color: '#6B7280',
  },
  travelersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  travelersInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  travelersLabel: {
    fontSize: 15,
    color: '#4B5563',
  },
  travelersCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonText: {
    fontSize: 20,
    fontWeight: '500' as const,
    color: '#4B5563',
  },
  travelersCount: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    minWidth: 24,
    textAlign: 'center',
  },
  budgetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  budgetCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  budgetCardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  budgetLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  budgetLabelSelected: {
    color: '#3B82F6',
  },
  budgetRange: {
    fontSize: 13,
    color: '#6B7280',
  },
  budgetRangeSelected: {
    color: '#3B82F6',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
  },
  createButtonDisabled: {
    backgroundColor: '#E2E8F0',
  },
  createButtonTextDisabled: {
    color: '#94A3B8',
  },
  validationHint: {
    fontSize: 13,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 12,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
