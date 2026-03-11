import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import {
  ChevronLeft,
  ChevronDown,
  MapPin,
  Calendar,
  Clock,
  Plus,
  Upload,
  Image as ImageIcon,
  Sparkles,
  X,
  Heart,
  Check,
} from "lucide-react-native";

export default function CreateActivityScreen() {
  const router = useRouter();
  const [activityName, setActivityName] = useState("Visit Senso-ji Temple");
  const [date, setDate] = useState("16/03/2024");
  const [time, setTime] = useState("10:00");
  const [location, setLocation] = useState("Senso-ji Temple, Asakusa, Tokyo");
  const [description, setDescription] = useState(
    "Tokyo's oldest temple, founded in 645 AD. Famous for its massive Thunder Gate and traditional shopping street approach. Perfect for experiencing traditional Japanese culture and architecture."
  );
  const [duration, _setDuration] = useState("2 hours");
  const [cost, setCost] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [priority, _setPriority] = useState("Must-do");
  const [groupSize, _setGroupSize] = useState("3 people");

  const [selectedActivityTypes, setSelectedActivityTypes] = useState(["Culture"]);
  const [selectedVibeTags, setSelectedVibeTags] = useState(["Historic", "Peaceful"]);
  const [customTags, setCustomTags] = useState(["Photography", "Traditional"]);
  const [newCustomTag, setNewCustomTag] = useState("");

  const activityTypes = ["Culture", "Adventure", "Food", "Shopping", "Nature"];
  const vibeTags = ["Historic", "Instagram-worthy", "Family-Friendly", "Romantic", "Peaceful"];

  const aiSuggestions = [
    { icon: "🕐", title: "Best Time to Visit", description: "Early morning (6-9 AM) for fewer crowds" },
    { icon: "📍", title: "Nearby Activities", description: "Nakamise Shopping Street (5 min walk)" },
    { icon: "📸", title: "Photo Tips", description: "Best angle is near pagoda at sunrise" },
  ];

  const toggleActivityType = (type: string) => {
    setSelectedActivityTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleVibeTag = (tag: string) => {
    setSelectedVibeTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const removeCustomTag = (tag: string) => {
    setCustomTags((prev) => prev.filter((t) => t !== tag));
  };

  const addCustomTag = () => {
    if (newCustomTag.trim() && !customTags.includes(newCustomTag.trim())) {
      setCustomTags((prev) => [...prev, newCustomTag.trim()]);
      setNewCustomTag("");
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ChevronLeft size={24} color="#1F2937" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.saveDraftBtn} onPress={() => {
                Alert.alert('Draft Saved', 'Activity draft saved successfully!');
                console.log('Activity draft saved');
              }}>
                <Text style={styles.saveDraftText}>Save Draft</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addToTripBtn} onPress={() => {
                Alert.alert('Added!', `"${activityName}" has been added to your trip.`);
                console.log('Activity added to trip:', activityName);
              }}>
                <Text style={styles.addToTripText}>Add to Trip</Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Create Activity</Text>
          <Text style={styles.pageSubtitle}>Add details for your Tokyo adventure</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.mainColumn}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Basic Information</Text>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Activity Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={activityName}
                  onChangeText={setActivityName}
                  placeholder="Enter activity name"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Date</Text>
                  <View style={styles.inputWithIcon}>
                    <Calendar size={16} color="#6B7280" />
                    <TextInput
                      style={styles.iconInput}
                      value={date}
                      onChangeText={setDate}
                    />
                  </View>
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Time</Text>
                  <View style={styles.inputWithIcon}>
                    <Clock size={16} color="#6B7280" />
                    <TextInput
                      style={styles.iconInput}
                      value={time}
                      onChangeText={setTime}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Location</Text>
                <View style={styles.inputWithIcon}>
                  <MapPin size={16} color="#6B7280" />
                  <TextInput
                    style={styles.iconInput}
                    value={location}
                    onChangeText={setLocation}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Activity Images</Text>
              <View style={styles.imagesGrid}>
                <View style={styles.mainImageContainer}>
                  <Image
                    source={{ uri: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400" }}
                    style={styles.mainImage}
                  />
                  <Text style={styles.imageLabel}>Main Image</Text>
                </View>
                <TouchableOpacity style={styles.addImageContainer}>
                  <Plus size={24} color="#9CA3AF" />
                  <Text style={styles.addImageText}>Add Image</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.imageActions}>
                <TouchableOpacity style={styles.uploadBtn}>
                  <Upload size={16} color="#6B7280" />
                  <Text style={styles.uploadBtnText}>Upload Photos</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.browseBtn}>
                  <ImageIcon size={16} color="#6B7280" />
                  <Text style={styles.browseBtnText}>Browse Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Tags & Categories</Text>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Activity Type</Text>
                <View style={styles.tagsRow}>
                  {activityTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.tagChip,
                        selectedActivityTypes.includes(type) && styles.tagChipSelected,
                      ]}
                      onPress={() => toggleActivityType(type)}
                    >
                      <Text
                        style={[
                          styles.tagChipText,
                          selectedActivityTypes.includes(type) && styles.tagChipTextSelected,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Vibe Tags</Text>
                <View style={styles.tagsRow}>
                  {vibeTags.map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      style={[
                        styles.vibeChip,
                        selectedVibeTags.includes(tag) && styles.vibeChipSelected,
                      ]}
                      onPress={() => toggleVibeTag(tag)}
                    >
                      <Text
                        style={[
                          styles.vibeChipText,
                          selectedVibeTags.includes(tag) && styles.vibeChipTextSelected,
                        ]}
                      >
                        {tag}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Custom Tags</Text>
                <View style={styles.customTagsRow}>
                  {customTags.map((tag) => (
                    <View key={tag} style={styles.customTag}>
                      <Text style={styles.customTagText}>{tag}</Text>
                      <TouchableOpacity onPress={() => removeCustomTag(tag)}>
                        <X size={14} color="#6B7280" />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <View style={styles.addTagInput}>
                    <TextInput
                      style={styles.addTagTextInput}
                      value={newCustomTag}
                      onChangeText={setNewCustomTag}
                      placeholder="Add custom tag..."
                      onSubmitEditing={addCustomTag}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.sideColumn}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Activity Details</Text>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Duration</Text>
                <TouchableOpacity style={styles.selectInput}>
                  <Text style={styles.selectText}>{duration}</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Cost</Text>
                <View style={styles.costRow}>
                  <TextInput
                    style={[styles.textInput, styles.costInput]}
                    value={cost}
                    onChangeText={setCost}
                    keyboardType="numeric"
                    editable={!isFree}
                  />
                  <TouchableOpacity
                    style={[styles.freeCheckbox, isFree && styles.freeCheckboxChecked]}
                    onPress={() => setIsFree(!isFree)}
                  >
                    {isFree && <Check size={14} color="#fff" />}
                  </TouchableOpacity>
                  <Text style={styles.freeLabel}>Free</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Priority</Text>
                <TouchableOpacity style={styles.selectInput}>
                  <Text style={styles.selectText}>{priority}</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Group Size</Text>
                <TouchableOpacity style={styles.selectInput}>
                  <Text style={styles.selectText}>{groupSize}</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.aiCard}>
              <View style={styles.aiHeader}>
                <Sparkles size={18} color="#8B5CF6" />
                <Text style={styles.aiTitle}>AI Suggestions</Text>
              </View>
              <Text style={styles.aiSubtitle}>Smart recommendations</Text>
              {aiSuggestions.map((suggestion, index) => (
                <View key={index} style={styles.aiSuggestion}>
                  <Text style={styles.aiIcon}>{suggestion.icon}</Text>
                  <View style={styles.aiContent}>
                    <Text style={styles.aiSuggestionTitle}>{suggestion.title}</Text>
                    <Text style={styles.aiSuggestionDesc}>{suggestion.description}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Preview</Text>
              <View style={styles.previewCard}>
                <View style={styles.previewHeader}>
                  <View style={styles.previewCheckbox}>
                    <Check size={12} color="#fff" />
                  </View>
                  <View style={styles.previewInfo}>
                    <Text style={styles.previewTitle}>Visit Senso-ji Temple</Text>
                    <Text style={styles.previewMeta}>10:00 AM • 2 hours • Free</Text>
                  </View>
                </View>
                <Text style={styles.previewDescription} numberOfLines={3}>
                  Tokyo's oldest temple, founded in 645 AD. Famous for its massive Thunder Gate...
                </Text>
                <View style={styles.previewTags}>
                  <View style={styles.previewTag}>
                    <Text style={styles.previewTagText}>Culture</Text>
                  </View>
                  <View style={styles.previewTag}>
                    <Text style={styles.previewTagText}>Historic</Text>
                  </View>
                  <View style={styles.previewTag}>
                    <Text style={styles.previewTagText}>Peaceful</Text>
                  </View>
                </View>
                <View style={styles.previewVibe}>
                  <Heart size={12} color="#8B5CF6" fill="#8B5CF6" />
                  <Text style={styles.previewVibeText}>
                    Matches your vibe: Culture + Photography + Budget-Friendly
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  backButton: {
    padding: 4,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  saveDraftBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  saveDraftText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  addToTripBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#3B82F6",
  },
  addToTripText: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "600" as const,
  },
  pageHeader: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  pageSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  mainColumn: {
    gap: 16,
  },
  sideColumn: {
    gap: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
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
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
    backgroundColor: "#fff",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  iconInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
  },
  imagesGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  mainImageContainer: {
    flex: 1,
  },
  mainImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
  },
  imageLabel: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
  },
  addImageContainer: {
    flex: 1,
    height: 120,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  addImageText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 6,
  },
  imageActions: {
    flexDirection: "row",
    gap: 12,
  },
  uploadBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
  },
  uploadBtnText: {
    fontSize: 13,
    color: "#6B7280",
  },
  browseBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
  },
  browseBtnText: {
    fontSize: 13,
    color: "#6B7280",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
  },
  tagChipSelected: {
    backgroundColor: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  tagChipText: {
    fontSize: 13,
    color: "#6B7280",
  },
  tagChipTextSelected: {
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  vibeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  vibeChipSelected: {
    backgroundColor: "#EDE9FE",
    borderColor: "#8B5CF6",
  },
  vibeChipText: {
    fontSize: 12,
    color: "#6B7280",
  },
  vibeChipTextSelected: {
    color: "#8B5CF6",
    fontWeight: "500" as const,
  },
  customTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  customTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
  },
  customTagText: {
    fontSize: 12,
    color: "#3B82F6",
  },
  addTagInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 120,
  },
  addTagTextInput: {
    fontSize: 12,
    color: "#1F2937",
    padding: 0,
  },
  selectInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  selectText: {
    fontSize: 14,
    color: "#1F2937",
  },
  costRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  costInput: {
    flex: 1,
  },
  freeCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
  },
  freeCheckboxChecked: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  freeLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  aiCard: {
    backgroundColor: "#FAF5FF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aiTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#7C3AED",
  },
  aiSubtitle: {
    fontSize: 12,
    color: "#A78BFA",
    marginTop: 2,
    marginBottom: 14,
  },
  aiSuggestion: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#E9D5FF",
  },
  aiIcon: {
    fontSize: 18,
  },
  aiContent: {
    flex: 1,
  },
  aiSuggestionTitle: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#5B21B6",
  },
  aiSuggestionDesc: {
    fontSize: 12,
    color: "#7C3AED",
    marginTop: 2,
  },
  previewCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  previewCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  previewInfo: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  previewMeta: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  previewDescription: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
    marginBottom: 10,
  },
  previewTags: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 10,
  },
  previewTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#EFF6FF",
  },
  previewTagText: {
    fontSize: 10,
    color: "#3B82F6",
  },
  previewVibe: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  previewVibeText: {
    fontSize: 10,
    color: "#8B5CF6",
    flex: 1,
  },
});
