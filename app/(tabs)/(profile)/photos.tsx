import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions } from "react-native";
import { useState } from "react";
import { Upload, Grid, List, Heart, Bookmark, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react-native";

const { width } = Dimensions.get("window");
const GRID_IMAGE_SIZE = (width - 48) / 3;

const CATEGORY_TABS = ["All", "Landscapes", "Food", "Architecture", "People"];

const PHOTOS = [
  {
    id: "1",
    title: "Santorini Sunset",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=400&fit=crop",
    date: "Oct 15, 2023",
    likes: 24,
    saved: 8,
    category: "Landscapes",
  },
  {
    id: "2",
    title: "Tokyo Blossoms",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=400&fit=crop",
    date: "Sep 22, 2023",
    likes: 42,
    saved: 15,
    category: "Landscapes",
  },
  {
    id: "3",
    title: "Aurora Magic",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400&h=400&fit=crop",
    date: "Aug 18, 2023",
    likes: 38,
    saved: 12,
    category: "Landscapes",
  },
  {
    id: "4",
    title: "Bangkok Streets",
    image: "https://images.unsplash.com/photo-1504214208698-ea1916a2195a?w=400&h=400&fit=crop",
    date: "Jul 12, 2023",
    likes: 29,
    saved: 6,
    category: "Food",
  },
  {
    id: "5",
    title: "Machu Picchu",
    image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=400&h=400&fit=crop",
    date: "Jun 8, 2023",
    likes: 56,
    saved: 18,
    category: "Architecture",
  },
  {
    id: "6",
    title: "Kenya Safari",
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=400&h=400&fit=crop",
    date: "May 20, 2023",
    likes: 33,
    saved: 11,
    category: "Landscapes",
  },
];

export default function PhotosScreen() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeCategory, setActiveCategory] = useState("All");
  const [filterBy, setFilterBy] = useState("All Trips");
  const [sortBy, setSortBy] = useState("Most Recent");
  const [currentPage, setCurrentPage] = useState(4);
  const totalPages = 6;

  const filteredPhotos = activeCategory === "All" 
    ? PHOTOS 
    : PHOTOS.filter(p => p.category === activeCategory);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Travel Photos</Text>
            <Text style={styles.subtitle}>156 photos from your adventures around the world</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.uploadButton}>
              <Upload size={14} color="#fff" />
              <Text style={styles.uploadButtonText}>Upload Photos</Text>
            </TouchableOpacity>
            <View style={styles.viewToggle}>
              <TouchableOpacity
                style={[styles.viewButton, viewMode === "grid" && styles.activeViewButton]}
                onPress={() => setViewMode("grid")}
              >
                <Grid size={16} color={viewMode === "grid" ? "#6B4EFF" : "#666"} />
                <Text style={[styles.viewButtonText, viewMode === "grid" && styles.activeViewButtonText]}>Grid</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.viewButton, viewMode === "list" && styles.activeViewButton]}
                onPress={() => setViewMode("list")}
              >
                <List size={16} color={viewMode === "list" ? "#6B4EFF" : "#666"} />
                <Text style={[styles.viewButtonText, viewMode === "list" && styles.activeViewButtonText]}>List</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.filtersRow}>
          <TouchableOpacity style={styles.filterDropdown}>
            <Text style={styles.filterLabel}>Filter by:</Text>
            <Text style={styles.filterValue}>{filterBy}</Text>
            <ChevronDown size={14} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterDropdown}>
            <Text style={styles.filterLabel}>Sort by:</Text>
            <Text style={styles.filterValue}>{sortBy}</Text>
            <ChevronDown size={14} color="#666" />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {CATEGORY_TABS.map((category) => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryTab, activeCategory === category && styles.activeCategoryTab]}
              onPress={() => setActiveCategory(category)}
            >
              <Text style={[styles.categoryTabText, activeCategory === category && styles.activeCategoryTabText]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {viewMode === "grid" ? (
        <View style={styles.gridContainer}>
          {filteredPhotos.map((photo) => (
            <TouchableOpacity key={photo.id} style={styles.gridItem}>
              <Image source={{ uri: photo.image }} style={styles.gridImage} />
              <View style={styles.gridOverlay}>
                <Text style={styles.gridTitle}>{photo.title}</Text>
                <Text style={styles.gridDate}>{photo.date}</Text>
                <View style={styles.gridStats}>
                  <Heart size={12} color="#FF6B6B" fill="#FF6B6B" />
                  <Text style={styles.gridStatText}>{photo.likes}</Text>
                  <Bookmark size={12} color="#fff" style={{ marginLeft: 8 }} />
                  <Text style={styles.gridStatText}>{photo.saved}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.listContainer}>
          {filteredPhotos.map((photo) => (
            <TouchableOpacity key={photo.id} style={styles.listItem}>
              <Image source={{ uri: photo.image }} style={styles.listImage} />
              <View style={styles.listContent}>
                <Text style={styles.listTitle}>{photo.title}</Text>
                <Text style={styles.listDate}>{photo.date}</Text>
                <View style={styles.listStats}>
                  <Heart size={14} color="#FF6B6B" fill="#FF6B6B" />
                  <Text style={styles.listStatText}>{photo.likes}</Text>
                  <Bookmark size={14} color="#666" style={{ marginLeft: 12 }} />
                  <Text style={styles.listStatText}>{photo.saved}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}


    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  headerTop: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6B4EFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: "#F0F0F0",
    borderRadius: 20,
    padding: 4,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  activeViewButton: {
    backgroundColor: "#fff",
  },
  viewButtonText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  activeViewButtonText: {
    color: "#6B4EFF",
  },
  filtersRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  filterDropdown: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  filterLabel: {
    fontSize: 12,
    color: "#999",
  },
  filterValue: {
    fontSize: 13,
    color: "#333",
    fontWeight: "500",
  },
  categoryScroll: {
    marginTop: 4,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    marginRight: 8,
  },
  activeCategoryTab: {
    backgroundColor: "#6B4EFF",
  },
  categoryTabText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  activeCategoryTabText: {
    color: "#fff",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 8,
  },
  gridItem: {
    width: GRID_IMAGE_SIZE,
    height: GRID_IMAGE_SIZE,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gridOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  gridTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  gridDate: {
    fontSize: 10,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  gridStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  gridStatText: {
    fontSize: 10,
    color: "#fff",
    marginLeft: 3,
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  listItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  listImage: {
    width: 100,
    height: 80,
  },
  listContent: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  listTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  listDate: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  listStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  listStatText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },

});
