export interface Profile {
  id: string;
  email: string;
  credits: number;
  role: string;
  created_at: string;
}

export interface VinReport {
  vin: string;
  data: VinReportData;
  created_at: string;
}

export interface VinReportData {
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  engine: string;
  transmission: string;
  drivetrain: string;
  fuel_type: string;
  mileage: number;
  title_records: TitleRecord[];
  accident_records: AccidentRecord[];
  recall_records: RecallRecord[];
  overall_score: number;
}

export interface TitleRecord {
  date: string;
  state: string;
  odometer: number;
  title_type: string;
}

export interface AccidentRecord {
  date: string;
  severity: string;
  description: string;
  location: string;
}

export interface RecallRecord {
  date: string;
  component: string;
  description: string;
  remedy: string;
}

export interface UserUnlock {
  id: string;
  user_id: string;
  vin: string;
  unlocked_at: string;
  vin_reports?: VinReport;
}

export interface AdminStats {
  totalUsers: number;
  totalReports: number;
  recentSearches: {
    vin: string;
    user_email: string;
    unlocked_at: string;
  }[];
}
