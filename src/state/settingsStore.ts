import { ClassLevel, ExamQuestionFormat } from '../math/types';

export type ThemeMode = 'dark' | 'light';
export type AccentColorId = 'blue' | 'cyan' | 'violet' | 'emerald';
export type LearningStyleId = 'visual' | 'step-by-step' | 'challenge';
export type DashboardLayoutId = 'standard' | 'compact';
export type AnimationIntensityId = 'full' | 'reduced';
export type LanguagePreferenceId = 'english' | 'bilingual-hinglish';

export interface UserCustomizationSettings {
  theme: ThemeMode;
  accentColor: AccentColorId;
  learningStyle: LearningStyleId;
  dashboardLayout: DashboardLayoutId;
  learningDifficulty: 'foundation' | 'intermediate' | 'challenge';
  explanationDepth: 'simple' | 'visual' | 'deep';
  animationIntensity: AnimationIntensityId;
  soundEffects: boolean;
  language: LanguagePreferenceId;
  questionDisplayCompact: boolean;
  defaultExamDurationMinutes: number;
  preferredQuestionFormats: ExamQuestionFormat[];
  dailyXpGoal: number;
  dailyQuestionGoal: number;
  defaultClass: ClassLevel;
}

const SETTINGS_STORAGE_KEY = 'mathematics_lab_settings_v2';

export function createDefaultSettings(): UserCustomizationSettings {
  return {
    theme: 'dark',
    accentColor: 'blue',
    learningStyle: 'visual',
    dashboardLayout: 'standard',
    learningDifficulty: 'intermediate',
    explanationDepth: 'visual',
    animationIntensity: 'full',
    soundEffects: false,
    language: 'english',
    questionDisplayCompact: false,
    defaultExamDurationMinutes: 30,
    preferredQuestionFormats: [
      'mcq',
      'very-short',
      'short-answer',
      'word-problem',
      'assertion-reason',
    ],
    dailyXpGoal: 100,
    dailyQuestionGoal: 8,
    defaultClass: 7,
  };
}

export function loadSettings(): UserCustomizationSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultSettings();
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return createDefaultSettings();
    return { ...createDefaultSettings(), ...JSON.parse(raw) };
  } catch {
    return createDefaultSettings();
  }
}

export function saveSettings(settings: UserCustomizationSettings): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function applyThemeToDocument(settings: UserCustomizationSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (settings.theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.setAttribute('data-accent', settings.accentColor);
}
