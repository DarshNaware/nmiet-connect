import type {
  FeedbackSubmission,
  LectureRecord,
  TriBreakdown,
  DepartmentSummary,
  TeacherRecord,
} from '../types';

export interface PercentageBreakdown {
  yesPct: number;
  partiallyPct: number;
  noPct: number;
  total: number;
}

export function computeTriPercentages(b: TriBreakdown): PercentageBreakdown {
  const total = b.yes + b.partially + b.no;
  if (total <= 0) {
    return { yesPct: 0, partiallyPct: 0, noPct: 0, total: 0 };
  }
  const yesPct = Math.round((b.yes / total) * 100);
  const partiallyPct = Math.round((b.partially / total) * 100);
  const noPct = Math.max(0, 100 - yesPct - partiallyPct);
  return { yesPct, partiallyPct, noPct, total };
}

export function computeWeightedAverage(values: Array<{ value: number; weight: number }>): number {
  const totalWeight = values.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) return 0;
  const weightedSum = values.reduce((sum, item) => sum + item.value * item.weight, 0);
  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

export function computeRatingAverage(distribution: [number, number, number, number, number]): number {
  const total = distribution.reduce((sum, count) => sum + count, 0);
  if (total <= 0) return 0;
  const scoreSum = distribution.reduce((sum, count, idx) => sum + count * (idx + 1), 0);
  return Math.round((scoreSum / total) * 100) / 100;
}

export function applyFeedbackToLecture(
  lecture: LectureRecord,
  submission: FeedbackSubmission
): LectureRecord {
  const prevCount = lecture.feedbackCount;
  const nextCount = prevCount + 1;
  const nextAvgUnderstanding = Math.round(
    (lecture.avgUnderstanding * prevCount + submission.understanding) / nextCount
  );

  const nextDist: [number, number, number, number, number] = [...lecture.ratingDistribution];
  const starIdx = Math.min(4, Math.max(0, submission.rating - 1));
  nextDist[starIdx] += 1;

  const incrementTri = (tri: TriBreakdown, ans: FeedbackSubmission['clarity']): TriBreakdown => ({
    yes: tri.yes + (ans === 'Yes' ? 1 : 0),
    partially: tri.partially + (ans === 'Partially' ? 1 : 0),
    no: tri.no + (ans === 'No' ? 1 : 0),
  });

  const cleanSuggestion = submission.suggestion.trim();
  const nextSuggestions = cleanSuggestion
    ? [cleanSuggestion, ...lecture.suggestions]
    : lecture.suggestions;

  return {
    ...lecture,
    feedbackCount: nextCount,
    attendedCount:
      submission.verificationMethod !== 'none' && !lecture.studentAttended
        ? Math.min(lecture.enrolledCount, lecture.attendedCount + 1)
        : lecture.attendedCount,
    avgUnderstanding: nextAvgUnderstanding,
    ratingDistribution: nextDist,
    avgRating: computeRatingAverage(nextDist),
    clarity: incrementTri(lecture.clarity, submission.clarity),
    engagement: incrementTri(lecture.engagement, submission.engagement),
    relevance: incrementTri(lecture.relevance, submission.relevance),
    suggestions: nextSuggestions,
    studentAttended: submission.verificationMethod !== 'none' ? true : lecture.studentAttended,
    studentFeedbackSubmitted: true,
  };
}

export interface FeedbackValidationErrors {
  understanding?: string;
  rating?: string;
  clarity?: string;
  engagement?: string;
  relevance?: string;
}

export function validateFeedbackDraft(draft: {
  understanding: number;
  rating: number;
  clarity: string;
  engagement: string;
  relevance: string;
}): FeedbackValidationErrors {
  const errors: FeedbackValidationErrors = {};
  if (Number.isNaN(draft.understanding) || draft.understanding < 0 || draft.understanding > 100) {
    errors.understanding = 'Choose an understanding value between 0% and 100%.';
  }
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) {
    errors.rating = 'Please select an overall rating from 1 to 5 stars.';
  }
  if (!['Yes', 'Partially', 'No'].includes(draft.clarity)) {
    errors.clarity = 'Please answer whether concepts were explained clearly.';
  }
  if (!['Yes', 'Partially', 'No'].includes(draft.engagement)) {
    errors.engagement = 'Please answer whether the lecture was interactive.';
  }
  if (!['Yes', 'Partially', 'No'].includes(draft.relevance)) {
    errors.relevance = 'Please answer whether the topic was relevant.';
  }
  return errors;
}

export function filterTeachers(
  teachers: TeacherRecord[],
  query: string,
  statusFilter: string
): TeacherRecord[] {
  const q = query.trim().toLowerCase();
  return teachers.filter((t) => {
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    if (!matchesStatus) return false;
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.subjects.some((s) => s.toLowerCase().includes(q)) ||
      t.divisions.some((d) => d.toLowerCase().includes(q))
    );
  });
}

export function computeInstitutionRollup(departments: DepartmentSummary[]) {
  const totalStudents = departments.reduce((s, d) => s + d.students, 0);
  const totalTeachers = departments.reduce((s, d) => s + d.teachers, 0);
  const totalDivisions = departments.reduce((s, d) => s + d.divisions, 0);
  const openActions = departments.reduce((s, d) => s + d.openActions, 0);
  const attendanceRate = computeWeightedAverage(
    departments.map((d) => ({ value: d.attendanceRate, weight: d.students }))
  );
  const feedbackParticipation = computeWeightedAverage(
    departments.map((d) => ({ value: d.feedbackParticipation, weight: d.students }))
  );
  const avgUnderstanding = computeWeightedAverage(
    departments.map((d) => ({ value: d.avgUnderstanding, weight: d.students }))
  );
  return {
    totalStudents,
    totalTeachers,
    totalDepartments: departments.length,
    totalDivisions,
    openActions,
    attendanceRate,
    feedbackParticipation,
    avgUnderstanding,
  };
}

export function formatCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvDocument(headers: string[], rows: Array<Array<string | number | boolean>>): string {
  const headerLine = headers.map(formatCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(formatCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export function isValidInstitutionalEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
