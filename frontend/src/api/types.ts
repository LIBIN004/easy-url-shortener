export interface ShortUrlItem {
  id: number;
  original_url: string;
  short_code: string;
  short_url: string;
  created_at: string;
  click_count: number;
}

export interface ClickPoint {
  date: string;
  clicks: number;
}

export interface Analytics {
  id: number;
  original_url: string;
  short_code: string;
  short_url: string;
  created_at: string;
  click_count: number;
  last_accessed_at: string | null;
  clicks_by_day: ClickPoint[];
}

export interface StatsPoint {
  date: string;
  clicks: number;
  creations: number;
}

export interface StatsResponse {
  points: StatsPoint[];
}
