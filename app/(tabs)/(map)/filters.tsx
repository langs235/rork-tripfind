import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X, Compass, Umbrella, Building2, Trees, MapPin, Sparkles } from 'lucide-react-native';


const { width } = Dimensions.get('window');

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const CATEGORIES: Category[] = [
  { id: 'adventure', name: 'Adventure', icon: <Compass size={24} color="#6B4EFF" /> },
  { id: 'beach', name: 'Beach', icon: <Umbrella size={24} color="#666" /> },
  { id: 'culture', name: 'Culture', icon: <Building2 size={24} color="#666" /> },
  { id: 'nature', name: 'Nature', icon: <Trees size={24} color="#666" /> },
  { id: 'urban', name: 'Urban', icon: <MapPin size={24} color="#666" /> },
  { id: 'relaxing', name: 'Relaxing', icon: <Sparkles size={24} color="#666" /> },
];

const VIBE_OPTIONS = [
  'Solo Travel', 'Couple', 'Family', 'Friends', 'Foodie', 
  'Photography', 'Wellness', 'Nightlife', 'Spiritual'
];

export default function MapFiltersScreen() {
  const router = useRouter();
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['adventure']);
  const [selectedVibes, setSelectedVibes] = useState<string[]>(['Solo Travel', 'Foodie']);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([42, 200]);
  const [currentBudget, setCurrentBudget] = useState(120);

  const toggleCategory = useCallback((categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  }, []);

  const toggleVibe = useCallback((vibe: string) => {
    setSelectedVibes(prev =>
      prev.includes(vibe)
        ? prev.filter(v => v !== vibe)
        : [...prev, vibe]
    );
  }, []);

  const clearAllFilters = useCallback(() => {
    setSelectedCategories([]);
    setSelectedVibes([]);
    setBudgetRange([0, 500]);
    setCurrentBudget(250);
  }, []);

  const applyFilters = useCallback(() => {
    router.back();
  }, [router]);

  const matchingTrips = 142;

  return (
    <View style={styles.container}>
      <View style={styles.modal}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Filters</Text>
            <Text style={styles.headerSubtitle}>Customize your travel discovery experience</Text>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <X size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Compass size={16} color="#6B4EFF" />
              <Text style={styles.sectionTitle}>Destination Categories</Text>
            </View>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryCard,
                    selectedCategories.includes(category.id) && styles.categoryCardSelected,
                  ]}
                  onPress={() => toggleCategory(category.id)}
                >
                  <View style={[
                    styles.categoryIcon,
                    selectedCategories.includes(category.id) && styles.categoryIconSelected,
                  ]}>
                    {React.cloneElement(category.icon as React.ReactElement<{ color: string }>, {
                      color: selectedCategories.includes(category.id) ? '#fff' : '#666',
                    })}
                  </View>
                  <Text style={[
                    styles.categoryName,
                    selectedCategories.includes(category.id) && styles.categoryNameSelected,
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Sparkles size={16} color="#6B4EFF" />
              <Text style={styles.sectionTitle}>Your Vibe Preferences</Text>
            </View>
            <View style={styles.vibesContainer}>
              {VIBE_OPTIONS.map(vibe => (
                <TouchableOpacity
                  key={vibe}
                  style={[
                    styles.vibePill,
                    selectedVibes.includes(vibe) && styles.vibePillSelected,
                  ]}
                  onPress={() => toggleVibe(vibe)}
                >
                  <Text style={[
                    styles.vibePillText,
                    selectedVibes.includes(vibe) && styles.vibePillTextSelected,
                  ]}>
                    {vibe}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.budgetIcon}>💰</Text>
              <Text style={styles.sectionTitle}>Budget Range</Text>
            </View>
            <Text style={styles.budgetDescription}>Daily budget per person</Text>
            <View style={styles.budgetSliderContainer}>
              <View style={styles.sliderTrack}>
                <View style={[styles.sliderFill, { width: `${(currentBudget / 500) * 100}%` }]} />
                <View 
                  style={[styles.sliderThumb, { left: `${(currentBudget / 500) * 100}%` }]}
                />
              </View>
              <View style={styles.sliderTicks}>
                {[0, 125, 250, 375, 500].map((tick) => (
                  <TouchableOpacity 
                    key={tick} 
                    onPress={() => setCurrentBudget(tick)}
                    style={styles.tickButton}
                  >
                    <Text style={styles.tickText}>${tick}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.budgetLabels}>
                <Text style={styles.budgetValue}>${budgetRange[0]} - ${Math.round(currentBudget)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.clearSection}>
            <TouchableOpacity onPress={clearAllFilters} style={styles.clearButton}>
              <Text style={styles.clearIcon}>🔄</Text>
              <Text style={styles.clearText}>Clear all filters</Text>
            </TouchableOpacity>
            <Text style={styles.matchingText}>{matchingTrips} trips match your filters</Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyButton} onPress={applyFilters}>
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  header: {
    backgroundColor: '#6B4EFF',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryCard: {
    width: '31%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryCardSelected: {
    backgroundColor: '#F0EBFF',
    borderColor: '#6B4EFF',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryIconSelected: {
    backgroundColor: '#6B4EFF',
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: '#666',
    textAlign: 'center',
  },
  categoryNameSelected: {
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  vibesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vibePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  vibePillSelected: {
    backgroundColor: '#6B4EFF',
    borderColor: '#6B4EFF',
  },
  vibePillText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#666',
  },
  vibePillTextSelected: {
    color: '#fff',
  },
  budgetIcon: {
    fontSize: 16,
  },
  budgetDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  budgetSliderContainer: {
    marginTop: 8,
  },
  sliderTrack: {
    height: 6,
    backgroundColor: '#E5E5E5',
    borderRadius: 3,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#6B4EFF',
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    top: -7,
    marginLeft: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6B4EFF',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  sliderTicks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  tickButton: {
    padding: 4,
  },
  tickText: {
    fontSize: 10,
    color: '#999',
  },
  budgetLabels: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  budgetValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  clearSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearIcon: {
    fontSize: 14,
  },
  clearText: {
    fontSize: 12,
    color: '#666',
  },
  matchingText: {
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#666',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
