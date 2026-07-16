export interface User {
  id: number;
  email: string;
  password: string;
  role: 'student' | 'admin';
  nickname: string;
  name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Grade {
  id: number;
  name: string;
  order_num: number;
  created_at: Date;
}

export interface Subject {
  id: number;
  name: string;
  grade_id?: number;
  order_num: number;
  created_at: Date;
}

export interface Version {
  id: number;
  name: string;
  grade_id?: number;
  subject_id?: number;
  order_num: number;
  created_at: Date;
}

export interface Unit {
  id: number;
  name: string;
  grade_id?: number;
  subject_id?: number;
  version_id?: number;
  order_num: number;
  word_count?: number;
  created_at: Date;
}

export interface CustomDirectory {
  id: number;
  name: string;
  description?: string;
  unit_id: number;
  grade_id?: number;
  subject_id?: number;
  version_id?: number;
  order_num: number;
  created_at: Date;
}

export interface Word {
  id: number;
  word: string;
  phonetic?: string;
  meaning?: string;
  unit_id: number;
  directory_id?: number;
  grade_id: number;
  subject_id: number;
  version_id?: number;
  order_num: number;
  created_at: Date;
}

export interface WrongWord {
  id: number;
  user_id: number;
  word_id: number;
  unit_id: number;
  added_at: Date;
}

export interface Setting {
  id: number;
  default_read_times: number;
  default_interval_seconds: number;
  updated_at: Date;
}

export interface UserSetting {
  id: number;
  user_id: number;
  grade_id?: number;
  subject_id?: number;
  interval_seconds: number;
  updated_at: Date;
}

export interface Statistics {
  total_grades: number;
  total_subjects: number;
  total_versions: number;
  total_units: number;
  total_words: number;
}

export interface LoginRequest {
  name: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
}

export interface WordCreateRequest {
  word: string;
  phonetic?: string;
  meaning?: string;
  group_words?: string;
  unit_id: number;
  directory_id?: number;
  grade_id: number;
  subject_id: number;
  version_id?: number;
}

export interface WordUpdateRequest {
  word?: string;
  phonetic?: string;
  meaning?: string;
}

export interface UserSettingsUpdateRequest {
  grade_id?: number;
  subject_id?: number;
  interval_seconds?: number;
  subject_version_map?: Record<number, { version_id: number; version_name: string }>;
}

export interface SettingsUpdateRequest {
  default_read_times?: number;
  default_interval_seconds?: number;
}