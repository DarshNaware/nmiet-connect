import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTriPercentages,
  computeRatingAverage,
  applyFeedbackToLecture,
  validateFeedbackDraft,
  filterTeachers,
  computeInstitutionRollup,
  buildCsvDocument,
  isValidInstitutionalEmail,
} from './analytics';
import { createInitialState } from '../data/seedData';

test('computeTriPercentages sums cleanly to 100%', () => {
  const result = computeTriPercentages({ yes: 40, partially: 11, no: 3 });
  assert.equal(result.total, 54);
  assert.equal(result.yesPct + result.partiallyPct + result.noPct, 100);
  assert.equal(result.yesPct, 74);
});

test('computeTriPercentages handles zero responses safely', () => {
  const result = computeTriPercentages({ yes: 0, partially: 0, no: 0 });
  assert.deepEqual(result, { yesPct: 0, partiallyPct: 0, noPct: 0, total: 0 });
});

test('computeRatingAverage calculates weighted mean from star counts', () => {
  assert.equal(computeRatingAverage([0, 0, 0, 10, 10]), 4.5);
  assert.equal(computeRatingAverage([0, 0, 0, 0, 0]), 0);
});

test('applyFeedbackToLecture increments aggregate counts without storing student identity', () => {
  const state = createInitialState();
  const lecture = state.lectures[0];
  const updated = applyFeedbackToLecture(lecture, {
    lectureId: lecture.id,
    understanding: 95,
    rating: 5,
    clarity: 'Yes',
    engagement: 'Yes',
    relevance: 'Yes',
    suggestion: 'Clear worked example please.',
    submittedAt: '10:45 AM',
    verificationMethod: 'camera_challenge',
    challengeCode: lecture.challengeCode,
  });

  assert.equal(updated.feedbackCount, lecture.feedbackCount + 1);
  assert.equal(updated.attendedCount, lecture.attendedCount + 1);
  assert.equal(updated.clarity.yes, lecture.clarity.yes + 1);
  assert.equal(updated.suggestions[0], 'Clear worked example please.');
  assert.equal(updated.studentFeedbackSubmitted, true);
  assert.equal(updated.studentAttended, true);
});

test('validateFeedbackDraft rejects incomplete entries and accepts valid input', () => {
  const invalid = validateFeedbackDraft({
    understanding: 120,
    rating: 0,
    clarity: '',
    engagement: 'Yes',
    relevance: 'Maybe',
  });
  assert.ok(invalid.understanding);
  assert.ok(invalid.rating);
  assert.ok(invalid.clarity);
  assert.ok(invalid.relevance);
  assert.equal(invalid.engagement, undefined);

  const valid = validateFeedbackDraft({
    understanding: 80,
    rating: 4,
    clarity: 'Yes',
    engagement: 'Partially',
    relevance: 'Yes',
  });
  assert.deepEqual(valid, {});
});

test('filterTeachers narrows by query and status', () => {
  const { teachers } = createInitialState();
  assert.equal(filterTeachers(teachers, 'snehal', 'All').length, 1);
  assert.equal(filterTeachers(teachers, '', 'Pending Invite').length, 1);
  assert.equal(filterTeachers(teachers, 'machine learning', 'Active').length, 1);
});

test('computeInstitutionRollup computes weighted institutional metrics', () => {
  const { departments } = createInitialState();
  const rollup = computeInstitutionRollup(departments);
  assert.equal(rollup.totalDepartments, 5);
  assert.equal(rollup.totalStudents, 2020);
  assert.ok(rollup.attendanceRate > 80 && rollup.attendanceRate < 90);
  assert.ok(rollup.avgUnderstanding > 75 && rollup.avgUnderstanding < 85);
});

test('buildCsvDocument escapes commas and quotes properly', () => {
  const csv = buildCsvDocument(['Name', 'Notes'], [['CE-A, Div 1', 'Said "clear"']]);
  assert.equal(csv, 'Name,Notes\n"CE-A, Div 1","Said ""clear"""');
});

test('isValidInstitutionalEmail validates basic email formats', () => {
  assert.equal(isValidInstitutionalEmail('faculty@demo.nmiet.edu.in'), true);
  assert.equal(isValidInstitutionalEmail('invalid-email'), false);
});
