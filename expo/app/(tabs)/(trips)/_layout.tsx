import { Stack } from "expo-router";
import React from "react";

export default function TripsLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="legacy-my-trips" options={{ href: null } as any} />
      <Stack.Screen name="premium" options={{ title: "Premium" }} />
      <Stack.Screen name="filters" options={{ title: "Filters" }} />
      <Stack.Screen name="sorting-filtering" options={{ title: "Sort & Filter" }} />
      <Stack.Screen name="[tripId]" options={{ title: "Trip Details" }} />
      <Stack.Screen name="planner" options={{ title: "Trip Planner" }} />
      <Stack.Screen name="create-trip" options={{ title: "Create New Trip" }} />
      <Stack.Screen name="activity-editor" options={{ title: "Activity Editor" }} />
      <Stack.Screen name="create-activity" options={{ title: "Create Activity" }} />
      <Stack.Screen name="budget-dashboard" options={{ title: "Budget Dashboard" }} />
      <Stack.Screen name="budget-breakdown" options={{ title: "Budget Breakdown" }} />
      <Stack.Screen name="trip-overview" options={{ title: "Trip Overview" }} />
      <Stack.Screen name="trip-itinerary" options={{ title: "Daily Itinerary" }} />
      <Stack.Screen name="ai-optimize" options={{ title: "AI Optimize Itinerary" }} />
      <Stack.Screen name="invite-collaboration" options={{ title: "Invite & Collaborate" }} />
      <Stack.Screen name="trip-reviews" options={{ title: "Reviews & Ratings" }} />
      <Stack.Screen name="demo-plan" options={{ headerShown: false }} />
      <Stack.Screen name="generate-trip" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="booking-options" options={{ title: "Booking Options" }} />
      <Stack.Screen name="booking-redirect" options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="trip-album" options={{ title: 'Trip Album' }} />
      <Stack.Screen name="trip-story" options={{ title: 'Trip Recap' }} />
      <Stack.Screen name="trip-compare" options={{ title: 'Compare Bundles' }} />
      <Stack.Screen name="packing-list" options={{ headerShown: false, title: 'Packing List' }} />
      <Stack.Screen name="route-plan" options={{ headerShown: false, title: 'Door-to-Door Route' }} />
      <Stack.Screen name="auth-wall" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="reality-check" options={{ headerShown: false }} />
      <Stack.Screen name="generating" options={{ headerShown: false }} />
      <Stack.Screen name="trip-filters" options={{ headerShown: false }} />
      <Stack.Screen name="detecting" options={{ headerShown: false }} />
      <Stack.Screen name="trip-results"    options={{ headerShown: false }} />
      <Stack.Screen name="location-confirm" options={{ headerShown: false }} />
      <Stack.Screen name="trip-detail-view" options={{ headerShown: false }} />
    </Stack>
  );
}
