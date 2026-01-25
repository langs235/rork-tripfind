import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, Platform } from "react-native";
import { useRouter, Stack } from "expo-router";
import { ChevronLeft, Video, Music, ChevronDown, MapPin } from "lucide-react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const VIBE_TAGS = ["Adventure", "Beach", "Sunset", "Nature", "Food", "Culture"];
const BUDGET_OPTIONS = [
  { id: "budget", label: "$", sublabel: "Budget" },
  { id: "mid", label: "$$", sublabel: "Mid-range" },
  { id: "luxury", label: "$$$", sublabel: "Luxury" },
];

export default function CreateReelScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState("");
  const [caption, setCaption] = useState("");
  const [customTag, setCustomTag] = useState("");
  const [selectedVibeTags, setSelectedVibeTags] = useState<string[]>(["Adventure"]);
  const [selectedBudget, setSelectedBudget] = useState("mid");

  const toggleVibeTag = (tag: string) => {
    setSelectedVibeTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerTitleSection}>
          <Text style={styles.headerTitle}>Create Travel Reel</Text>
          <Text style={styles.headerSubtitle}>Share your travel moments with the community</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.saveDraftButton}>
            <Text style={styles.saveDraftText}>Save Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.publishButton}>
            <Text style={styles.publishText}>Publish</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContent}>
          <View style={styles.uploadSection}>
            <View style={styles.uploadArea}>
              <View style={styles.uploadIconContainer}>
                <Video size={32} color="#fff" />
              </View>
              <Text style={styles.uploadTitle}>Upload Your Travel Video</Text>
              <Text style={styles.uploadSubtitle}>Drag and drop your video file or click to browse.</Text>
              <Text style={styles.uploadSubtitle}>Maximum size 500MB.</Text>
              
              <View style={styles.formatBadges}>
                <View style={styles.formatBadge}>
                  <Text style={styles.formatBadgeText}>MP4</Text>
                </View>
                <View style={styles.formatBadge}>
                  <Text style={styles.formatBadgeText}>MOV</Text>
                </View>
                <View style={[styles.formatBadge, styles.formatBadgeAlt]}>
                  <Text style={[styles.formatBadgeText, styles.formatBadgeAltText]}>AVI</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.chooseFileButton}>
                <Text style={styles.chooseFileText}>Choose File</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.formGroup}>
              <Text style={styles.sectionTitle}>Location & Trip Details</Text>
              
              <Text style={styles.label}>Location</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Where was this taken?"
                  placeholderTextColor="#9CA3AF"
                  value={location}
                  onChangeText={setLocation}
                />
                <MapPin size={18} color="#9CA3AF" />
              </View>

              <Text style={styles.label}>Link to Trip</Text>
              <TouchableOpacity style={styles.selectContainer}>
                <Text style={styles.selectPlaceholder}>Select a trip (optional)</Text>
                <ChevronDown size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.sectionTitle}>Caption & Description</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Write a caption for your reel..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                value={caption}
                onChangeText={setCaption}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{caption.length}/2200 characters</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.sectionTitle}>Music</Text>
              <View style={styles.musicSelector}>
                <View style={styles.musicIcon}>
                  <Music size={20} color="#6366F1" />
                </View>
                <View style={styles.musicInfo}>
                  <Text style={styles.musicTitle}>Original Audio</Text>
                  <Text style={styles.musicSubtitle}>Use original video sound</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.changeText}>Change</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.sectionTitle}>Tags & Categories</Text>
              
              <Text style={styles.label}>Vibe Tags</Text>
              <View style={styles.tagsContainer}>
                {VIBE_TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={[
                      styles.vibeTag,
                      selectedVibeTags.includes(tag) && styles.vibeTagSelected
                    ]}
                    onPress={() => toggleVibeTag(tag)}
                  >
                    <Text style={[
                      styles.vibeTagText,
                      selectedVibeTags.includes(tag) && styles.vibeTagTextSelected
                    ]}>
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.customTagInput}>
                <TextInput
                  style={styles.customTagField}
                  placeholder="Add custom tag..."
                  placeholderTextColor="#9CA3AF"
                  value={customTag}
                  onChangeText={setCustomTag}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.sectionTitle}>Budget Category</Text>
              <View style={styles.budgetOptions}>
                {BUDGET_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.budgetOption,
                      selectedBudget === option.id && styles.budgetOptionSelected
                    ]}
                    onPress={() => setSelectedBudget(option.id)}
                  >
                    <Text style={[
                      styles.budgetLabel,
                      selectedBudget === option.id && styles.budgetLabelSelected
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={[
                      styles.budgetSublabel,
                      selectedBudget === option.id && styles.budgetSublabelSelected
                    ]}>
                      {option.sublabel}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleSection: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  saveDraftButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  saveDraftText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
  },
  publishButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#6366F1",
  },
  publishText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#fff",
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  mainContent: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 24,
  },
  uploadSection: {
    flex: Platform.OS === "web" ? 1 : undefined,
  },
  uploadArea: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderStyle: "dashed",
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    minHeight: Platform.OS === "web" ? 400 : 300,
  },
  uploadIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  uploadSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  formatBadges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
    marginBottom: 24,
  },
  formatBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#EEF2FF",
  },
  formatBadgeText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#6366F1",
  },
  formatBadgeAlt: {
    backgroundColor: "#FEE2E2",
  },
  formatBadgeAltText: {
    color: "#DC2626",
  },
  chooseFileButton: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  chooseFileText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  formSection: {
    flex: Platform.OS === "web" ? 1 : undefined,
    gap: 24,
  },
  formGroup: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#111827",
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111827",
  },
  selectContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectPlaceholder: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  textArea: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111827",
    minHeight: 100,
  },
  charCount: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "right",
  },
  musicSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
  },
  musicIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  musicInfo: {
    flex: 1,
  },
  musicTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#111827",
  },
  musicSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  changeText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#6366F1",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  vibeTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  vibeTagSelected: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  vibeTagText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
  },
  vibeTagTextSelected: {
    color: "#fff",
  },
  customTagInput: {
    marginTop: 4,
  },
  customTagField: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111827",
  },
  budgetOptions: {
    flexDirection: "row",
    gap: 12,
  },
  budgetOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  budgetOptionSelected: {
    backgroundColor: "#EEF2FF",
    borderColor: "#6366F1",
  },
  budgetLabel: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#374151",
  },
  budgetLabelSelected: {
    color: "#6366F1",
  },
  budgetSublabel: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
  },
  budgetSublabelSelected: {
    color: "#6366F1",
  },
});
