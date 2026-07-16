import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  email: string;
  role: 'student' | 'admin';
  nickname: string;
}

export interface Grade {
  id: number;
  name: string;
}

export interface Subject {
  id: number;
  name: string;
}

export interface Version {
  id: number;
  name: string;
}

export interface Unit {
  id: number;
  name: string;
  order_num: number;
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
}

export interface WrongWord {
  id: number;
  user_id: number;
  word_id: number;
  unit_id: number;
  word: string;
  phonetic?: string;
  meaning?: string;
  unit_name?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  userSettings: {
    grade_id?: number;
    grade_name?: string;
    subject_id?: number;
    subject_name?: string;
    version_id?: number;
    version_name?: string;
    subject_version_map: Record<number, { version_id: number; version_name: string }>;
    interval_seconds: number;
  };
  settings: {
    default_read_times: number;
    default_interval_seconds: number;
  };
  currentGrade: Grade | null;
  currentSubject: Subject | null;
  grades: Grade[];
  subjects: Subject[];
  units: Unit[];
  words: Word[];
  wrongWords: WrongWord[];
  isDictating: boolean;
  currentDictateIndex: number;
  dictateMode: 'sequence' | 'random';
  dictateWords: Word[];
  showContent: boolean;
  countdown: number;

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setUserSettings: (settings: Partial<AppState['userSettings']>) => void;
  updateUserSettings: (settings: Partial<AppState['userSettings']>) => void;
  setSettings: (settings: Partial<AppState['settings']>) => void;
  setCurrentGrade: (grade: Grade | null) => void;
  setCurrentSubject: (subject: Subject | null) => void;
  setGrades: (grades: Grade[]) => void;
  setSubjects: (subjects: Subject[]) => void;
  setUnits: (units: Unit[]) => void;
  setWords: (words: Word[]) => void;
  setWrongWords: (wrongWords: WrongWord[]) => void;
  setIsDictating: (isDictating: boolean) => void;
  setCurrentDictateIndex: (index: number) => void;
  setDictateMode: (mode: 'sequence' | 'random') => void;
  setDictateWords: (words: Word[]) => void;
  setShowContent: (show: boolean) => void;
  setCountdown: (countdown: number) => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      userSettings: {
        interval_seconds: 5,
        subject_version_map: {},
      },
      settings: {
        default_read_times: 3,
        default_interval_seconds: 5,
      },
      currentGrade: null,
      currentSubject: null,
      grades: [],
      subjects: [],
      units: [],
      words: [],
      wrongWords: [],
      isDictating: false,
      currentDictateIndex: 0,
      dictateMode: 'sequence',
      dictateWords: [],
      showContent: true,
      countdown: 0,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setUserSettings: (newSettings) =>
        set((state) => ({
          userSettings: { ...state.userSettings, ...newSettings },
        })),
      updateUserSettings: (newSettings) =>
        set((state) => ({
          userSettings: { ...state.userSettings, ...newSettings },
        })),
      setSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      setCurrentGrade: (grade) => set({ currentGrade: grade }),
      setCurrentSubject: (subject) => set({ currentSubject: subject }),
      setGrades: (grades) => set({ grades }),
      setSubjects: (subjects) => set({ subjects }),
      setUnits: (units) => set({ units }),
      setWords: (words) => set({ words }),
      setWrongWords: (wrongWords) => set({ wrongWords }),
      setIsDictating: (isDictating) => set({ isDictating }),
      setCurrentDictateIndex: (index) => set({ currentDictateIndex: index }),
      setDictateMode: (mode) => set({ dictateMode: mode }),
      setDictateWords: (words) => set({ dictateWords: words }),
      setShowContent: (show) => set({ showContent: show }),
      setCountdown: (countdown) => set({ countdown }),
      logout: () =>
        set({
          user: null,
          token: null,
          currentGrade: null,
          currentSubject: null,
          units: [],
          words: [],
        }),
    }),
    {
      name: 'listening-player-storage',
    }
  )
);