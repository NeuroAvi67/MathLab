import { StudentTextbookProgress, TutorMessage } from '../math/types';

const STORAGE_KEY = 'mathematics_lab_textbook_progress_v3';

export function createEmptyTextbookProgress(): StudentTextbookProgress {
  return {
    completedQuestionIds: [],
    completedChapterIds: [],
    bookmarkedQuestionIds: [],
    revisionMarkedQuestionIds: [],
    understoodConceptIds: [],
    repeatedIncorrectCounts: {},
    personalNotes: {},
    tutorThreads: {},
  };
}

export function loadTextbookProgress(): StudentTextbookProgress {
  if (typeof window === 'undefined') return createEmptyTextbookProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyTextbookProgress();
    const parsed = JSON.parse(raw) as Partial<StudentTextbookProgress>;
    return {
      completedQuestionIds: Array.isArray(parsed.completedQuestionIds)
        ? parsed.completedQuestionIds
        : [],
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      bookmarkedQuestionIds: Array.isArray(parsed.bookmarkedQuestionIds)
        ? parsed.bookmarkedQuestionIds
        : [],
      revisionMarkedQuestionIds: Array.isArray(parsed.revisionMarkedQuestionIds)
        ? parsed.revisionMarkedQuestionIds
        : [],
      understoodConceptIds: Array.isArray(parsed.understoodConceptIds)
        ? parsed.understoodConceptIds
        : [],
      repeatedIncorrectCounts:
        parsed.repeatedIncorrectCounts && typeof parsed.repeatedIncorrectCounts === 'object'
          ? parsed.repeatedIncorrectCounts
          : {},
      personalNotes:
        parsed.personalNotes && typeof parsed.personalNotes === 'object'
          ? parsed.personalNotes
          : {},
      tutorThreads:
        parsed.tutorThreads && typeof parsed.tutorThreads === 'object'
          ? parsed.tutorThreads
          : {},
    };
  } catch {
    return createEmptyTextbookProgress();
  }
}

export function saveTextbookProgress(state: StudentTextbookProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function toggleBookmarkedQuestion(
  state: StudentTextbookProgress,
  questionId: string
): StudentTextbookProgress {
  return {
    ...state,
    bookmarkedQuestionIds: toggleId(state.bookmarkedQuestionIds, questionId),
  };
}

export function toggleRevisionMarkedQuestion(
  state: StudentTextbookProgress,
  questionId: string
): StudentTextbookProgress {
  return {
    ...state,
    revisionMarkedQuestionIds: toggleId(state.revisionMarkedQuestionIds, questionId),
  };
}

export function toggleCompletedQuestion(
  state: StudentTextbookProgress,
  questionId: string
): StudentTextbookProgress {
  return {
    ...state,
    completedQuestionIds: toggleId(state.completedQuestionIds, questionId),
  };
}

export function toggleCompletedChapter(
  state: StudentTextbookProgress,
  chapterId: string
): StudentTextbookProgress {
  return {
    ...state,
    completedChapterIds: toggleId(state.completedChapterIds, chapterId),
  };
}

export function toggleUnderstoodConcept(
  state: StudentTextbookProgress,
  conceptId: string
): StudentTextbookProgress {
  return {
    ...state,
    understoodConceptIds: toggleId(state.understoodConceptIds, conceptId),
  };
}

export function incrementRepeatedIncorrect(
  state: StudentTextbookProgress,
  questionId: string
): StudentTextbookProgress {
  const current = state.repeatedIncorrectCounts[questionId] ?? 0;
  return {
    ...state,
    repeatedIncorrectCounts: {
      ...state.repeatedIncorrectCounts,
      [questionId]: current + 1,
    },
  };
}

export function setPersonalQuestionNote(
  state: StudentTextbookProgress,
  questionId: string,
  note: string
): StudentTextbookProgress {
  return {
    ...state,
    personalNotes: {
      ...state.personalNotes,
      [questionId]: note,
    },
  };
}

export function appendTutorMessage(
  state: StudentTextbookProgress,
  questionId: string,
  message: TutorMessage
): StudentTextbookProgress {
  const existing = state.tutorThreads[questionId] ?? [];
  return {
    ...state,
    tutorThreads: {
      ...state.tutorThreads,
      [questionId]: [...existing, message].slice(-30),
    },
  };
}

export function clearTutorThread(
  state: StudentTextbookProgress,
  questionId: string
): StudentTextbookProgress {
  const next = { ...state.tutorThreads };
  delete next[questionId];
  return {
    ...state,
    tutorThreads: next,
  };
}
