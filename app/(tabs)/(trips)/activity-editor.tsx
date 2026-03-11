import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Alert,
} from "react-native";
import { useRouter as _useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  X,
  Edit2,
} from "lucide-react-native";

const { width: _width } = Dimensions.get("window");

interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  price: string;
  color: string;
}

interface ScheduledActivity {
  id: string;
  activityId: string;
  title: string;
  description: string;
  startTime: string;
  duration: string;
  price: string;
}

interface TimeSlot {
  time: string;
  label: string;
}

const AVAILABLE_ACTIVITIES: Activity[] = [
  {
    id: "1",
    title: "Senso-ji Temple",
    description: "Historic Buddhist temple visit",
    category: "Culture",
    duration: "2h",
    price: "Free",
    color: "#8B5CF6",
  },
  {
    id: "2",
    title: "Tsukiji Fish Market",
    description: "Fresh sushi breakfast experience",
    category: "Food",
    duration: "1.5h",
    price: "$25",
    color: "#F59E0B",
  },
  {
    id: "3",
    title: "Harajuku Shopping",
    description: "Trendy fashion district exploration",
    category: "Shopping",
    duration: "3h",
    price: "$80",
    color: "#10B981",
  },
  {
    id: "4",
    title: "Ueno Park",
    description: "Cherry blossoms and museums",
    category: "Nature",
    duration: "2h",
    price: "$15",
    color: "#3B82F6",
  },
];

const TIME_SLOTS: TimeSlot[] = [
  { time: "09:00", label: "9:00 AM" },
  { time: "10:00", label: "10:00 AM" },
  { time: "11:00", label: "11:00 AM" },
  { time: "12:00", label: "12:00 PM" },
  { time: "13:00", label: "1:00 PM" },
  { time: "14:00", label: "2:00 PM" },
  { time: "15:00", label: "3:00 PM" },
  { time: "16:00", label: "4:00 PM" },
  { time: "17:00", label: "5:00 PM" },
  { time: "18:00", label: "6:00 PM" },
  { time: "19:00", label: "7:00 PM" },
  { time: "20:00", label: "8:00 PM" },
];

const SUGGESTIONS = [
  { icon: "💡", text: "Visit Senso-ji early to avoid crowds" },
  { icon: "⏰", text: "Tsukiji best visited 6-9 AM" },
];

export default function ActivityEditorScreen() {
  const _router = _useRouter();
  const [currentDay, setCurrentDay] = useState(3);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    AVAILABLE_ACTIVITIES[0]
  );
  const [activityName, setActivityName] = useState("Senso-ji Temple");
  const [duration, setDuration] = useState("2 hours");
  const [estimatedCost, setEstimatedCost] = useState("0");
  const [selectedCategory, setSelectedCategory] = useState("Culture");
  const [notes, setNotes] = useState("");

  const [scheduledActivities, setScheduledActivities] = useState<ScheduledActivity[]>([
    {
      id: "s1",
      activityId: "1",
      title: "Senso-ji Temple",
      description: "Historic Buddhist temple visit",
      startTime: "10:00",
      duration: "2 hours",
      price: "Free",
    },
  ]);

  const categories = ["Culture", "Food", "Shopping", "Nature"];

  const handleAddActivity = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!activityName.trim()) {
      Alert.alert("Error", "Please enter an activity name");
      return;
    }
    const newScheduled: ScheduledActivity = {
      id: `s${Date.now()}`,
      activityId: selectedActivity?.id || "",
      title: activityName,
      description: selectedActivity?.description || "",
      startTime: "09:00",
      duration,
      price: estimatedCost === "0" ? "Free" : `$${estimatedCost}`,
    };
    setScheduledActivities((prev) => [...prev, newScheduled]);
    Alert.alert("Success", `"${activityName}" added to the schedule`);
    console.log("Added activity:", activityName);
  }, [activityName, duration, estimatedCost, selectedActivity]);

  const handleRemoveScheduled = useCallback((id: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remove Activity", "Remove this activity from the schedule?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setScheduledActivities((prev) => prev.filter((a) => a.id !== id));
          console.log("Removed scheduled activity:", id);
        },
      },
    ]);
  }, []);

  const handleEditScheduled = useCallback((sa: ScheduledActivity) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActivityName(sa.title);
    setDuration(sa.duration);
    setEstimatedCost(sa.price === "Free" ? "0" : sa.price.replace("$", ""));
    console.log("Editing scheduled activity:", sa.title);
  }, []);

  const handleSaveChanges = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "Activity changes saved successfully!");
    console.log("Saved activity changes");
  }, []);

  const handleCancel = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActivityName(selectedActivity?.title || "");
    setDuration("2 hours");
    setEstimatedCost("0");
    setNotes("");
  }, [selectedActivity]);

  const handleEditTimeline = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("Edit Timeline", "Timeline editing allows you to adjust time slots and breaks.");
  }, []);

  const renderActivityCard = (activity: Activity) => (
    <TouchableOpacity
      key={activity.id}
      style={[
        styles.activityCard,
        { borderLeftColor: activity.color },
        selectedActivity?.id === activity.id && styles.selectedActivityCard,
      ]}
      onPress={() => {
        setSelectedActivity(activity);
        setActivityName(activity.title);
        setSelectedCategory(activity.category);
      }}
      activeOpacity={0.8}
    >
      <Text style={styles.activityTitle}>{activity.title}</Text>
      <Text style={styles.activityDescription}>{activity.description}</Text>
      <View style={styles.activityMeta}>
        <View style={[styles.categoryBadge, { backgroundColor: `${activity.color}20` }]}>
          <Text style={[styles.categoryBadgeText, { color: activity.color }]}>
            {activity.category}
          </Text>
        </View>
        <Text style={styles.durationText}>{activity.duration}</Text>
        <Text style={[styles.priceText, activity.price === "Free" && styles.freeText]}>
          {activity.price}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderTimeSlot = (slot: TimeSlot) => {
    const scheduled = scheduledActivities.find((a) => a.startTime === slot.time);
    const isLunchBreak = slot.time === "12:00";
    const isDinnerTime = slot.time === "18:00";

    return (
      <View key={slot.time} style={styles.timeSlotRow}>
        <Text style={styles.timeLabel}>{slot.label}</Text>
        <View style={styles.timeSlotContent}>
          {scheduled ? (
            <View style={styles.scheduledActivity}>
              <View style={styles.scheduledHeader}>
                <Text style={styles.scheduledTitle}>{scheduled.title}</Text>
                <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemoveScheduled(scheduled.id)}>
                  <X size={14} color="#6B7280" />
                </TouchableOpacity>
              </View>
              <Text style={styles.scheduledDescription}>{scheduled.description}</Text>
              <View style={styles.scheduledMeta}>
                <Text style={styles.scheduledDuration}>{scheduled.duration} • {scheduled.price}</Text>
                <TouchableOpacity style={styles.editBtn} onPress={() => handleEditScheduled(scheduled)}>
                  <Edit2 size={12} color="#3B82F6" />
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : isLunchBreak ? (
            <View style={styles.breakSlot}>
              <Text style={styles.breakText}>Lunch break</Text>
            </View>
          ) : isDinnerTime ? (
            <View style={styles.breakSlot}>
              <Text style={styles.breakText}>Dinner time</Text>
            </View>
          ) : (
            <View style={styles.emptySlot}>
              <Text style={styles.emptySlotText}>Drop activity here</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Day {currentDay} - Tokyo Adventure</Text>
          <Text style={styles.headerSubtitle}>
            March 17, 2024 • Drag activities to organize your day
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.dayNav}>
            <TouchableOpacity
              style={styles.dayNavBtn}
              onPress={() => setCurrentDay(Math.max(1, currentDay - 1))}
            >
              <ChevronLeft size={16} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.dayNavText}>Day {currentDay - 1}</Text>
            <Text style={styles.dayNavCurrent}>Day {currentDay}</Text>
            <Text style={styles.dayNavText}>Day {currentDay + 1}</Text>
            <TouchableOpacity
              style={styles.dayNavBtn}
              onPress={() => setCurrentDay(currentDay + 1)}
            >
              <ChevronRight size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.addActivityBtn} onPress={handleAddActivity}>
            <Plus size={16} color="#fff" />
            <Text style={styles.addActivityBtnText}>Add Activity</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.activitiesColumn}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available Activities</Text>
            <Text style={styles.activityCount}>
              {AVAILABLE_ACTIVITIES.length} activities
            </Text>
          </View>
          {AVAILABLE_ACTIVITIES.map(renderActivityCard)}

          <View style={styles.suggestionsSection}>
            <View style={styles.suggestionsHeader}>
              <Lightbulb size={16} color="#F59E0B" />
              <Text style={styles.suggestionsTitle}>Smart Suggestions</Text>
            </View>
            <Text style={styles.suggestionsSubtitle}>
              Based on your preferences and location
            </Text>
            {SUGGESTIONS.map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <Text style={styles.suggestionIcon}>{suggestion.icon}</Text>
                <Text style={styles.suggestionText}>{suggestion.text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.timelineColumn}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineHeaderText}>1.5 hours • $75</Text>
            <TouchableOpacity style={styles.editTimelineBtn} onPress={handleEditTimeline}>
              <Edit2 size={12} color="#3B82F6" />
              <Text style={styles.editTimelineBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>
          {TIME_SLOTS.map(renderTimeSlot)}
        </View>

        <View style={styles.editorColumn}>
          <View style={styles.editorCard}>
            <Text style={styles.editorTitle}>Activity Editor</Text>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Activity Name</Text>
              <TextInput
                style={styles.textInput}
                value={activityName}
                onChangeText={setActivityName}
                placeholder="Enter activity name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Duration</Text>
              <View style={styles.selectInput}>
                <Text style={styles.selectText}>{duration}</Text>
                <ChevronRight size={16} color="#6B7280" style={styles.selectIcon} />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Estimated Cost</Text>
              <View style={styles.costInput}>
                <Text style={styles.costPrefix}>$</Text>
                <TextInput
                  style={styles.costTextInput}
                  value={estimatedCost}
                  onChangeText={setEstimatedCost}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Category</Text>
              <View style={styles.categoryOptions}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryOption,
                      selectedCategory === cat && styles.categoryOptionSelected,
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        selectedCategory === cat && styles.categoryOptionTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Notes</Text>
              <TextInput
                style={[styles.textInput, styles.notesInput]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add personal notes or reminders..."
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.editorButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveChanges}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Day Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Activities</Text>
              <Text style={styles.summaryValue}>{scheduledActivities.length} planned</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Duration</Text>
              <Text style={styles.summaryValue}>3.5 hours</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated Cost</Text>
              <Text style={styles.summaryValue}>$25</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Free Time</Text>
              <Text style={styles.summaryValue}>4.5 hours</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dayNav: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  dayNavBtn: {
    padding: 4,
  },
  dayNavText: {
    fontSize: 12,
    color: "#9CA3AF",
    paddingHorizontal: 8,
  },
  dayNavCurrent: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "600" as const,
    paddingHorizontal: 8,
  },
  addActivityBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  addActivityBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
  },
  content: {
    flexDirection: "column",
    padding: 16,
    gap: 16,
  },
  activitiesColumn: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  activityCount: {
    fontSize: 13,
    color: "#6B7280",
  },
  activityCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  selectedActivityCard: {
    borderColor: "#3B82F6",
    backgroundColor: "#F8FAFF",
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  activityDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  activityMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "500" as const,
  },
  durationText: {
    fontSize: 12,
    color: "#6B7280",
  },
  priceText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  freeText: {
    color: "#10B981",
  },
  suggestionsSection: {
    backgroundColor: "#FFFBEB",
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  suggestionsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#92400E",
  },
  suggestionsSubtitle: {
    fontSize: 12,
    color: "#B45309",
    marginTop: 2,
    marginBottom: 10,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  suggestionIcon: {
    fontSize: 14,
  },
  suggestionText: {
    fontSize: 12,
    color: "#78350F",
  },
  timelineColumn: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },
  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  timelineHeaderText: {
    fontSize: 13,
    color: "#6B7280",
  },
  editTimelineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editTimelineBtnText: {
    fontSize: 12,
    color: "#3B82F6",
  },
  timeSlotRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  timeLabel: {
    width: 80,
    fontSize: 12,
    color: "#6B7280",
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: "#F3F4F6",
  },
  timeSlotContent: {
    flex: 1,
    padding: 8,
    minHeight: 60,
  },
  emptySlot: {
    flex: 1,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  emptySlotText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  breakSlot: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  breakText: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
  },
  scheduledActivity: {
    backgroundColor: "#EEF2FF",
    borderRadius: 6,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#3B82F6",
  },
  scheduledHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scheduledTitle: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  removeBtn: {
    padding: 2,
  },
  scheduledDescription: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  scheduledMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  scheduledDuration: {
    fontSize: 11,
    color: "#6B7280",
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editBtnText: {
    fontSize: 11,
    color: "#3B82F6",
  },
  editorColumn: {
    gap: 16,
  },
  editorCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  editorTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 6,
    fontWeight: "500" as const,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
  },
  notesInput: {
    height: 80,
    textAlignVertical: "top",
  },
  selectInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectText: {
    fontSize: 14,
    color: "#1F2937",
  },
  selectIcon: {
    transform: [{ rotate: "90deg" }],
  },
  costInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    paddingHorizontal: 12,
  },
  costPrefix: {
    fontSize: 14,
    color: "#6B7280",
    marginRight: 4,
  },
  costTextInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
  },
  categoryOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
  },
  categoryOptionSelected: {
    backgroundColor: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  categoryOptionText: {
    fontSize: 13,
    color: "#6B7280",
  },
  categoryOptionTextSelected: {
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  editorButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: "#3B82F6",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  cancelBtnText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500" as const,
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  summaryLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  summaryValue: {
    fontSize: 13,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
});
