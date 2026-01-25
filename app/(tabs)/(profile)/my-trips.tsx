import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, TextInput, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Search, Plus, Calendar, MapPin, Users, DollarSign, Clock, ChevronRight, Edit2, Heart, MessageSquare } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 4;

const TABS = ["All Trips", "Upcoming", "Past", "Drafts"];

const UPCOMING_TRIPS = [
  {
    id: "1",
    title: "Bali Paradise",
    subtitle: "10 days of tropical bliss in Indonesia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop",
    dates: "Jan 15 - 25, 2024",
    location: "Bali, Indonesia",
    budget: "$2,400 budget",
    collaborators: 3,
    activities: 8,
    status: "75% complete",
    statusColor: "#10B981",
    daysLeft: "5 days until trip",
    progress: 0.75,
  },
  {
    id: "2",
    title: "Swiss Alps Escape",
    subtitle: "7 days of mountain adventure",
    image: "https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=400&h=300&fit=crop",
    dates: "Feb 10 - 17, 2024",
    location: "Switzerland",
    budget: "$3,500 budget",
    collaborators: 2,
    activities: 0,
    status: "45% complete",
    statusColor: "#F59E0B",
    daysLeft: "Planning in progress",
    progress: 0.45,
  },
  {
    id: "3",
    title: "NYC Weekend",
    subtitle: "3 days exploring the Big Apple",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=300&fit=crop",
    dates: "Mar 8 - 10, 2024",
    location: "New York, USA",
    budget: "$1,800 budget",
    collaborators: 1,
    activities: 14,
    status: "Trip draft",
    statusColor: "#6B7280",
    daysLeft: null,
    progress: 0.2,
  },
];

const PAST_TRIPS = [
  {
    id: "4",
    title: "Santorini Dreams",
    subtitle: "5 days in Greece",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=300&h=200&fit=crop",
    location: "Greece",
    likes: 24,
    comments: 12,
    badge: "Beach",
    badgeColor: "#3B82F6",
  },
  {
    id: "5",
    title: "Tokyo Adventures",
    subtitle: "7 days exploring",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=300&h=200&fit=crop",
    location: "Japan",
    likes: 42,
    comments: 15,
    badge: "Culture",
    badgeColor: "#8B5CF6",
  },
  {
    id: "6",
    title: "Iceland Magic",
    subtitle: "6 days adventure",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=300&h=200&fit=crop",
    location: "Iceland",
    likes: 38,
    comments: 12,
    badge: "Adventure",
    badgeColor: "#10B981",
  },
];

export default function MyTripsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Trips");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>My Trips</Text>
            <Text style={styles.subtitle}>Your travel journey across 27 destinations</Text>
          </View>
          <TouchableOpacity style={styles.addButton}>
            <Plus size={16} color="#fff" />
            <Text style={styles.addButtonText}>Add Trip</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Search size={18} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search trips..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterDropdown}>
            <Text style={styles.filterText}>5 trips completed</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Adventures</Text>
        {UPCOMING_TRIPS.map((trip) => (
          <View key={trip.id} style={styles.upcomingCard}>
            <Image source={{ uri: trip.image }} style={styles.upcomingImage} />
            <View style={styles.upcomingContent}>
              <View style={styles.upcomingHeader}>
                <View style={styles.badgeContainer}>
                  <View style={[styles.statusBadge, { backgroundColor: trip.statusColor + "20" }]}>
                    <Text style={[styles.statusBadgeText, { color: trip.statusColor }]}>{trip.status}</Text>
                  </View>
                </View>
                <Text style={styles.upcomingTitle}>{trip.title}</Text>
                <Text style={styles.upcomingSubtitle}>{trip.subtitle}</Text>
              </View>

              <View style={styles.tripDetails}>
                <View style={styles.tripDetailItem}>
                  <Calendar size={14} color="#666" />
                  <Text style={styles.tripDetailText}>{trip.dates}</Text>
                </View>
                <View style={styles.tripDetailItem}>
                  <MapPin size={14} color="#666" />
                  <Text style={styles.tripDetailText}>{trip.location}</Text>
                </View>
                <View style={styles.tripDetailItem}>
                  <DollarSign size={14} color="#666" />
                  <Text style={styles.tripDetailText}>{trip.budget}</Text>
                </View>
              </View>

              <View style={styles.tripMeta}>
                <View style={styles.collaborators}>
                  <Users size={14} color="#6B4EFF" />
                  <Text style={styles.metaText}>{trip.collaborators} involved</Text>
                </View>
                <View style={styles.activities}>
                  <Clock size={14} color="#10B981" />
                  <Text style={styles.metaText}>{trip.activities} activities planned</Text>
                </View>
                {trip.daysLeft && (
                  <View style={styles.daysLeft}>
                    <Text style={styles.daysLeftText}>{trip.daysLeft}</Text>
                  </View>
                )}
              </View>

              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${trip.progress * 100}%`, backgroundColor: trip.statusColor }]} />
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>
                    {trip.progress >= 0.7 ? "View Itinerary" : "Continue Planning"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton}>
                  <ChevronRight size={18} color="#666" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton}>
                  <Edit2 size={18} color="#666" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Past Adventures</Text>
          <Text style={styles.sectionSubtitle}>40 trips completed</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pastTripsScroll}>
          {PAST_TRIPS.map((trip) => (
            <TouchableOpacity key={trip.id} style={styles.pastCard}>
              <View style={styles.pastImageContainer}>
                <Image source={{ uri: trip.image }} style={styles.pastImage} />
                <View style={[styles.pastBadge, { backgroundColor: trip.badgeColor }]}>
                  <Text style={styles.pastBadgeText}>{trip.badge}</Text>
                </View>
              </View>
              <View style={styles.pastContent}>
                <Text style={styles.pastTitle}>{trip.title}</Text>
                <Text style={styles.pastSubtitle}>{trip.subtitle}</Text>
                <View style={styles.pastMeta}>
                  <MapPin size={12} color="#666" />
                  <Text style={styles.pastLocation}>{trip.location}</Text>
                </View>
                <View style={styles.pastStats}>
                  <Heart size={12} color="#FF6B6B" />
                  <Text style={styles.pastStatText}>{trip.likes}</Text>
                  <MessageSquare size={12} color="#666" style={{ marginLeft: 8 }} />
                  <Text style={styles.pastStatText}>{trip.comments}</Text>
                </View>
                <TouchableOpacity style={styles.viewTripButton}>
                  <Text style={styles.viewTripText}>View Trip</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
    marginTop: 2,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6B4EFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  tabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
  },
  activeTab: {
    backgroundColor: "#6B4EFF",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
  },
  activeTabText: {
    color: "#fff",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  filterDropdown: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterText: {
    fontSize: 13,
    color: "#666",
  },
  section: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#666",
  },
  upcomingCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: "row",
  },
  upcomingImage: {
    width: 140,
    height: "100%",
    minHeight: 180,
  },
  upcomingContent: {
    flex: 1,
    padding: 14,
  },
  upcomingHeader: {
    marginBottom: 10,
  },
  badgeContainer: {
    flexDirection: "row",
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  upcomingTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  upcomingSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  tripDetails: {
    gap: 6,
    marginBottom: 10,
  },
  tripDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tripDetailText: {
    fontSize: 12,
    color: "#666",
  },
  tripMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 10,
  },
  collaborators: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  activities: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: "#666",
  },
  daysLeft: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  daysLeftText: {
    fontSize: 11,
    color: "#B45309",
    fontWeight: "500",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E5E5",
    borderRadius: 2,
    marginBottom: 12,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#6B4EFF",
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  pastTripsScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  pastCard: {
    width: 160,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginRight: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  pastImageContainer: {
    position: "relative",
  },
  pastImage: {
    width: "100%",
    height: 100,
  },
  pastBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  pastBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#fff",
  },
  pastContent: {
    padding: 10,
  },
  pastTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  pastSubtitle: {
    fontSize: 11,
    color: "#666",
    marginTop: 2,
  },
  pastMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  pastLocation: {
    fontSize: 11,
    color: "#666",
  },
  pastStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  pastStatText: {
    fontSize: 11,
    color: "#666",
    marginLeft: 3,
  },
  viewTripButton: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#6B4EFF",
    borderRadius: 14,
    paddingVertical: 6,
    alignItems: "center",
  },
  viewTripText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
});
