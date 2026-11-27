export interface ProfileSection {
  id: string;
  category: string;
  source: string;
  text: string;
  keywords: string[];
  url?: string;
  title?: string;
}

export interface ProfileData {
  profile: Record<string, unknown>;
  sections: ProfileSection[];
}

export interface RetrievedSection {
  section: ProfileSection;
  score: number;
}
