const BASE_URL = '/api';

export interface Grade {
  id: number;
  name: string;
  order_num: number;
}

export interface Subject {
  id: number;
  name: string;
  order_num: number;
}

export interface Version {
  id: number;
  name: string;
  order_num: number;
}

export interface CustomDirectory {
  id: number;
  name: string;
  description?: string;
  unit_id: number;
  order_num: number;
  word_count?: number;
}

export interface Unit {
  id: number;
  name: string;
  order_num: number;
  word_count?: number;
}

export interface Word {
  id: number;
  word: string;
  phonetic?: string;
  meaning?: string;
  group_words?: string;
  unit_id: number;
  directory_id?: number;
  grade_id: number;
  subject_id: number;
  version_id?: number;
  order_num: number;
}

export interface WrongWord {
  id: number;
  user_id: number;
  word_id: number;
  unit_id: number;
  grade_name?: string;
  unit_name?: string;
  word: Word;
}

export interface User {
  id: number;
  email: string;
  role: 'student' | 'admin';
  name?: string;
  nickname: string;
  grade_id?: number;
  subject_version_map?: Record<string, string>;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
}

export interface RegisterResponse {
  success: boolean;
  message?: string;
}

export interface Settings {
  id: number;
  default_read_times: number;
  default_interval_seconds: number;
}

export interface UserSettings {
  id: number;
  user_id: number;
  grade_id?: number;
  subject_id?: number;
  interval_seconds: number;
  subject_version_map?: Record<string, string>;
}

export interface Statistics {
  total_grades: number;
  total_subjects: number;
  total_versions: number;
  total_units: number;
  total_words: number;
}

export async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<{ success: boolean; message?: string; data?: T }> {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: 'Bearer ' + token }),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  return response.json();
}

export const authApi = {
  login: (name: string, password: string) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name, password }),
    }),
  register: (email: string, password: string, name: string) =>
    request<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const materialsApi = {
  getGrades: () => request<Grade[]>('/materials/grades'),
  createGrade: (data: { name: string }) =>
    request('/materials/grades', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateGrade: (id: number, data: { name: string }) =>
    request(`/materials/grades/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteGrade: (id: number) => request(`/materials/grades/${id}`, { method: 'DELETE' }),
  getSubjects: () => request<Subject[]>('/materials/subjects'),
  createSubject: (data: { name: string }) =>
    request('/materials/subjects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateSubject: (id: number, data: { name: string }) =>
    request(`/materials/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteSubject: (id: number) => request(`/materials/subjects/${id}`, { method: 'DELETE' }),
  getVersions: () => request<Version[]>('/materials/versions'),
  createVersion: (data: { name: string }) =>
    request('/materials/versions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateVersion: (id: number, data: { name: string }) =>
    request(`/materials/versions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteVersion: (id: number) => request(`/materials/versions/${id}`, { method: 'DELETE' }),
  getUnits: (subjectId?: number, versionId?: number, includeEmpty?: boolean, gradeId?: number) => {
    let url = '/materials/units';
    const params: string[] = [];
    if (gradeId) params.push(`gradeId=${gradeId}`);
    if (subjectId) params.push(`subjectId=${subjectId}`);
    if (versionId) params.push(`versionId=${versionId}`);
    if (includeEmpty) params.push('includeEmpty=true');
    if (params.length > 0) url += '?' + params.join('&');
    return request<Unit[]>(url);
  },
  createUnit: (data: { name: string }) =>
    request('/materials/units', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateUnit: (id: number, data: { name: string }) =>
    request(`/materials/units/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteUnit: (id: number) => request(`/materials/units/${id}`, { method: 'DELETE' }),
  getCustomDirectories: (gradeId?: number, subjectId?: number, versionId?: number) => {
    let url = '/materials/custom-directories';
    const params: string[] = [];
    if (gradeId) params.push(`gradeId=${gradeId}`);
    if (subjectId) params.push(`subjectId=${subjectId}`);
    if (versionId) params.push(`versionId=${versionId}`);
    if (params.length > 0) url += '?' + params.join('&');
    return request<CustomDirectory[]>(url);
  },
  createCustomDirectory: (data: { name: string; description?: string; unit_id: number }) =>
    request('/materials/custom-directories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCustomDirectory: (id: number, data: { name?: string; description?: string }) =>
    request(`/materials/custom-directories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteCustomDirectory: (id: number) => request(`/materials/custom-directories/${id}`, { method: 'DELETE' }),
  getWords: (unitId: number, directoryId?: number, gradeId?: number, subjectId?: number, versionId?: number) => {
    let url = `/materials/words/${unitId}`;
    const params: string[] = [];
    if (directoryId) params.push(`directoryId=${directoryId}`);
    if (gradeId) params.push(`gradeId=${gradeId}`);
    if (subjectId) params.push(`subjectId=${subjectId}`);
    if (versionId) params.push(`versionId=${versionId}`);
    if (params.length > 0) url += '?' + params.join('&');
    return request<Word[]>(url);
  },
  createWord: (data: {
    word: string;
    phonetic?: string;
    meaning?: string;
    unit_id: number;
    directory_id?: number;
    grade_id: number;
    subject_id: number;
    version_id?: number;
  }) =>
    request('/materials/words', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateWord: (id: number, data: { word?: string; phonetic?: string; meaning?: string }) =>
    request(`/materials/words/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteWord: (id: number) => request(`/materials/words/${id}`, { method: 'DELETE' }),
  batchDeleteWords: (ids: number[]) =>
    request('/materials/words/batch-delete', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),
  batchImportWords: (items: any[]) =>
    request('/materials/words/batch', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
};

export const wrongWordsApi = {
  getWrongWords: () => request<WrongWord[]>('/wrong-words'),
  addWrongWord: (word_id: number, unit_id: number) =>
    request('/wrong-words', {
      method: 'POST',
      body: JSON.stringify({ word_id, unit_id }),
    }),
  deleteWrongWord: (id: number) => request(`/wrong-words/${id}`, { method: 'DELETE' }),
  removeWrongWord: (wordId: number) => request(`/wrong-words/word/${wordId}`, { method: 'DELETE' }),
  clearWrongWords: () => request('/wrong-words', { method: 'DELETE' }),
};

export const settingsApi = {
  getSettings: () => request<Settings>('/settings'),
  updateSettings: (data: { default_read_times?: number; default_interval_seconds?: number }) =>
    request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  getUserSettings: () => request<UserSettings>('/settings/user'),
  updateUserSettings: (data: { grade_id?: number; subject_id?: number; interval_seconds?: number; subject_version_map?: Record<string, string> }) =>
    request('/settings/user', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export const statisticsApi = {
  getStatistics: () => request<Statistics>('/statistics'),
};