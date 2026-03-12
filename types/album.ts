export type TripMemberRole = 'owner' | 'collaborator' | 'viewer';

export type TripPrivacy = 'private' | 'link_view' | 'link_clone' | 'members_only';

export interface TripMember {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  role: TripMemberRole;
  joinedAt: string;
  canUpload: boolean;
  canDownload: boolean;
}

export interface TripPhoto {
  id: string;
  tripId: string;
  uploaderId: string;
  uploaderName: string;
  uploaderAvatar: string;
  imageUrl: string;
  caption?: string;
  dayId?: string;
  activityId?: string;
  createdAt: string;
}

export interface TripPrivacySettings {
  visibility: TripPrivacy;
  allowUploads: boolean;
  allowDownloads: boolean;
  allowClone: boolean;
  showPhotosInPublic: boolean;
}

export interface TripStoryData {
  id: string;
  tripId: string;
  title: string;
  destination: string;
  duration: string;
  budget: string;
  coverImage: string;
  photos: string[];
  highlights: string[];
  vibes: string[];
  createdAt: string;
}

export interface CollaborativeTrip {
  id: string;
  title: string;
  destination: string;
  country: string;
  image: string;
  duration: string;
  budget: string;
  members: TripMember[];
  photos: TripPhoto[];
  privacy: TripPrivacySettings;
  shareLink: string;
  story?: TripStoryData;
  itinerary: { day: string; activity: string }[];
  vibes: string[];
}
