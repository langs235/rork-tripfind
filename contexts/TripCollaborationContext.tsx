import { useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  TripMember,
  TripPhoto,
  TripPrivacySettings,
  TripStoryData,
  CollaborativeTrip,
  TripMemberRole,
} from '@/types/album';

const TRIPS_STORAGE_KEY = 'tripfind_collaborative_trips';

const DEMO_MEMBERS: TripMember[] = [
  {
    id: 'm1',
    userId: 'u1',
    name: 'You',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    role: 'owner',
    joinedAt: '2024-03-01',
    canUpload: true,
    canDownload: true,
  },
  {
    id: 'm2',
    userId: 'u2',
    name: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    role: 'collaborator',
    joinedAt: '2024-03-02',
    canUpload: true,
    canDownload: true,
  },
  {
    id: 'm3',
    userId: 'u3',
    name: 'Mike Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    role: 'collaborator',
    joinedAt: '2024-03-03',
    canUpload: true,
    canDownload: false,
  },
  {
    id: 'm4',
    userId: 'u4',
    name: 'Emma Wilson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
    role: 'viewer',
    joinedAt: '2024-03-05',
    canUpload: false,
    canDownload: true,
  },
];

const DEMO_PHOTOS: TripPhoto[] = [
  {
    id: 'p1',
    tripId: '1',
    uploaderId: 'u1',
    uploaderName: 'You',
    uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600',
    caption: 'Shibuya Crossing at night',
    createdAt: '2024-03-15T18:30:00Z',
  },
  {
    id: 'p2',
    tripId: '1',
    uploaderId: 'u2',
    uploaderName: 'Sarah Chen',
    uploaderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600',
    caption: 'Senso-ji Temple morning visit',
    createdAt: '2024-03-16T09:15:00Z',
  },
  {
    id: 'p3',
    tripId: '1',
    uploaderId: 'u3',
    uploaderName: 'Mike Rodriguez',
    uploaderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=600',
    caption: 'Mt. Fuji day trip',
    createdAt: '2024-03-17T06:45:00Z',
  },
  {
    id: 'p4',
    tripId: '1',
    uploaderId: 'u1',
    uploaderName: 'You',
    uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600',
    caption: 'Golden Pavilion',
    createdAt: '2024-03-18T14:20:00Z',
  },
  {
    id: 'p5',
    tripId: '1',
    uploaderId: 'u2',
    uploaderName: 'Sarah Chen',
    uploaderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=600',
    caption: 'Tokyo Tower at sunset',
    createdAt: '2024-03-19T17:50:00Z',
  },
  {
    id: 'p6',
    tripId: '1',
    uploaderId: 'u3',
    uploaderName: 'Mike Rodriguez',
    uploaderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600',
    caption: 'Tsukiji Market fresh sushi',
    createdAt: '2024-03-16T12:00:00Z',
  },
];

const DEFAULT_PRIVACY: TripPrivacySettings = {
  visibility: 'link_view',
  allowUploads: true,
  allowDownloads: true,
  allowClone: true,
  showPhotosInPublic: true,
};

const DEMO_TRIPS: CollaborativeTrip[] = [
  {
    id: '1',
    title: 'Tokyo Adventure',
    destination: 'Tokyo, Japan',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    duration: '7 days',
    budget: '$3,200 - $4,500',
    members: DEMO_MEMBERS,
    photos: DEMO_PHOTOS,
    privacy: DEFAULT_PRIVACY,
    shareLink: 'tripfind.app/trip/tokyo-adventure-abc1',
    vibes: ['Urban', 'Culture', 'Foodie', 'Photography'],
    itinerary: [
      { day: 'Day 1', activity: 'Arrive at Narita, explore Shibuya' },
      { day: 'Day 2', activity: 'Senso-ji Temple & Tsukiji Market' },
      { day: 'Day 3', activity: 'Mt. Fuji day trip' },
      { day: 'Day 4', activity: 'Akihabara & Shinjuku nightlife' },
      { day: 'Day 5', activity: 'Day trip to Kamakura' },
      { day: 'Day 6', activity: 'Harajuku & Meiji Shrine' },
      { day: 'Day 7', activity: 'Shopping & departure' },
    ],
  },
  {
    id: '2',
    title: 'Santorini Getaway',
    destination: 'Santorini, Greece',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    duration: '6 days',
    budget: '$2,200 - $3,500',
    members: DEMO_MEMBERS.slice(0, 2),
    photos: [],
    privacy: { ...DEFAULT_PRIVACY, visibility: 'link_clone' },
    shareLink: 'tripfind.app/trip/santorini-getaway-xyz2',
    vibes: ['Romantic', 'Photography', 'Culture', 'Beach'],
    itinerary: [
      { day: 'Day 1', activity: 'Arrive in Oia, explore blue-domed streets' },
      { day: 'Day 2', activity: 'Wine tasting with caldera views' },
      { day: 'Day 3', activity: 'Catamaran cruise around the caldera' },
      { day: 'Day 4', activity: 'Red Beach and Akrotiri ruins' },
      { day: 'Day 5', activity: 'Free day – Fira town exploration' },
      { day: 'Day 6', activity: 'Final sunset, departure' },
    ],
  },
];

export const [TripCollaborationProvider, useTripCollaboration] = createContextHook(() => {
  const queryClient = useQueryClient();
  const [trips, setTrips] = useState<CollaborativeTrip[]>(DEMO_TRIPS);

  const tripsQuery = useQuery({
    queryKey: ['collaborative-trips'],
    queryFn: async () => {
      try {
        const stored = await AsyncStorage.getItem(TRIPS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as CollaborativeTrip[];
          return parsed;
        }
      } catch (e) {
        console.log('[TripCollab] Error loading trips:', e);
      }
      return DEMO_TRIPS;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (updatedTrips: CollaborativeTrip[]) => {
      await AsyncStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(updatedTrips));
      return updatedTrips;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['collaborative-trips'] });
    },
  });

  const getTripById = useCallback((tripId: string): CollaborativeTrip | undefined => {
    const data = tripsQuery.data ?? trips;
    return data.find(t => t.id === tripId);
  }, [tripsQuery.data, trips]);

  const addPhoto = useCallback((tripId: string, photo: TripPhoto) => {
    console.log('[TripCollab] Adding photo to trip:', tripId);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, photos: [...t.photos, photo] };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const removePhoto = useCallback((tripId: string, photoId: string) => {
    console.log('[TripCollab] Removing photo:', photoId);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, photos: t.photos.filter(p => p.id !== photoId) };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const addMember = useCallback((tripId: string, member: TripMember) => {
    console.log('[TripCollab] Adding member to trip:', tripId, member.name);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, members: [...t.members, member] };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const updateMemberRole = useCallback((tripId: string, memberId: string, role: TripMemberRole) => {
    console.log('[TripCollab] Updating member role:', memberId, role);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return {
          ...t,
          members: t.members.map(m =>
            m.id === memberId ? { ...m, role } : m
          ),
        };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const removeMember = useCallback((tripId: string, memberId: string) => {
    console.log('[TripCollab] Removing member:', memberId);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, members: t.members.filter(m => m.id !== memberId) };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const updatePrivacy = useCallback((tripId: string, privacy: Partial<TripPrivacySettings>) => {
    console.log('[TripCollab] Updating privacy for trip:', tripId);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, privacy: { ...t.privacy, ...privacy } };
      });
      syncMutation.mutate(updated);
      return updated;
    });
  }, [syncMutation]);

  const generateShareLink = useCallback((tripId: string): string => {
    const trip = getTripById(tripId);
    if (!trip) return '';
    return trip.shareLink;
  }, [getTripById]);

  const cloneTrip = useCallback((tripId: string): CollaborativeTrip | null => {
    const source = getTripById(tripId);
    if (!source) return null;

    const cloned: CollaborativeTrip = {
      ...source,
      id: `clone_${Date.now()}`,
      title: `${source.title} (Copy)`,
      members: [{
        id: `m_${Date.now()}`,
        userId: 'u1',
        name: 'You',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        role: 'owner',
        joinedAt: new Date().toISOString(),
        canUpload: true,
        canDownload: true,
      }],
      photos: [],
      privacy: { ...DEFAULT_PRIVACY, visibility: 'private' },
      shareLink: `tripfind.app/trip/${source.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      story: undefined,
    };

    console.log('[TripCollab] Cloned trip:', source.title, '->', cloned.id);
    setTrips(prev => {
      const updated = [...prev, cloned];
      syncMutation.mutate(updated);
      return updated;
    });

    return cloned;
  }, [getTripById, syncMutation]);

  const generateStory = useCallback((tripId: string): TripStoryData | null => {
    const trip = getTripById(tripId);
    if (!trip) return null;

    const story: TripStoryData = {
      id: `story_${Date.now()}`,
      tripId,
      title: trip.title,
      destination: trip.destination,
      duration: trip.duration,
      budget: trip.budget,
      coverImage: trip.image,
      photos: trip.photos.slice(0, 6).map(p => p.imageUrl),
      highlights: trip.itinerary.slice(0, 3).map(i => i.activity),
      vibes: trip.vibes,
      createdAt: new Date().toISOString(),
    };

    console.log('[TripCollab] Generated story for trip:', tripId);
    setTrips(prev => {
      const updated = prev.map(t => {
        if (t.id !== tripId) return t;
        return { ...t, story };
      });
      syncMutation.mutate(updated);
      return updated;
    });

    return story;
  }, [getTripById, syncMutation]);

  const getCurrentUserRole = useCallback((tripId: string): TripMemberRole => {
    const trip = getTripById(tripId);
    if (!trip) return 'viewer';
    const me = trip.members.find(m => m.userId === 'u1');
    return me?.role ?? 'viewer';
  }, [getTripById]);

  const canUpload = useCallback((tripId: string): boolean => {
    const trip = getTripById(tripId);
    if (!trip) return false;
    const role = getCurrentUserRole(tripId);
    if (role === 'owner') return true;
    if (role === 'collaborator') return trip.privacy.allowUploads;
    return false;
  }, [getTripById, getCurrentUserRole]);

  const canDownload = useCallback((tripId: string): boolean => {
    const trip = getTripById(tripId);
    if (!trip) return false;
    const role = getCurrentUserRole(tripId);
    if (role === 'owner') return true;
    return trip.privacy.allowDownloads;
  }, [getTripById, getCurrentUserRole]);

  const canManageMembers = useCallback((tripId: string): boolean => {
    return getCurrentUserRole(tripId) === 'owner';
  }, [getCurrentUserRole]);

  const canEditItinerary = useCallback((tripId: string): boolean => {
    const role = getCurrentUserRole(tripId);
    return role === 'owner' || role === 'collaborator';
  }, [getCurrentUserRole]);

  const allTrips = useMemo(() => tripsQuery.data ?? trips, [tripsQuery.data, trips]);

  return useMemo(() => ({
    trips: allTrips,
    isLoading: tripsQuery.isLoading,
    getTripById,
    addPhoto,
    removePhoto,
    addMember,
    updateMemberRole,
    removeMember,
    updatePrivacy,
    generateShareLink,
    cloneTrip,
    generateStory,
    getCurrentUserRole,
    canUpload,
    canDownload,
    canManageMembers,
    canEditItinerary,
  }), [
    allTrips,
    tripsQuery.isLoading,
    getTripById,
    addPhoto,
    removePhoto,
    addMember,
    updateMemberRole,
    removeMember,
    updatePrivacy,
    generateShareLink,
    cloneTrip,
    generateStory,
    getCurrentUserRole,
    canUpload,
    canDownload,
    canManageMembers,
    canEditItinerary,
  ]);
});
