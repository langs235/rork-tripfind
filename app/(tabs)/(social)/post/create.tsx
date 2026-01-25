import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, Image, Dimensions, Animated } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Image as ImageIcon, MapPin, Hash, Users, ChevronRight, Camera, Sparkles } from "lucide-react-native";
import { useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
  "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400",
];

const SUGGESTED_LOCATIONS = [
  "Santorini, Greece",
  "Bali, Indonesia",
  "Tokyo, Japan",
  "Paris, France",
];

const SUGGESTED_TAGS = ["travel", "adventure", "wanderlust", "explore", "vacation", "photography"];

export default function CreatePostScreen() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const buttonScale = useRef(new Animated.Value(1)).current;

  const handleSelectImage = (imageUrl: string) => {
    if (selectedImages.includes(imageUrl)) {
      setSelectedImages(prev => prev.filter(img => img !== imageUrl));
    } else if (selectedImages.length < 10) {
      setSelectedImages(prev => [...prev, imageUrl]);
    }
  };

  const handleSelectLocation = (loc: string) => {
    setLocation(loc);
    setShowLocationPicker(false);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  const handlePost = () => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start(() => {
      console.log("Creating post:", { caption, selectedImages, location, selectedTags });
      router.back();
    });
  };

  const canPost = caption.trim().length > 0 || selectedImages.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <X size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Post</Text>
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[styles.postButton, !canPost && styles.postButtonDisabled]}
            onPress={handlePost}
            disabled={!canPost}
          >
            <Text style={[styles.postButtonText, !canPost && styles.postButtonTextDisabled]}>Share</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.captionSection}>
          <View style={styles.userRow}>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100" }}
              style={styles.userAvatar}
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Your Post</Text>
              <Text style={styles.userHint}>Share your travel moment</Text>
            </View>
          </View>
          <TextInput
            style={styles.captionInput}
            placeholder="What's your story? Share tips, experiences, or just a beautiful moment..."
            placeholderTextColor="#999"
            multiline
            value={caption}
            onChangeText={setCaption}
            maxLength={2200}
          />
          <Text style={styles.charCount}>{caption.length}/2200</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ImageIcon size={18} color="#FF8C42" />
            <Text style={styles.sectionTitle}>Add Photos</Text>
            <Text style={styles.sectionHint}>{selectedImages.length}/10</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
            <TouchableOpacity style={styles.addImageButton}>
              <LinearGradient
                colors={['#FF8C42', '#FF6B6B']}
                style={styles.addImageGradient}
              >
                <Camera size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.addImageText}>Camera</Text>
            </TouchableOpacity>
            
            {SAMPLE_IMAGES.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.imageOption, selectedImages.includes(img) && styles.imageOptionSelected]}
                onPress={() => handleSelectImage(img)}
              >
                <Image source={{ uri: img }} style={styles.imagePreview} />
                {selectedImages.includes(img) && (
                  <View style={styles.imageSelectedBadge}>
                    <Text style={styles.imageSelectedNumber}>
                      {selectedImages.indexOf(img) + 1}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => setShowLocationPicker(!showLocationPicker)}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.optionIcon, { backgroundColor: "#E8F5E9" }]}>
                <MapPin size={18} color="#4CAF50" />
              </View>
              <View>
                <Text style={styles.optionTitle}>Add Location</Text>
                {location ? (
                  <Text style={styles.optionValue}>{location}</Text>
                ) : (
                  <Text style={styles.optionHint}>Where was this?</Text>
                )}
              </View>
            </View>
            <ChevronRight size={20} color="#999" />
          </TouchableOpacity>
          
          {showLocationPicker && (
            <View style={styles.locationPicker}>
              {SUGGESTED_LOCATIONS.map((loc, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.locationOption, location === loc && styles.locationOptionSelected]}
                  onPress={() => handleSelectLocation(loc)}
                >
                  <MapPin size={14} color={location === loc ? "#FF6B6B" : "#666"} />
                  <Text style={[styles.locationText, location === loc && styles.locationTextSelected]}>
                    {loc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Hash size={18} color="#2196F3" />
            <Text style={styles.sectionTitle}>Tags</Text>
          </View>
          <View style={styles.tagsContainer}>
            {SUGGESTED_TAGS.map((tag, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.tagChip, selectedTags.includes(tag) && styles.tagChipSelected]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextSelected]}>
                  #{tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.optionRow}>
            <View style={styles.optionLeft}>
              <View style={[styles.optionIcon, { backgroundColor: "#FFF3E0" }]}>
                <Users size={18} color="#FF9800" />
              </View>
              <View>
                <Text style={styles.optionTitle}>Tag People</Text>
                <Text style={styles.optionHint}>Add friends to your post</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#999" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.aiSuggestionRow}>
            <LinearGradient
              colors={['#F3E5F5', '#E8EAF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.aiGradient}
            >
              <View style={styles.aiIconContainer}>
                <Sparkles size={18} color="#7C4DFF" />
              </View>
              <View style={styles.aiContent}>
                <Text style={styles.aiTitle}>AI Caption Assistant</Text>
                <Text style={styles.aiHint}>Get help writing the perfect caption</Text>
              </View>
              <ChevronRight size={20} color="#7C4DFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  postButton: {
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  postButtonDisabled: {
    backgroundColor: "#F0F0F0",
  },
  postButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600" as const,
  },
  postButtonTextDisabled: {
    color: "#999",
  },
  content: {
    flex: 1,
  },
  captionSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  userHint: {
    fontSize: 13,
    color: "#999",
    marginTop: 2,
  },
  captionInput: {
    fontSize: 16,
    color: "#1A1A1A",
    minHeight: 100,
    textAlignVertical: "top",
    lineHeight: 24,
  },
  charCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 8,
  },
  section: {
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    flex: 1,
  },
  sectionHint: {
    fontSize: 13,
    color: "#999",
  },
  imagesScroll: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  addImageButton: {
    alignItems: "center",
    marginRight: 12,
  },
  addImageGradient: {
    width: 80,
    height: 80,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageText: {
    fontSize: 12,
    color: "#666",
    marginTop: 6,
  },
  imageOption: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  imageOptionSelected: {
    borderColor: "#FF6B6B",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  imageSelectedBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FF6B6B",
    alignItems: "center",
    justifyContent: "center",
  },
  imageSelectedNumber: {
    fontSize: 12,
    fontWeight: "700" as const,
    color: "#fff",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "500" as const,
    color: "#1A1A1A",
  },
  optionValue: {
    fontSize: 13,
    color: "#FF6B6B",
    marginTop: 2,
  },
  optionHint: {
    fontSize: 13,
    color: "#999",
    marginTop: 2,
  },
  locationPicker: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  locationOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#F5F5F5",
    borderRadius: 20,
  },
  locationOptionSelected: {
    backgroundColor: "#FFF0F0",
  },
  locationText: {
    fontSize: 13,
    color: "#666",
  },
  locationTextSelected: {
    color: "#FF6B6B",
    fontWeight: "500" as const,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#F5F5F5",
    borderRadius: 20,
  },
  tagChipSelected: {
    backgroundColor: "#E3F2FD",
  },
  tagText: {
    fontSize: 13,
    color: "#666",
  },
  tagTextSelected: {
    color: "#2196F3",
    fontWeight: "500" as const,
  },
  aiSuggestionRow: {
    padding: 16,
  },
  aiGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
  },
  aiIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  aiContent: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  aiHint: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  bottomPadding: {
    height: 40,
  },
});
