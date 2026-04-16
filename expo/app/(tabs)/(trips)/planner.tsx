import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Animated,
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  Plus,
  Users,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Edit3,
  Trash2,
  X,
  Sparkles,
  MessageCircle,
  UserPlus,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Zap,
  Save,
  Share2,
  Plane,
  Hotel,
  UtensilsCrossed,
  MoreHorizontal,
  ImageIcon,
  BookOpen,
} from "lucide-react-native";
import ShareTripModal from '@/components/ShareTripModal';
import type { ShareTripData } from '@/components/ShareTripModal';
import { useAuth } from '@/contexts/AuthContext';

const _width = Dimensions.get("window").width;

interface Activity {
  id: string;
  title: string;
  time: string;
  duration: string;
  location: string;
  cost: number;
  notes: string;
  category: "transport" | "accommodation" | "food" | "activity" | "other";
}

interface Day {
  id: string;
  dayNumber: number;
  date: string;
  activities: Activity[];
}

interface Collaborator {
  id: string;
  name: string;
  avatar: string;
  role: "organizer" | "editor" | "viewer";
  status: "active" | "pending";
}

const CATEGORY_COLORS: Record<string, string> = {
  transport: "#3B82F6",
  accommodation: "#8B5CF6",
  food: "#F59E0B",
  activity: "#10B981",
  other: "#6B7280",
};

const getCategoryIcon = (category: string, size: number, color: string) => {
  switch (category) {
    case 'transport': return <Plane size={size} color={color} />;
    case 'accommodation': return <Hotel size={size} color={color} />;
    case 'food': return <UtensilsCrossed size={size} color={color} />;
    case 'activity': return <MapPin size={size} color={color} />;
    default: return <MoreHorizontal size={size} color={color} />;
  }
};

const CATEGORY_LABELS: Record<string, string> = {
  transport: "Transport",
  accommodation: "Accommodation",
  food: "Food & Dining",
  activity: "Activity",
  other: "Other",
};

const INITIAL_DAYS: Day[] = [
  {
    id: "day1",
    dayNumber: 1,
    date: "Mar 15",
    activities: [
      { id: "a1", title: "Flight to Tokyo", time: "09:00", duration: "12h", location: "Narita Airport", cost: 850, notes: "Window seat booked", category: "transport" },
      { id: "a2", title: "Hotel Check-in", time: "15:00", duration: "30m", location: "Shibuya Grand Hotel", cost: 0, notes: "Early check-in confirmed", category: "accommodation" },
      { id: "a3", title: "Welcome Dinner", time: "19:00", duration: "2h", location: "Ginza Sushi Bar", cost: 75, notes: "Reservation for 3", category: "food" },
    ],
  },
  {
    id: "day2",
    dayNumber: 2,
    date: "Mar 16",
    activities: [
      { id: "a4", title: "Senso-ji Temple", time: "08:00", duration: "2h", location: "Asakusa", cost: 0, notes: "Arrive early to avoid crowds", category: "activity" },
      { id: "a5", title: "Tsukiji Market Tour", time: "11:00", duration: "3h", location: "Tsukiji", cost: 45, notes: "Includes sushi making class", category: "activity" },
      { id: "a6", title: "Lunch at Ramen Shop", time: "14:30", duration: "1h", location: "Shibuya", cost: 15, notes: "", category: "food" },
    ],
  },
  {
    id: "day3",
    dayNumber: 3,
    date: "Mar 17",
    activities: [
      { id: "a7", title: "Mt. Fuji Day Trip", time: "06:00", duration: "10h", location: "Mt. Fuji", cost: 120, notes: "Bus pickup at hotel", category: "activity" },
      { id: "a8", title: "Dinner in Shinjuku", time: "19:00", duration: "2h", location: "Shinjuku", cost: 55, notes: "", category: "food" },
    ],
  },
];

const INITIAL_COLLABORATORS: Collaborator[] = [
  { id: "c1", name: "Sarah Chen", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", role: "organizer", status: "active" },
  { id: "c2", name: "Mike Rodriguez", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100", role: "editor", status: "active" },
  { id: "c3", name: "Emma Wilson", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", role: "viewer", status: "pending" },
];

const BUDGET_LIMIT = 2400;

export default function TripPlannerScreen() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [days, setDays] = useState<Day[]>(INITIAL_DAYS);
  const [selectedDayId, setSelectedDayId] = useState<string>("day1");
  const [collaborators] = useState<Collaborator[]>(INITIAL_COLLABORATORS);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationComplete, setOptimizationComplete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const getShareTripData = useCallback((): ShareTripData => ({
    id: 'tokyo-adventure',
    title: 'Tokyo Adventure',
    destination: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    duration: `${days.length} days`,
    budget: `${days.reduce((s, d) => s + d.activities.reduce((ds, a) => ds + a.cost, 0), 0).toLocaleString()}`,
    highlights: days.slice(0, 3).map(d => `Day ${d.dayNumber}: ${d.activities[0]?.title ?? 'Free day'}`),
    vibes: ['Urban', 'Culture', 'Foodie'],
  }), [days]);

  const [activityForm, setActivityForm] = useState({
    title: "",
    time: "",
    duration: "",
    location: "",
    cost: "",
    notes: "",
    category: "activity" as Activity["category"],
  });

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const optimizeProgressAnim = useRef(new Animated.Value(0)).current;

  const selectedDay = days.find((d) => d.id === selectedDayId);

  const totalBudget = days.reduce((sum, day) => {
    return sum + day.activities.reduce((daySum, act) => daySum + act.cost, 0);
  }, 0);

  const budgetPercentage = (totalBudget / BUDGET_LIMIT) * 100;
  const isOverBudget = totalBudget > BUDGET_LIMIT;

  const getCategoryBreakdown = useCallback(() => {
    const breakdown: Record<string, number> = {
      transport: 0,
      accommodation: 0,
      food: 0,
      activity: 0,
      other: 0,
    };
    days.forEach((day) => {
      day.activities.forEach((act) => {
        breakdown[act.category] += act.cost;
      });
    });
    return breakdown;
  }, [days]);

  const handleAddDay = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newDayNumber = days.length + 1;
    const newDay: Day = {
      id: `day${Date.now()}`,
      dayNumber: newDayNumber,
      date: `Mar ${14 + newDayNumber}`,
      activities: [],
    };
    setDays((prev) => [...prev, newDay]);
    setSelectedDayId(newDay.id);
    console.log("Added new day:", newDay.id);
  }, [days.length]);

  const handleAddActivity = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingActivity(null);
    setActivityForm({
      title: "",
      time: "",
      duration: "",
      location: "",
      cost: "",
      notes: "",
      category: "activity",
    });
    setShowActivityModal(true);
  }, []);

  const handleEditActivity = useCallback((activity: Activity) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingActivity(activity);
    setActivityForm({
      title: activity.title,
      time: activity.time,
      duration: activity.duration,
      location: activity.location,
      cost: activity.cost.toString(),
      notes: activity.notes,
      category: activity.category,
    });
    setShowActivityModal(true);
  }, []);

  const handleSaveActivity = useCallback(() => {
    if (!activityForm.title.trim()) {
      Alert.alert("Error", "Please enter an activity title");
      return;
    }

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const activityData: Activity = {
      id: editingActivity?.id || `act${Date.now()}`,
      title: activityForm.title,
      time: activityForm.time || "09:00",
      duration: activityForm.duration || "1h",
      location: activityForm.location || "TBD",
      cost: parseFloat(activityForm.cost) || 0,
      notes: activityForm.notes,
      category: activityForm.category,
    };

    setDays((prev) =>
      prev.map((day) => {
        if (day.id !== selectedDayId) return day;
        if (editingActivity) {
          return {
            ...day,
            activities: day.activities.map((a) =>
              a.id === editingActivity.id ? activityData : a
            ),
          };
        }
        return {
          ...day,
          activities: [...day.activities, activityData],
        };
      })
    );

    setShowActivityModal(false);
    console.log("Saved activity:", activityData.title);
  }, [activityForm, editingActivity, selectedDayId]);

  const handleDeleteActivity = useCallback((activityId: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Delete Activity",
      "Are you sure you want to remove this activity?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setDays((prev) =>
              prev.map((day) => ({
                ...day,
                activities: day.activities.filter((a) => a.id !== activityId),
              }))
            );
            console.log("Deleted activity:", activityId);
          },
        },
      ]
    );
  }, []);

  const handleMoveActivity = useCallback((activityId: string, direction: "up" | "down") => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDays((prev) =>
      prev.map((day) => {
        if (day.id !== selectedDayId) return day;
        const activities = [...day.activities];
        const index = activities.findIndex((a) => a.id === activityId);
        if (index === -1) return day;
        const newIndex = direction === "up" ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= activities.length) return day;
        [activities[index], activities[newIndex]] = [activities[newIndex], activities[index]];
        return { ...day, activities };
      })
    );
  }, [selectedDayId]);

  const handleAIOptimize = useCallback(async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsOptimizing(true);
    setOptimizationComplete(false);
    optimizeProgressAnim.setValue(0);

    Animated.timing(optimizeProgressAnim, {
      toValue: 100,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    await new Promise((resolve) => setTimeout(resolve, 3000));

    setDays((prev) =>
      prev.map((day) => ({
        ...day,
        activities: [...day.activities].sort((a, b) => {
          const timeA = parseInt(a.time.replace(":", ""));
          const timeB = parseInt(b.time.replace(":", ""));
          return timeA - timeB;
        }),
      }))
    );

    setIsOptimizing(false);
    setOptimizationComplete(true);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    console.log("AI optimization complete");

    setTimeout(() => setOptimizationComplete(false), 3000);
  }, [optimizeProgressAnim]);

  const handleSaveTrip = useCallback(async () => {
    if (!isLoggedIn) {
      router.push('/(auth)/register');
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSaving(false);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Success", "Trip saved successfully!");
    console.log("Trip saved");
  }, [isLoggedIn, router]);

  const handleInvite = useCallback(() => {
    if (!inviteEmail.trim()) {
      Alert.alert("Error", "Please enter an email address");
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Invitation Sent", `Invitation sent to ${inviteEmail}`);
    setInviteEmail("");
    setShowInviteModal(false);
    console.log("Invited:", inviteEmail);
  }, [inviteEmail]);

  useEffect(() => {
    if (isOverBudget) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isOverBudget, pulseAnim]);

  const categoryBreakdown = getCategoryBreakdown();

  const renderDayTab = (day: Day) => {
    const dayTotal = day.activities.reduce((sum, a) => sum + a.cost, 0);
    const isSelected = day.id === selectedDayId;
    return (
      <TouchableOpacity
        key={day.id}
        style={[styles.dayTab, isSelected && styles.dayTabSelected]}
        onPress={() => {
          void Haptics.selectionAsync();
          setSelectedDayId(day.id);
        }}
        testID={`day-tab-${day.dayNumber}`}
      >
        <Text style={[styles.dayTabNumber, isSelected && styles.dayTabNumberSelected]}>
          Day {day.dayNumber}
        </Text>
        <Text style={[styles.dayTabDate, isSelected && styles.dayTabDateSelected]}>
          {day.date}
        </Text>
        <Text style={[styles.dayTabCost, isSelected && styles.dayTabCostSelected]}>
          ${dayTotal}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderActivityItem = (activity: Activity, index: number, total: number) => (
    <View key={activity.id} style={styles.activityItem} testID={`activity-${activity.id}`}>
      <View style={styles.activityIconCol}>
        <View style={[styles.activityCategoryIcon, { backgroundColor: `${CATEGORY_COLORS[activity.category]}15` }]}>
          {getCategoryIcon(activity.category, 16, CATEGORY_COLORS[activity.category])}
        </View>
        {index < total - 1 && <View style={styles.timelineLine} />}
      </View>
      <View style={styles.activityContent}>
        <View style={styles.activityTopRow}>
          <View style={styles.activityTitleBlock}>
            <Text style={styles.activityTitle}>{activity.title}</Text>
            <Text style={styles.activityCategoryLabel}>{CATEGORY_LABELS[activity.category]}</Text>
          </View>
          <Text style={styles.activityCost}>
            {activity.cost > 0 ? `${activity.cost}` : "Free"}
          </Text>
        </View>
        <View style={styles.activityMeta}>
          <View style={styles.metaItem}>
            <MapPin size={11} color="#9CA3AF" />
            <Text style={styles.metaText}>{activity.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={11} color="#9CA3AF" />
            <Text style={styles.metaText}>{activity.time} • {activity.duration}</Text>
          </View>
        </View>
        <View style={styles.activityActions}>
          <View style={styles.activityButtons}>
            <TouchableOpacity
              style={styles.moveBtn}
              onPress={() => handleMoveActivity(activity.id, "up")}
              disabled={index === 0}
            >
              <ChevronUp size={16} color={index === 0 ? "#D1D5DB" : "#6B7280"} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.moveBtn}
              onPress={() => handleMoveActivity(activity.id, "down")}
              disabled={index === total - 1}
            >
              <ChevronDown size={16} color={index === total - 1 ? "#D1D5DB" : "#6B7280"} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.editBtn} onPress={() => handleEditActivity(activity)}>
              <Edit3 size={14} color="#3B82F6" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteActivity(activity.id)}>
              <Trash2 size={14} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Tokyo Adventure</Text>
            <Text style={styles.headerSubtitle}>Mar 15-22, 2024 • {days.length} days</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.shareHeaderBtn}
              onPress={() => setShowShareModal(true)}
            >
              <Share2 size={16} color="#3B82F6" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSaveTrip}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Save size={16} color="#fff" />
                  <Text style={styles.saveBtnText}>Save</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.collaboratorsRow}>
          <View style={styles.avatarStack}>
            {collaborators.slice(0, 3).map((c, i) => (
              <Image
                key={c.id}
                source={{ uri: c.avatar }}
                style={[styles.collaboratorAvatar, { marginLeft: i > 0 ? -8 : 0 }]}
              />
            ))}
            {collaborators.length > 3 && (
              <View style={[styles.avatarMore, { marginLeft: -8 }]}>
                <Text style={styles.avatarMoreText}>+{collaborators.length - 3}</Text>
              </View>
            )}
          </View>
          <TouchableOpacity style={styles.inviteBtn} onPress={() => setShowInviteModal(true)}>
            <UserPlus size={14} color="#3B82F6" />
            <Text style={styles.inviteBtnText}>Invite</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => router.push("/(tabs)/social/messaging")}
          >
            <MessageCircle size={14} color="#6B7280" />
            <Text style={styles.chatBtnText}>Group Chat</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.daysSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Days Timeline</Text>
            <TouchableOpacity style={styles.addDayBtn} onPress={handleAddDay}>
              <Plus size={14} color="#3B82F6" />
              <Text style={styles.addDayText}>Add Day</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll}>
            {days.map(renderDayTab)}
          </ScrollView>
        </View>

        <View style={styles.activitiesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Day {selectedDay?.dayNumber} Activities
            </Text>
            <TouchableOpacity style={styles.addActivityBtn} onPress={handleAddActivity}>
              <Plus size={14} color="#fff" />
              <Text style={styles.addActivityText}>Add Activity</Text>
            </TouchableOpacity>
          </View>

          {/* Category filter chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {[
              { id: 'all', label: 'All' },
              { id: 'transport', label: 'Flights' },
              { id: 'accommodation', label: 'Stays' },
              { id: 'activity', label: 'Activities' },
              { id: 'food', label: 'Food' },
            ].map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterChip, categoryFilter === f.id && styles.filterChipActive]}
                onPress={() => setCategoryFilter(f.id)}
              >
                <Text style={[styles.filterChipText, categoryFilter === f.id && styles.filterChipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {(() => {
            const filtered = categoryFilter === 'all'
              ? (selectedDay?.activities ?? [])
              : (selectedDay?.activities ?? []).filter((a) => a.category === categoryFilter);
            return filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Calendar size={40} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>No activities yet</Text>
                <Text style={styles.emptySubtitle}>
                  {categoryFilter === 'all'
                    ? 'Add your first activity to start planning this day'
                    : `No ${categoryFilter} items for this day`}
                </Text>
              </View>
            ) : (
              <View style={styles.activitiesList}>
                {filtered.map((activity, index) =>
                  renderActivityItem(activity, index, filtered.length)
                )}
              </View>
            );
          })()}
        </View>

        <Animated.View
          style={[
            styles.budgetSection,
            isOverBudget && styles.budgetSectionWarning,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <View style={styles.budgetHeader}>
            <View style={styles.budgetTitleRow}>
              {isOverBudget ? (
                <AlertTriangle size={20} color="#EF4444" />
              ) : (
                <DollarSign size={20} color="#10B981" />
              )}
              <Text style={[styles.budgetTitle, isOverBudget && styles.budgetTitleWarning]}>
                Budget Overview
              </Text>
            </View>
            {isOverBudget && (
              <View style={styles.warningBadge}>
                <Text style={styles.warningBadgeText}>Over Budget!</Text>
              </View>
            )}
          </View>

          <View style={styles.budgetSummary}>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Total Spent</Text>
              <Text style={[styles.budgetValue, isOverBudget && styles.budgetValueWarning]}>
                ${totalBudget.toLocaleString()}
              </Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Budget Limit</Text>
              <Text style={styles.budgetValue}>${BUDGET_LIMIT.toLocaleString()}</Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Remaining</Text>
              <Text style={[styles.budgetValue, isOverBudget ? styles.budgetValueWarning : styles.budgetValueGood]}>
                ${(BUDGET_LIMIT - totalBudget).toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(budgetPercentage, 100)}%` },
                  isOverBudget && styles.progressBarFillWarning,
                ]}
              />
            </View>
            <Text style={styles.progressText}>{budgetPercentage.toFixed(0)}% used</Text>
          </View>

          <View style={styles.categoryBreakdown}>
            <Text style={styles.breakdownTitle}>By Category</Text>
            {Object.entries(categoryBreakdown).map(([cat, amount]) => (
              amount > 0 && (
                <View key={cat} style={styles.breakdownItem}>
                  <View style={[styles.breakdownDot, { backgroundColor: CATEGORY_COLORS[cat] }]} />
                  <Text style={styles.breakdownLabel}>{CATEGORY_LABELS[cat]}</Text>
                  <Text style={styles.breakdownAmount}>${amount}</Text>
                </View>
              )
            ))}
          </View>
        </Animated.View>

        <View style={styles.optimizeSection}>
          <View style={styles.optimizeIcon}>
            <Sparkles size={24} color="#8B5CF6" />
          </View>
          <Text style={styles.optimizeTitle}>AI Optimize Itinerary</Text>
          <Text style={styles.optimizeSubtitle}>
            Let AI reorganize your activities for optimal timing and reduced travel time
          </Text>

          {isOptimizing ? (
            <View style={styles.optimizingState}>
              <ActivityIndicator size="small" color="#8B5CF6" />
              <Text style={styles.optimizingText}>Optimizing your itinerary...</Text>
              <View style={styles.optimizeProgressContainer}>
                <Animated.View
                  style={[
                    styles.optimizeProgressBar,
                    {
                      width: optimizeProgressAnim.interpolate({
                        inputRange: [0, 100],
                        outputRange: ["0%", "100%"],
                      }),
                    },
                  ]}
                />
              </View>
            </View>
          ) : optimizationComplete ? (
            <View style={styles.optimizeComplete}>
              <CheckCircle size={20} color="#10B981" />
              <Text style={styles.optimizeCompleteText}>Itinerary optimized successfully!</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.optimizeBtn} onPress={handleAIOptimize}>
              <Zap size={18} color="#fff" />
              <Text style={styles.optimizeBtnText}>Start Optimization</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.bookingQuickAction}>
          <TouchableOpacity
            style={styles.bookingQuickBtn}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: '1', destination: 'Tokyo, Japan', budget: `${totalBudget.toLocaleString()}`, duration: String(days.length) } })}
            activeOpacity={0.8}
          >
            <Sparkles size={18} color="#fff" />
            <Text style={styles.bookingQuickBtnText}>Book My Trip</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: '1' } })}
          >
            <DollarSign size={18} color="#10B981" />
            <Text style={styles.quickLinkText}>Reservations & Booking</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push({ pathname: "/(tabs)/(trips)/trip-album", params: { tripId: '1' } })}
          >
            <ImageIcon size={18} color="#0E8FD2" />
            <Text style={styles.quickLinkText}>Shared Album</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push({ pathname: "/(tabs)/(trips)/trip-story", params: { tripId: '1' } })}
          >
            <BookOpen size={18} color="#7C3AED" />
            <Text style={styles.quickLinkText}>Trip Recap</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push("/(tabs)/(trips)/budget-dashboard")}
          >
            <TrendingUp size={18} color="#3B82F6" />
            <Text style={styles.quickLinkText}>Full Budget Dashboard</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push("/(tabs)/(trips)/invite-collaboration")}
          >
            <Users size={18} color="#8B5CF6" />
            <Text style={styles.quickLinkText}>Manage Collaborators</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Modal visible={showActivityModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingActivity ? "Edit Activity" : "Add Activity"}
              </Text>
              <TouchableOpacity onPress={() => setShowActivityModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Activity Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={activityForm.title}
                  onChangeText={(text) => setActivityForm((prev) => ({ ...prev, title: text }))}
                  placeholder="e.g., Visit Senso-ji Temple"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Time</Text>
                  <TextInput
                    style={styles.formInput}
                    value={activityForm.time}
                    onChangeText={(text) => setActivityForm((prev) => ({ ...prev, time: text }))}
                    placeholder="09:00"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Duration</Text>
                  <TextInput
                    style={styles.formInput}
                    value={activityForm.duration}
                    onChangeText={(text) => setActivityForm((prev) => ({ ...prev, duration: text }))}
                    placeholder="2h"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Location</Text>
                <TextInput
                  style={styles.formInput}
                  value={activityForm.location}
                  onChangeText={(text) => setActivityForm((prev) => ({ ...prev, location: text }))}
                  placeholder="Enter location"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Estimated Cost ($)</Text>
                <TextInput
                  style={styles.formInput}
                  value={activityForm.cost}
                  onChangeText={(text) => setActivityForm((prev) => ({ ...prev, cost: text }))}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Category</Text>
                <View style={styles.categoryGrid}>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <TouchableOpacity
                      key={key}
                      style={[
                        styles.categoryOption,
                        activityForm.category === key && styles.categoryOptionSelected,
                        { borderColor: CATEGORY_COLORS[key] },
                      ]}
                      onPress={() => setActivityForm((prev) => ({ ...prev, category: key as Activity["category"] }))}
                    >
                      <View style={[styles.categoryDot, { backgroundColor: CATEGORY_COLORS[key] }]} />
                      <Text style={[
                        styles.categoryOptionText,
                        activityForm.category === key && { color: CATEGORY_COLORS[key] },
                      ]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Notes</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextarea]}
                  value={activityForm.notes}
                  onChangeText={(text) => setActivityForm((prev) => ({ ...prev, notes: text }))}
                  placeholder="Add any notes or reminders..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowActivityModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={handleSaveActivity}>
                <Text style={styles.submitBtnText}>
                  {editingActivity ? "Save Changes" : "Add Activity"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showInviteModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.inviteModalContent]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Invite Collaborators</Text>
              <TouchableOpacity onPress={() => setShowInviteModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.inviteBody}>
              <Text style={styles.inviteLabel}>Email Address</Text>
              <TextInput
                style={styles.formInput}
                value={inviteEmail}
                onChangeText={setInviteEmail}
                placeholder="friend@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <View style={styles.currentCollaborators}>
                <Text style={styles.collaboratorsTitle}>Current Members</Text>
                {collaborators.map((c) => (
                  <View key={c.id} style={styles.collaboratorItem}>
                    <Image source={{ uri: c.avatar }} style={styles.collaboratorItemAvatar} />
                    <View style={styles.collaboratorItemInfo}>
                      <Text style={styles.collaboratorItemName}>{c.name}</Text>
                      <Text style={styles.collaboratorItemRole}>{c.role}</Text>
                    </View>
                    <View style={[styles.statusBadge, c.status === "active" ? styles.statusActive : styles.statusPending]}>
                      <Text style={[styles.statusText, c.status === "active" ? styles.statusTextActive : styles.statusTextPending]}>
                        {c.status}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowInviteModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={handleInvite}>
                <UserPlus size={16} color="#fff" />
                <Text style={styles.submitBtnText}>Send Invite</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ShareTripModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        trip={getShareTripData()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F6FD",
  },
  header: {
    backgroundColor: "#FDFCFF",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EAE6F2",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800" as const,
    color: "#1C1B23",
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center" as const,
  },
  shareHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#10B981",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    justifyContent: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  collaboratorsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    gap: 12,
  },
  avatarStack: {
    flexDirection: "row",
  },
  collaboratorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarMore: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarMoreText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#6B7280",
  },
  inviteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  inviteBtnText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  chatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  chatBtnText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  content: {
    flex: 1,
  },
  daysSection: {
    backgroundColor: "#FDFCFF",
    paddingVertical: 16,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  addDayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addDayText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  daysScroll: {
    paddingLeft: 20,
  },
  dayTab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    minWidth: 90,
    alignItems: "center",
  },
  dayTabSelected: {
    backgroundColor: "#3B82F6",
  },
  dayTabNumber: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#374151",
  },
  dayTabNumberSelected: {
    color: "#fff",
  },
  dayTabDate: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  dayTabDateSelected: {
    color: "#BFDBFE",
  },
  dayTabCost: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
    fontWeight: "500" as const,
  },
  dayTabCostSelected: {
    color: "#BFDBFE",
  },
  activitiesSection: {
    backgroundColor: "#FDFCFF",
    paddingVertical: 16,
    marginBottom: 12,
  },
  addActivityBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addActivityText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500" as const,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#374151",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
    textAlign: "center",
  },
  filterScroll: { paddingHorizontal: 16, paddingBottom: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
    backgroundColor: '#F3F4F6', marginRight: 8, borderWidth: 1, borderColor: 'transparent',
  },
  filterChipActive: { backgroundColor: '#EDE9FE', borderColor: '#6B4EFF' },
  filterChipText: { fontSize: 13, color: '#6B7280', fontWeight: '500' as const },
  filterChipTextActive: { color: '#6B4EFF', fontWeight: '600' as const },
  activitiesList: {
    paddingHorizontal: 20,
  },
  activityItem: {
    flexDirection: "row",
    marginBottom: 12,
  },
  activityIconCol: {
    alignItems: "center",
    width: 36,
    paddingTop: 2,
  },
  activityCategoryIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E5E7EB",
    marginTop: 4,
  },
  activityContent: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 14,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: "#F0F0F3",
  },
  activityTopRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "flex-start" as const,
    marginBottom: 6,
  },
  activityTitleBlock: {
    flex: 1,
    marginRight: 8,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: "#1F2937",
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  activityCategoryLabel: {
    fontSize: 10,
    fontWeight: "600" as const,
    color: "#9CA3AF",
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  activityMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 0,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  activityActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F3",
  },
  activityCost: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: "#10B981",
  },
  activityButtons: {
    flexDirection: "row",
    gap: 8,
  },
  moveBtn: {
    padding: 6,
    backgroundColor: "#fff",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  editBtn: {
    padding: 6,
    backgroundColor: "#EFF6FF",
    borderRadius: 6,
  },
  deleteBtn: {
    padding: 6,
    backgroundColor: "#FEF2F2",
    borderRadius: 6,
  },
  budgetSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  budgetSectionWarning: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  budgetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  budgetTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  budgetTitleWarning: {
    color: "#EF4444",
  },
  warningBadge: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  warningBadgeText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#fff",
  },
  budgetSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  budgetItem: {
    alignItems: "center",
  },
  budgetLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  budgetValue: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  budgetValueWarning: {
    color: "#EF4444",
  },
  budgetValueGood: {
    color: "#10B981",
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10B981",
    borderRadius: 4,
  },
  progressBarFillWarning: {
    backgroundColor: "#EF4444",
  },
  progressText: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
    textAlign: "right",
  },
  categoryBreakdown: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 16,
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
    marginBottom: 10,
  },
  breakdownItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  breakdownDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  breakdownLabel: {
    flex: 1,
    fontSize: 13,
    color: "#6B7280",
  },
  breakdownAmount: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  optimizeSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  optimizeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F5F3FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  optimizeTitle: {
    fontSize: 17,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 6,
  },
  optimizeSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 18,
  },
  optimizeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#8B5CF6",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  optimizeBtnText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
  },
  optimizingState: {
    alignItems: "center",
    width: "100%",
  },
  optimizingText: {
    fontSize: 13,
    color: "#8B5CF6",
    marginTop: 8,
    marginBottom: 12,
  },
  optimizeProgressContainer: {
    width: "100%",
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
  },
  optimizeProgressBar: {
    height: "100%",
    backgroundColor: "#8B5CF6",
    borderRadius: 3,
  },
  optimizeComplete: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  optimizeCompleteText: {
    fontSize: 14,
    color: "#10B981",
    fontWeight: "500" as const,
  },
  bookingQuickAction: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  bookingQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  bookingQuickBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  quickLinks: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  quickLink: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  quickLinkText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    marginLeft: 12,
  },
  bottomSpacer: {
    height: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  inviteModalContent: {
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  modalBody: {
    padding: 20,
    flexDirection: 'column',
  },
  formGroup: {
    marginBottom: 18,
    width: '100%',
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
    marginBottom: 8,
    textAlign: 'left' as const,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1F2937",
    backgroundColor: "#fff",
    width: '100%',
  },
  formTextarea: {
    height: 80,
    textAlignVertical: "top",
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
    width: '100%',
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: '100%',
  },
  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: "#fff",
  },
  categoryOptionSelected: {
    backgroundColor: "#F3F4F6",
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  categoryOptionText: {
    fontSize: 12,
    color: "#6B7280",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 15,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  submitBtn: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#3B82F6",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  submitBtnText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600" as const,
  },
  inviteBody: {
    padding: 20,
  },
  inviteLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
    marginBottom: 8,
  },
  currentCollaborators: {
    marginTop: 20,
  },
  collaboratorsTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 12,
  },
  collaboratorItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  collaboratorItemAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  collaboratorItemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  collaboratorItemName: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  collaboratorItemRole: {
    fontSize: 12,
    color: "#6B7280",
    textTransform: "capitalize",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: "#D1FAE5",
  },
  statusPending: {
    backgroundColor: "#FEF3C7",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500" as const,
    textTransform: "capitalize",
  },
  statusTextActive: {
    color: "#059669",
  },
  statusTextPending: {
    color: "#D97706",
  },
});
