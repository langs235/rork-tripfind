import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  Switch,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  FileText,
  Tag,
  Settings,
  Check,
  ChevronDown,
  Plus,
  X,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  Sun,
  Leaf,
  Snowflake,
  Cloud,
  Trash2,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

const STEPS = [
  { id: 1, label: "Basic Info", icon: FileText },
  { id: 2, label: "Media", icon: ImageIcon },
  { id: 3, label: "Details", icon: Tag },
  { id: 4, label: "Publish", icon: Check },
];

const TRAVEL_STYLES = [
  { id: "adventure", label: "Adventure", selected: true },
  { id: "beach", label: "Beach & Relaxation", selected: false },
  { id: "cultural", label: "Cultural", selected: true },
  { id: "nature", label: "Nature", selected: false },
  { id: "foodie", label: "Food & Cuisine", selected: false },
  { id: "luxury", label: "Luxury", selected: false },
  { id: "budget", label: "Budget Travel", selected: false },
  { id: "solo", label: "Solo Travel", selected: false },
];

const BUDGET_OPTIONS = [
  { id: "budget", label: "$ Budget", range: "Under $500", selected: false },
  { id: "mid", label: "$$ Mid-Range", range: "$500-$1500", selected: true },
  { id: "luxury", label: "$$$ Luxury", range: "$1500+", selected: false },
];

const SEASONS = [
  { id: "spring", label: "Spring", icon: Leaf, selected: false },
  { id: "summer", label: "Summer", icon: Sun, selected: true },
  { id: "fall", label: "Fall", icon: Cloud, selected: false },
  { id: "winter", label: "Winter", icon: Snowflake, selected: false },
];

const UPLOADED_FILES = [
  { name: "beach_sunset.jpg", progress: 100, status: "uploaded" },
  { name: "temple_tour.mp4", progress: 65, status: "uploading" },
];

const CUSTOM_TAGS = ["#BaliTrip", "#TempleSeeking"];

export default function UploadTripScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [tripTitle, setTripTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [travelStyles, setTravelStyles] = useState(TRAVEL_STYLES);
  const [budgetOptions, setBudgetOptions] = useState(BUDGET_OPTIONS);
  const [seasons, setSeasons] = useState(SEASONS);
  const [customTags, setCustomTags] = useState(CUSTOM_TAGS);
  const [newTag, setNewTag] = useState("");
  const [enableAdRevenue, setEnableAdRevenue] = useState(true);
  const [premiumContent, setPremiumContent] = useState(false);
  const [brandPartnerships, setBrandPartnerships] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState(UPLOADED_FILES);

  const handleBack = () => {
    router.back();
  };

  const navigateTo = (screen: string) => {
    if (screen === "dashboard") {
      router.push("/(tabs)/(profile)/creator");
    } else if (screen === "analytics") {
      router.push("/(tabs)/(profile)/creator/analytics");
    } else if (screen === "earnings") {
      router.push("/(tabs)/(profile)/creator/earnings");
    }
  };

  const toggleTravelStyle = (id: string) => {
    setTravelStyles(styles => 
      styles.map(style => 
        style.id === id ? { ...style, selected: !style.selected } : style
      )
    );
  };

  const toggleBudget = (id: string) => {
    setBudgetOptions(options =>
      options.map(option =>
        option.id === id ? { ...option, selected: true } : { ...option, selected: false }
      )
    );
  };

  const toggleSeason = (id: string) => {
    setSeasons(s =>
      s.map(season =>
        season.id === id ? { ...season, selected: !season.selected } : season
      )
    );
  };

  const addCustomTag = () => {
    if (newTag.trim()) {
      const tag = newTag.startsWith("#") ? newTag.trim() : `#${newTag.trim()}`;
      setCustomTags([...customTags, tag]);
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setCustomTags(customTags.filter(t => t !== tag));
  };

  const removeFile = (name: string) => {
    setUploadedFiles(uploadedFiles.filter(f => f.name !== name));
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#7C3AED", "#6366F1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <ArrowLeft size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerNav}>
              {["Dashboard", "My Content", "Analytics", "Earnings"].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.navItem, item === "My Content" && styles.navItemActive]}
                  onPress={() => navigateTo(item.toLowerCase().replace(" ", ""))}
                >
                  <Text style={[styles.navText, item === "My Content" && styles.navTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" }}
              style={styles.headerAvatar}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <View style={styles.uploadIconContainer}>
            <Upload size={24} color="#fff" />
          </View>
          <Text style={styles.pageTitle}>Upload New Trip</Text>
          <Text style={styles.pageSubtitle}>Share your travel experience with millions of travelers</Text>
        </View>

        <View style={styles.stepsContainer}>
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <TouchableOpacity 
                style={[
                  styles.stepItem,
                  currentStep >= step.id && styles.stepItemActive,
                  currentStep === step.id && styles.stepItemCurrent,
                ]}
                onPress={() => setCurrentStep(step.id)}
              >
                <View style={[
                  styles.stepIcon,
                  currentStep >= step.id && styles.stepIconActive,
                ]}>
                  {currentStep > step.id ? (
                    <Check size={14} color="#fff" />
                  ) : (
                    <step.icon size={14} color={currentStep >= step.id ? "#fff" : "#999"} />
                  )}
                </View>
                <Text style={[
                  styles.stepLabel,
                  currentStep >= step.id && styles.stepLabelActive,
                ]}>
                  {step.label}
                </Text>
              </TouchableOpacity>
              {index < STEPS.length - 1 && (
                <View style={[
                  styles.stepConnector,
                  currentStep > step.id && styles.stepConnectorActive,
                ]} />
              )}
            </React.Fragment>
          ))}
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.formSection}>
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <FileText size={20} color="#7C3AED" />
                <Text style={styles.sectionTitle}>Basic Information</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Tell us about your trip</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Trip Title *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g., 7 Days in Magical Bali"
                  placeholderTextColor="#999"
                  value={tripTitle}
                  onChangeText={setTripTitle}
                />
                <Text style={styles.inputHint}>Write a compelling title that will attract viewers</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Destination *</Text>
                <View style={styles.inputWithIcon}>
                  <MapPin size={18} color="#999" />
                  <TextInput
                    style={styles.textInputWithIcon}
                    placeholder="Search for a destination..."
                    placeholderTextColor="#999"
                    value={destination}
                    onChangeText={setDestination}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Trip Description *</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Share your experiences, highlights, and what made this trip special..."
                  placeholderTextColor="#999"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text style={styles.inputHint}>Ai assistant will help with the best description</Text>
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Trip Duration</Text>
                  <TouchableOpacity style={styles.selectInput}>
                    <Text style={styles.selectText}>Select duration</Text>
                    <ChevronDown size={18} color="#999" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Travel Date</Text>
                  <TouchableOpacity style={styles.selectInput}>
                    <Calendar size={18} color="#999" />
                    <Text style={styles.selectText}>mm/yyyy</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <ImageIcon size={20} color="#7C3AED" />
                <Text style={styles.sectionTitle}>Upload Media</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Add photos and videos from your trip</Text>

              <TouchableOpacity style={styles.uploadZone}>
                <View style={styles.uploadZoneIcon}>
                  <Upload size={32} color="#7C3AED" />
                </View>
                <Text style={styles.uploadZoneText}>Drop your files here</Text>
                <Text style={styles.uploadZoneHint}>or click to browse from your device</Text>
                <TouchableOpacity style={styles.selectFilesBtn}>
                  <Plus size={16} color="#fff" />
                  <Text style={styles.selectFilesBtnText}>Select Files</Text>
                </TouchableOpacity>
                <Text style={styles.uploadFormats}>Supports JPG, PNG, MP4, MOV (Max 500MB per file)</Text>
              </TouchableOpacity>

              {uploadedFiles.length > 0 && (
                <View style={styles.uploadedFiles}>
                  {uploadedFiles.map((file, index) => (
                    <View key={index} style={styles.uploadedFileItem}>
                      <View style={styles.fileIconContainer}>
                        <ImageIcon size={18} color="#7C3AED" />
                      </View>
                      <View style={styles.fileInfo}>
                        <Text style={styles.fileName}>{file.name}</Text>
                        {file.status === "uploading" && (
                          <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: `${file.progress}%` }]} />
                          </View>
                        )}
                      </View>
                      <Text style={[
                        styles.fileStatus,
                        file.status === "uploaded" && styles.fileStatusDone
                      ]}>
                        {file.status === "uploaded" ? "Uploaded" : `${file.progress}%`}
                      </Text>
                      <TouchableOpacity onPress={() => removeFile(file.name)} style={styles.removeFileBtn}>
                        <X size={16} color="#999" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.uploadTips}>
                <Text style={styles.uploadTipsTitle}>Pro Tips</Text>
                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>Upload at least 5 high-quality photos</Text>
                </View>
                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>Videos under 60 seconds perform best</Text>
                </View>
                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>First image will be your cover photo</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Tag size={20} color="#7C3AED" />
                <Text style={styles.sectionTitle}>Trip Details & Tags</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Help travelers discover your content</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Travel Style *</Text>
                <View style={styles.tagsContainer}>
                  {travelStyles.map((style) => (
                    <TouchableOpacity
                      key={style.id}
                      style={[styles.styleTag, style.selected && styles.styleTagSelected]}
                      onPress={() => toggleTravelStyle(style.id)}
                    >
                      <Text style={[styles.styleTagText, style.selected && styles.styleTagTextSelected]}>
                        {style.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Budget Range *</Text>
                <View style={styles.budgetOptions}>
                  {budgetOptions.map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={[styles.budgetOption, option.selected && styles.budgetOptionSelected]}
                      onPress={() => toggleBudget(option.id)}
                    >
                      <Text style={[styles.budgetLabel, option.selected && styles.budgetLabelSelected]}>
                        {option.label}
                      </Text>
                      <Text style={[styles.budgetRange, option.selected && styles.budgetRangeSelected]}>
                        {option.range}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Best Time to Visit</Text>
                <View style={styles.seasonsContainer}>
                  {seasons.map((season) => (
                    <TouchableOpacity
                      key={season.id}
                      style={[styles.seasonTag, season.selected && styles.seasonTagSelected]}
                      onPress={() => toggleSeason(season.id)}
                    >
                      <season.icon size={14} color={season.selected ? "#fff" : "#666"} />
                      <Text style={[styles.seasonTagText, season.selected && styles.seasonTagTextSelected]}>
                        {season.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Custom Tags</Text>
                <View style={styles.customTagInput}>
                  <TextInput
                    style={styles.tagInput}
                    placeholder="Add custom tags (press Enter to add)"
                    placeholderTextColor="#999"
                    value={newTag}
                    onChangeText={setNewTag}
                    onSubmitEditing={addCustomTag}
                  />
                  <TouchableOpacity style={styles.addTagBtn} onPress={addCustomTag}>
                    <Plus size={18} color="#7C3AED" />
                  </TouchableOpacity>
                </View>
                <View style={styles.customTagsList}>
                  {customTags.map((tag, index) => (
                    <View key={index} style={styles.customTag}>
                      <Text style={styles.customTagText}>{tag}</Text>
                      <TouchableOpacity onPress={() => removeTag(tag)}>
                        <X size={14} color="#7C3AED" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Settings size={20} color="#7C3AED" />
                <Text style={styles.sectionTitle}>Monetization Settings</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Configure how you earn from this content</Text>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Enable Ad Revenue</Text>
                  <Text style={styles.settingDescription}>
                    Allow ads to be displayed on your content for revenue sharing
                  </Text>
                </View>
                <Switch
                  value={enableAdRevenue}
                  onValueChange={setEnableAdRevenue}
                  trackColor={{ false: "#E5E5E5", true: "#C4B5FD" }}
                  thumbColor={enableAdRevenue ? "#7C3AED" : "#999"}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Premium Content</Text>
                  <Text style={styles.settingDescription}>
                    Make this trip available only to premium subscribers
                  </Text>
                </View>
                <Switch
                  value={premiumContent}
                  onValueChange={setPremiumContent}
                  trackColor={{ false: "#E5E5E5", true: "#C4B5FD" }}
                  thumbColor={premiumContent ? "#7C3AED" : "#999"}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Open to Brand Partnerships</Text>
                  <Text style={styles.settingDescription}>
                    Allow brands to contact you about this trip
                  </Text>
                </View>
                <Switch
                  value={brandPartnerships}
                  onValueChange={setBrandPartnerships}
                  trackColor={{ false: "#E5E5E5", true: "#C4B5FD" }}
                  thumbColor={brandPartnerships ? "#7C3AED" : "#999"}
                />
              </View>
            </View>
          </View>

          <View style={styles.previewSection}>
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>Preview</Text>
              <View style={styles.previewImage}>
                <ImageIcon size={32} color="#ccc" />
              </View>
              <Text style={styles.previewTripTitle}>{tripTitle || "Your Trip Title"}</Text>
              <Text style={styles.previewDestination}>
                {destination || "Destination"} • 7 days
              </Text>
              <View style={styles.previewStats}>
                <Text style={styles.previewStatText}>Estimated reach</Text>
                <Text style={styles.previewStatValue}>45K+</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.saveDraftBtn}>
            <Text style={styles.saveDraftText}>Save as Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.publishBtn}>
            <Text style={styles.publishBtnText}>Publish Trip</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F3FF",
  },
  header: {
    paddingBottom: 12,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerNav: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  navItemActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#fff",
  },
  navText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "500",
  },
  navTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  scrollView: {
    flex: 1,
  },
  titleSection: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 24,
  },
  uploadIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  stepsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  stepItem: {
    alignItems: "center",
    opacity: 0.5,
  },
  stepItemActive: {
    opacity: 1,
  },
  stepItemCurrent: {
    opacity: 1,
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E5E5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  stepIconActive: {
    backgroundColor: "#7C3AED",
  },
  stepLabel: {
    fontSize: 11,
    color: "#999",
    fontWeight: "500",
  },
  stepLabelActive: {
    color: "#7C3AED",
  },
  stepConnector: {
    width: 40,
    height: 2,
    backgroundColor: "#E5E5E5",
    marginHorizontal: 8,
    marginBottom: 16,
  },
  stepConnectorActive: {
    backgroundColor: "#7C3AED",
  },
  contentContainer: {
    paddingHorizontal: 16,
  },
  formSection: {
    gap: 16,
  },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#888",
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1A1A1A",
    backgroundColor: "#FAFAFA",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  inputHint: {
    fontSize: 11,
    color: "#999",
    marginTop: 4,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: "#FAFAFA",
    gap: 10,
  },
  textInputWithIcon: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1A1A1A",
  },
  rowInputs: {
    flexDirection: "row",
    gap: 12,
  },
  selectInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#FAFAFA",
    gap: 8,
  },
  selectText: {
    fontSize: 14,
    color: "#999",
    flex: 1,
  },
  uploadZone: {
    borderWidth: 2,
    borderColor: "#E5E5E5",
    borderStyle: "dashed",
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    marginBottom: 16,
  },
  uploadZoneIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  uploadZoneText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  uploadZoneHint: {
    fontSize: 13,
    color: "#888",
    marginBottom: 16,
  },
  selectFilesBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#7C3AED",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  selectFilesBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  uploadFormats: {
    fontSize: 11,
    color: "#999",
  },
  uploadedFiles: {
    gap: 10,
    marginBottom: 16,
  },
  uploadedFileItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    borderRadius: 10,
    padding: 12,
    gap: 12,
  },
  fileIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E5E5",
    borderRadius: 2,
    marginTop: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#7C3AED",
    borderRadius: 2,
  },
  fileStatus: {
    fontSize: 12,
    color: "#7C3AED",
    fontWeight: "500",
  },
  fileStatusDone: {
    color: "#059669",
  },
  removeFileBtn: {
    padding: 4,
  },
  uploadTips: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 14,
  },
  uploadTipsTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#92400E",
    marginBottom: 8,
  },
  tipItem: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  tipBullet: {
    color: "#92400E",
    fontWeight: "600",
  },
  tipText: {
    fontSize: 12,
    color: "#92400E",
    flex: 1,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  styleTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  styleTagSelected: {
    backgroundColor: "#7C3AED",
    borderColor: "#7C3AED",
  },
  styleTagText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  styleTagTextSelected: {
    color: "#fff",
  },
  budgetOptions: {
    flexDirection: "row",
    gap: 10,
  },
  budgetOption: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FAFAFA",
    borderWidth: 2,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  budgetOptionSelected: {
    borderColor: "#7C3AED",
    backgroundColor: "#F3E8FF",
  },
  budgetLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  budgetLabelSelected: {
    color: "#7C3AED",
  },
  budgetRange: {
    fontSize: 11,
    color: "#888",
  },
  budgetRangeSelected: {
    color: "#7C3AED",
  },
  seasonsContainer: {
    flexDirection: "row",
    gap: 10,
  },
  seasonTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  seasonTagSelected: {
    backgroundColor: "#7C3AED",
    borderColor: "#7C3AED",
  },
  seasonTagText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  seasonTagTextSelected: {
    color: "#fff",
  },
  customTagInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#FAFAFA",
  },
  addTagBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
  },
  customTagsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  customTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F3E8FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  customTagText: {
    fontSize: 13,
    color: "#7C3AED",
    fontWeight: "500",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#888",
  },
  previewSection: {
    marginTop: 16,
  },
  previewCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 12,
    alignSelf: "flex-start",
  },
  previewImage: {
    width: "100%",
    height: 140,
    backgroundColor: "#F0F0F0",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  previewTripTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  previewDestination: {
    fontSize: 13,
    color: "#888",
    marginBottom: 12,
  },
  previewStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  previewStatText: {
    fontSize: 12,
    color: "#888",
  },
  previewStatValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#7C3AED",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  saveDraftBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  saveDraftText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#666",
  },
  publishBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#7C3AED",
    alignItems: "center",
  },
  publishBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
  bottomSpacer: {
    height: 40,
  },
});
