CREATE TABLE IF NOT EXISTS user_privacy_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  public_profile boolean NOT NULL DEFAULT true,
  show_travel_stats boolean NOT NULL DEFAULT true,
  show_email_address boolean NOT NULL DEFAULT false,
  private_account boolean NOT NULL DEFAULT false,
  hide_like_count boolean NOT NULL DEFAULT false,
  show_activity_status boolean NOT NULL DEFAULT true,
  share_location_in_posts boolean NOT NULL DEFAULT true,
  show_in_discover boolean NOT NULL DEFAULT true,
  share_travel_preferences boolean NOT NULL DEFAULT true,
  show_in_search_results boolean NOT NULL DEFAULT true,
  personalized_ads boolean NOT NULL DEFAULT true,
  analytics_insights boolean NOT NULL DEFAULT true,
  location_services boolean NOT NULL DEFAULT true,
  personalized_recommendations boolean NOT NULL DEFAULT true,
  ai_personalization boolean NOT NULL DEFAULT true,
  behavioral_tracking boolean NOT NULL DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_privacy_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner" ON user_privacy_settings FOR ALL USING (auth.uid() = user_id);
