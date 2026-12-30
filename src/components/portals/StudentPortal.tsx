import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  CalendarDays,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  Star,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  History,
  BellRing,
  LayoutDashboard,
} from 'lucide-react';
import type { FeedbackSubmission, LectureRecord, PlatformState, TriAnswer } from '../../types';
import { DEMO_PROFILES } from '../../data/seedData';
import { validateFeedbackDraft } from '../../utils/analytics';
import {
  Button,
  DataTableWrap,
  EmptyState,
  MetricBlock,
  PageHeader,
  Panel,
  StatusText,
  Td,
  Th,
} from '../ui/Primitives';
import { AttendanceRing } from '../ui/SvgCharts';
import type { NavItem } from '../layout/AppShell';

export const STUDENT_NAV: NavItem[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timetable', label: 'Today’s Timetable', icon: CalendarDays },
  { id: 'feedback', label: 'Lecture Feedback', icon: MessageSquareText },
  { id: 'verify', label: 'Attendance Verify', icon: UserCheck },
  { id: 'history', label: 'Attendance History', icon: History },
];

type VerificationState = 'idle' | 'captured' | 'manual_ready';

export function StudentPortal({
  activePage,
  onNavigate,
  state,
  searchQuery,
  onSubmitFeedback,
  onVerifyAttendanceOnly,
  onToast,
}: {
  activePage: string;
  onNavigate: (id: string) => void;
  state: PlatformState;
  searchQuery: string;
  onSubmitFeedback: (submission: FeedbackSubmission) => void;
  onVerifyAttendanceOnly: (lectureId: string, method: 'camera_challenge' | 'manual_fallback') => void;
  onToast: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}) {
  const profile = DEMO_PROFILES.student;
  const studentLectures = useMemo(() => {
    const parseTime = (t: string) => {
      const [hm, mer] = t.split(' ');
      const [hRaw, m] = hm.split(':').map(Number);
      const h = mer === 'PM' && hRaw !== 12 ? hRaw + 12 : mer === 'AM' && hRaw === 12 ? 0 : hRaw;
      return h * 60 + m;
    };
    return state.lectures
      .filter((l) => l.division === 'TE-CE-A' && l.date === '24 Dec 2026')
      .sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime));
  }, [state.lectures]);

  const activeLecture = studentLectures.find((l) => l.status === 'Active') ?? studentLectures[0];
  const pendingFeedbackLectures = studentLectures.filter(
    (l) => (l.status === 'Active' || l.status === 'Completed') && !l.studentFeedbackSubmitted
  );

  const [selectedLectureId, setSelectedLectureId] = useState<string>(activeLecture?.id ?? '');
  const selectedLecture: LectureRecord | undefined =
    studentLectures.find((l) => l.id === selectedLectureId) ?? activeLecture;

  // Multi-step feedback state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [understanding, setUnderstanding] = useState<number>(75);
  const [rating, setRating] = useState<number>(0);
  const [clarity, setClarity] = useState<TriAnswer | ''>('');
  const [engagement, setEngagement] = useState<TriAnswer | ''>('');
  const [relevance, setRelevance] = useState<TriAnswer | ''>('');
  const [suggestion, setSuggestion] = useState<string>('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Attendance verification state (simulated camera)
  const [verifyMode, setVerifyMode] = useState<'camera' | 'manual'>('camera');
  const [captureState, setCaptureState] = useState<VerificationState>('idle');
  const [manualReason, setManualReason] = useState<string>('');
  const [lastSubmission, setLastSubmission] = useState<{
    lectureTitle: string;
    feedbackDone: boolean;
    attendanceDone: boolean;
    methodLabel: string;
  } | null>(null);

  const startFeedbackFor = (lectureId: string) => {
    setSelectedLectureId(lectureId);
    setStep(1);
    setUnderstanding(75);
    setRating(0);
    setClarity('');
    setEngagement('');
    setRelevance('');
    setSuggestion('');
    setFormErrors({});
    setCaptureState('idle');
    setVerifyMode('camera');
    setLastSubmission(null);
    onNavigate('feedback');
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (rating < 1 || rating > 5) {
        setFormErrors({ rating: 'Please select an overall rating between 1 and 5 stars.' });
        return;
      }
      setFormErrors({});
      setStep(2);
    } else if (step === 2) {
      const nextErr: Record<string, string> = {};
      if (!clarity) nextErr.clarity = 'Select Yes, Partially, or No.';
      if (!engagement) nextErr.engagement = 'Select Yes, Partially, or No.';
      if (!relevance) nextErr.relevance = 'Select Yes, Partially, or No.';
      if (Object.keys(nextErr).length > 0) {
        setFormErrors(nextErr);
        return;
      }
      setFormErrors({});
      setStep(3);
    }
  };

  const handleConfirmFeedback = (includeAttendance: boolean) => {
    if (!selectedLecture) return;
    const errors = validateFeedbackDraft({
      understanding,
      rating,
      clarity,
      engagement,
      relevance,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors as Record<string, string>);
      setStep(1);
      return;
    }

    const method = includeAttendance
      ? verifyMode === 'camera'
        ? 'camera_challenge'
        : 'manual_fallback'
      : 'none';

    onSubmitFeedback({
      lectureId: selectedLecture.id,
      understanding,
      rating,
      clarity: clarity as TriAnswer,
      engagement: engagement as TriAnswer,
      relevance: relevance as TriAnswer,
      suggestion,
      submittedAt: 'Just now',
      verificationMethod: method,
      challengeCode: selectedLecture.challengeCode,
    });

    setLastSubmission({
      lectureTitle: `${selectedLecture.code} · ${selectedLecture.subject}`,
      feedbackDone: true,
      attendanceDone: includeAttendance || Boolean(selectedLecture.studentAttended),
      methodLabel:
        method === 'camera_challenge'
          ? 'Simulated Classroom Capture'
          : method === 'manual_fallback'
          ? 'Manual Verification Request'
          : 'Previously Verified',
    });
    setStep(4);
  };

  const handleAttendanceOnlyVerify = () => {
    if (!selectedLecture) return;
    if (verifyMode === 'manual' && manualReason.trim().length < 8) {
      onToast('Reason required', 'Please enter at least a brief note for manual verification.', 'warning');
      return;
    }
    if (verifyMode === 'camera' && captureState !== 'captured') {
      onToast('Capture required', 'Click Capture Frame to simulate the classroom verification check.', 'warning');
      return;
    }
    const method = verifyMode === 'camera' ? 'camera_challenge' : 'manual_fallback';
    onVerifyAttendanceOnly(selectedLecture.id, method);
    setLastSubmission({
      lectureTitle: `${selectedLecture.code} · ${selectedLecture.subject}`,
      feedbackDone: Boolean(selectedLecture.studentFeedbackSubmitted),
      attendanceDone: true,
      methodLabel:
        method === 'camera_challenge' ? 'Simulated Classroom Capture' : 'Manual Attendance Fallback',
    });
    onToast('Attendance recorded', `${selectedLecture.subject} marked present for ${profile.name}.`, 'success');
  };

  const presentCount = state.attendanceHistory.filter((a) => a.status === 'Present').length;
  const totalHistory = state.attendanceHistory.length;
  const attendancePct = totalHistory > 0 ? (presentCount / totalHistory) * 100 : 0;

  const filteredHistory = state.attendanceHistory.filter((row) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      row.subject.toLowerCase().includes(q) ||
      row.code.toLowerCase().includes(q) ||
      row.status.toLowerCase().includes(q)
    );
  });

  if (activePage === 'feedback' && selectedLecture) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <PageHeader
          title="Lecture Feedback & Verification"
          subtitle={`${selectedLecture.code} · ${selectedLecture.subject} · ${selectedLecture.room} · ${selectedLecture.startTime}–${selectedLecture.endTime}`}
          actions={
            <Button variant="secondary" size="sm" onClick={() => onNavigate('overview')}>
              Back to Dashboard
            </Button>
          }
        />

        {/* Lecture switcher + privacy note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white border border-[#E2E8F0] rounded-lg">
          <div className="flex items-center gap-2 text-[12.5px] text-[#0F766E]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Your responses are de-identified before reaching faculty dashboards.</span>
          </div>
          <select
            aria-label="Select lecture for feedback"
            value={selectedLecture.id}
            onChange={(e) => startFeedbackFor(e.target.value)}
            className="h-8 px-2.5 text-[12.5px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#172B45]"
          >
            {studentLectures.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code} — {l.subject} ({l.studentFeedbackSubmitted ? 'Submitted' : l.status})
              </option>
            ))}
          </select>
        </div>

        {/* Progress Indicator */}
        {step < 4 ? (
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 1, label: '1. Understanding & Rating' },
              { id: 2, label: '2. Teaching Signals' },
              { id: 3, label: '3. Review & Submit' },
            ].map((s) => (
              <div
                key={s.id}
                className={`py-2 px-3 rounded-md border text-[12.5px] font-medium transition-colors ${
                  step === s.id
                    ? 'bg-white border-[#2563EB] text-[#2563EB]'
                    : step > s.id
                    ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#16A34A]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                {s.label}
              </div>
            ))}
          </div>
        ) : null}

        <Panel>
          {step === 1 ? (
            <div className="space-y-7">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="understanding-slider" className="text-[14.5px] font-semibold text-[#172B45]">
                    1. How much of today’s lecture did you understand?
                  </label>
                  <span className="text-[22px] font-semibold font-mono text-[#2563EB] tabular-nums">
                    {understanding}%
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-[#64748B]">
                  Drag the slider to reflect your actual comfort with “{selectedLecture.topic}”.
                </p>
                <div className="mt-4">
                  <input
                    id="understanding-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={understanding}
                    onChange={(e) => setUnderstanding(Number(e.target.value))}
                    className="nmiet-slider"
                    style={{
                      background: `linear-gradient(to right, #2563EB 0%, #2563EB ${understanding}%, #E2E8F0 ${understanding}%, #E2E8F0 100%)`,
                    }}
                  />
                  <div className="mt-2 flex justify-between text-[11.5px] text-[#64748B] tabular-nums font-mono">
                    <span>0% (Need recap)</span>
                    <span>50%</span>
                    <span>100% (Fully clear)</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#EEF2F6]">
                <div className="text-[14.5px] font-semibold text-[#172B45]">
                  2. How would you rate this lecture overall?
                </div>
                <p className="mt-1 text-[12.5px] text-[#64748B]">Select a rating from 1 (poor) to 5 (excellent).</p>
                <div className="mt-4 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Overall lecture rating">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = rating >= value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setRating(value);
                          setFormErrors((prev) => ({ ...prev, rating: '' }));
                        }}
                        aria-label={`Rate ${value} out of 5 stars`}
                        aria-checked={rating === value}
                        role="radio"
                        className={`h-11 px-3.5 rounded-md border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          rating === value
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#2563EB]'
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            active ? 'fill-[#D97706] text-[#D97706]' : 'text-[#94A3B8]'
                          }`}
                        />
                        <span className="text-[13px] font-medium tabular-nums">{value}</span>
                      </button>
                    );
                  })}
                  {rating > 0 ? (
                    <span className="ml-2 text-[12.5px] text-[#64748B]">
                      {['', 'Needs significant improvement', 'Below expectations', 'Satisfactory', 'Good clarity & pacing', 'Excellent session'][rating]}
                    </span>
                  ) : null}
                </div>
                {formErrors.rating ? (
                  <p className="mt-2 text-[12.5px] text-[#DC2626]">{formErrors.rating}</p>
                ) : null}
              </div>

              <div className="pt-4 border-t border-[#EEF2F6] flex justify-end">
                <Button variant="primary" onClick={handleNextStep}>
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-6">
              {[
                {
                  key: 'clarity',
                  prompt: '3. Did the teacher explain the concepts clearly?',
                  value: clarity,
                  onChange: (v: TriAnswer) => {
                    setClarity(v);
                    setFormErrors((p) => ({ ...p, clarity: '' }));
                  },
                },
                {
                  key: 'engagement',
                  prompt: '4. Was the lecture interactive and engaging?',
                  value: engagement,
                  onChange: (v: TriAnswer) => {
                    setEngagement(v);
                    setFormErrors((p) => ({ ...p, engagement: '' }));
                  },
                },
                {
                  key: 'relevance',
                  prompt: '5. Was the pace of the lecture comfortable to follow?',
                  value: relevance,
                  onChange: (v: TriAnswer) => {
                    setRelevance(v);
                    setFormErrors((p) => ({ ...p, relevance: '' }));
                  },
                },
              ].map((q, idx) => (
                <div key={q.key} className={idx > 0 ? 'pt-5 border-t border-[#EEF2F6]' : ''}>
                  <div className="text-[14.5px] font-semibold text-[#172B45]">{q.prompt}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(['Yes', 'Partially', 'No'] as TriAnswer[]).map((opt) => {
                      const active = q.value === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => q.onChange(opt)}
                          className={`min-w-[96px] h-10 px-4 rounded-md border text-[13px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2563EB] border-[#2563EB] text-white'
                              : 'bg-white border-[#CBD5E1] text-[#172B45] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {formErrors[q.key] ? (
                    <p className="mt-2 text-[12.5px] text-[#DC2626]">{formErrors[q.key]}</p>
                  ) : null}
                </div>
              ))}

              <div className="pt-5 border-t border-[#EEF2F6]">
                <label htmlFor="feedback-suggestion" className="text-[14.5px] font-semibold text-[#172B45] block">
                  6. Share any suggestion or observation about this lecture.
                </label>
                <p className="mt-1 text-[12.5px] text-[#64748B]">
                  Optional · Do not include your name or roll number to preserve anonymity.
                </p>
                <textarea
                  id="feedback-suggestion"
                  rows={3}
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  placeholder="For example: One more worked numerical on the Need matrix would help..."
                  className="mt-3 w-full px-3.5 py-2.5 text-[13.5px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#172B45] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button variant="primary" onClick={handleNextStep}>
                  <span>Review Responses</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-[16px] font-semibold text-[#172B45]">Review before submission</h3>
                <p className="text-[13px] text-[#64748B] mt-0.5">
                  Confirm your feedback responses below. Optionally complete the simulated classroom attendance verification step before submitting.
                </p>
              </div>

              <dl className="divide-y divide-[#EEF2F6] border border-[#E2E8F0] rounded-lg overflow-hidden text-[13px]">
                <div className="px-4 py-3 flex justify-between gap-4 bg-[#F8FAFC]">
                  <dt className="text-[#64748B]">Understanding level</dt>
                  <dd className="font-semibold font-mono text-[#172B45] tabular-nums">{understanding}%</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-[#64748B]">Overall lecture rating</dt>
                  <dd className="font-semibold text-[#172B45] tabular-nums">{rating} / 5 stars</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4 bg-[#F8FAFC]">
                  <dt className="text-[#64748B]">Concepts explained clearly</dt>
                  <dd className="font-medium text-[#172B45]">{clarity}</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-[#64748B]">Interactive and engaging</dt>
                  <dd className="font-medium text-[#172B45]">{engagement}</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4 bg-[#F8FAFC]">
                  <dt className="text-[#64748B]">Topic relevant to subject</dt>
                  <dd className="font-medium text-[#172B45]">{relevance}</dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-[#64748B]">Suggestion / observation</dt>
                  <dd className="mt-1 text-[#172B45]">{suggestion.trim() || 'No optional comment provided.'}</dd>
                </div>
              </dl>

              {/* Inline Simulated Classroom Verification */}
              {!selectedLecture.studentAttended ? (
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#172B45]">
                        Simultaneous Attendance Verification (Simulated)
                      </div>
                      <div className="text-[12px] text-[#64748B]">
                        Room {selectedLecture.room} challenge code:{' '}
                        <span className="font-mono font-semibold text-[#172B45]">{selectedLecture.challengeCode}</span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setVerifyMode('camera')}
                        className={`px-2.5 py-1 text-[12px] font-medium rounded border cursor-pointer ${
                          verifyMode === 'camera'
                            ? 'bg-white border-[#2563EB] text-[#2563EB]'
                            : 'border-[#CBD5E1] text-[#64748B]'
                        }`}
                      >
                        Camera Sim
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerifyMode('manual')}
                        className={`px-2.5 py-1 text-[12px] font-medium rounded border cursor-pointer ${
                          verifyMode === 'manual'
                            ? 'bg-white border-[#2563EB] text-[#2563EB]'
                            : 'border-[#CBD5E1] text-[#64748B]'
                        }`}
                      >
                        Manual Alternative
                      </button>
                    </div>
                  </div>

                  {verifyMode === 'camera' ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="text-[12.5px] text-[#475569]">
                        {captureState === 'captured' ? (
                          <StatusText label="Simulated classroom frame captured" tone="success" showDot />
                        ) : (
                          <span>No real camera is accessed. Click Capture Frame to simulate verification.</span>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        {captureState === 'captured' ? (
                          <Button size="sm" variant="secondary" onClick={() => setCaptureState('idle')}>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retake</span>
                          </Button>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => setCaptureState('captured')}>
                            <Camera className="w-3.5 h-3.5" />
                            <span>Capture Frame</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={manualReason}
                      onChange={(e) => setManualReason(e.target.value)}
                      placeholder="Optional note for faculty manual verification..."
                      className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
                    />
                  )}
                </div>
              ) : null}

              <div className="pt-4 border-t border-[#EEF2F6] flex flex-wrap items-center justify-between gap-3">
                <Button variant="secondary" onClick={() => setStep(2)}>
                  <ChevronLeft className="w-4 h-4" />
                  <span>Edit Answers</span>
                </Button>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="secondary"
                    onClick={() => handleConfirmFeedback(false)}
                  >
                    Submit Feedback Only
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleConfirmFeedback(true)}
                  >
                    Submit Feedback &amp; Verify Attendance
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 && lastSubmission ? (
            <div className="py-6 space-y-6">
              <div className="text-center max-w-md mx-auto">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#16A34A]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="mt-4 text-[20px] font-semibold text-[#172B45]">Submission Complete</h3>
                <p className="mt-1 text-[13.5px] text-[#64748B]">{lastSubmission.lectureTitle}</p>
              </div>

              {/* Two Distinct Success Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
                <div className="p-4 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4]">
                  <div className="flex items-center gap-2 text-[#16A34A] font-semibold text-[14px]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Feedback Submitted</span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-[#166534]">
                    Aggregated de-identified signals added to the faculty lecture report.
                  </p>
                </div>

                <div
                  className={`p-4 rounded-lg border ${
                    lastSubmission.attendanceDone
                      ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-semibold text-[14px] ${
                      lastSubmission.attendanceDone ? 'text-[#16A34A]' : 'text-[#475569]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lastSubmission.attendanceDone ? 'Attendance Recorded' : 'Attendance Pending'}</span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-[#475569]">
                    {lastSubmission.attendanceDone
                      ? `Method: ${lastSubmission.methodLabel}.`
                      : 'You can verify attendance anytime while the lecture window stays open.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="primary" onClick={() => onNavigate('overview')}>
                  Return to Dashboard
                </Button>
                <Button variant="secondary" onClick={() => onNavigate('history')}>
                  View Attendance History
                </Button>
              </div>
            </div>
          ) : null}
        </Panel>
      </div>
    );
  }

  if (activePage === 'verify' && selectedLecture) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          title="Attendance Verification"
          subtitle="Simulated classroom verification workspace — no real camera access or photo uploads occur."
          actions={
            <select
              aria-label="Select lecture to verify"
              value={selectedLecture.id}
              onChange={(e) => {
                setSelectedLectureId(e.target.value);
                setCaptureState('idle');
                setLastSubmission(null);
              }}
              className="h-9 px-3 text-[13px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
            >
              {studentLectures.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} · {l.subject} ({l.studentAttended ? 'Verified' : l.status})
                </option>
              ))}
            </select>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <Panel
              title={verifyMode === 'camera' ? 'Simulated Classroom Preview' : 'Manual / Attendance-Only Verification'}
              subtitle={`${selectedLecture.code} · ${selectedLecture.subject} · Room ${selectedLecture.room}`}
              action={
                <div className="flex gap-1 p-0.5 bg-[#F1F5F9] rounded border border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setVerifyMode('camera')}
                    className={`px-2.5 py-1 text-[12px] font-medium rounded cursor-pointer ${
                      verifyMode === 'camera' ? 'bg-white text-[#172B45] shadow-xs' : 'text-[#64748B]'
                    }`}
                  >
                    Camera Sim
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyMode('manual')}
                    className={`px-2.5 py-1 text-[12px] font-medium rounded cursor-pointer ${
                      verifyMode === 'manual' ? 'bg-white text-[#172B45] shadow-xs' : 'text-[#64748B]'
                    }`}
                  >
                    Manual
                  </button>
                </div>
              }
            >
              {verifyMode === 'camera' ? (
                <div className="space-y-4">
                  <div className="aspect-[4/3] w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
                    <div className="absolute inset-4 border border-dashed border-[#94A3B8]/60 rounded-md pointer-events-none" />
                    {captureState === 'captured' ? (
                      <>
                        <CheckCircle2 className="w-10 h-10 text-[#16A34A]" />
                        <div className="mt-3 text-[14.5px] font-semibold text-[#172B45]">
                          Simulated Classroom Frame Captured
                        </div>
                        <p className="mt-1 text-[12.5px] text-[#64748B] max-w-xs">
                          Challenge code <span className="font-mono font-medium text-[#172B45]">{selectedLecture.challengeCode}</span> matched locally. Ready to confirm attendance.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#2563EB]">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div className="mt-3 text-[14.5px] font-semibold text-[#172B45]">
                          Camera Preview Placeholder
                        </div>
                        <p className="mt-1 text-[12.5px] text-[#64748B] max-w-xs">
                          Align the classroom projection showing challenge code{' '}
                          <span className="font-mono font-semibold text-[#172B45]">{selectedLecture.challengeCode}</span> inside the frame. No real webcam is activated.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <StatusText
                      label={
                        captureState === 'captured'
                          ? 'Verification frame ready'
                          : selectedLecture.studentAttended
                          ? 'Attendance already verified'
                          : 'Awaiting simulated capture'
                      }
                      tone={captureState === 'captured' || selectedLecture.studentAttended ? 'success' : 'neutral'}
                      showDot
                    />
                    <div className="flex items-center gap-2">
                      {captureState === 'captured' ? (
                        <Button variant="secondary" onClick={() => setCaptureState('idle')}>
                          <RotateCcw className="w-4 h-4" />
                          <span>Retake</span>
                        </Button>
                      ) : (
                        <Button variant="secondary" onClick={() => setCaptureState('captured')}>
                          <Camera className="w-4 h-4" />
                          <span>Capture</span>
                        </Button>
                      )}
                      <Button variant="primary" onClick={handleAttendanceOnlyVerify}>
                        Verify Attendance
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[13.5px] text-[#475569] leading-relaxed">
                    Use the attendance-only manual option when a classroom projection is obscured, your device lacks a camera, or network conditions prevent frame capture.
                  </p>
                  <div>
                    <label htmlFor="manual-verify-reason" className="block text-[12.5px] font-medium text-[#172B45]">
                      Reason for manual verification
                    </label>
                    <textarea
                      id="manual-verify-reason"
                      rows={3}
                      value={manualReason}
                      onChange={(e) => setManualReason(e.target.value)}
                      placeholder="Example: Sitting in last row of B-204; projector code verified directly from lectern."
                      className="mt-1.5 w-full px-3.5 py-2.5 text-[13px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#172B45] focus:bg-white focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button variant="primary" onClick={handleAttendanceOnlyVerify}>
                      Submit Manual Attendance
                    </Button>
                  </div>
                </div>
              )}
            </Panel>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <Panel title="Current Classroom Challenge">
              <div className="text-center py-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                <div className="text-[11.5px] text-[#64748B]">Simulated Token · {selectedLecture.room}</div>
                <div className="mt-1 font-mono text-[26px] font-semibold tracking-wider text-[#172B45]">
                  {selectedLecture.challengeCode}
                </div>
                <div className="mt-1 text-[11.5px] text-[#0F766E]">Active Window · {selectedLecture.startTime}–{selectedLecture.endTime}</div>
              </div>
              <ol className="mt-4 space-y-2.5 text-[13px] text-[#475569] list-decimal list-inside">
                <li>Confirm your room and subject match today’s timetable.</li>
                <li>Capture a simulated frame or select Manual Verification.</li>
                <li>Complete the 45-second de-identified lecture feedback.</li>
              </ol>
            </Panel>

            {lastSubmission ? (
              <div className="space-y-3">
                <div className="p-4 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#166534]">Attendance Recorded</div>
                    <div className="text-[12px] text-[#166534]/85">{lastSubmission.methodLabel}</div>
                  </div>
                </div>
                <div
                  className={`p-4 rounded-lg border flex items-center gap-3 ${
                    lastSubmission.feedbackDone
                      ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                      : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      lastSubmission.feedbackDone ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#172B45]">
                      {lastSubmission.feedbackDone ? 'Feedback Submitted' : 'Feedback Still Pending'}
                    </div>
                    {!lastSubmission.feedbackDone ? (
                      <button
                        type="button"
                        onClick={() => startFeedbackFor(selectedLecture.id)}
                        className="text-[12px] font-medium text-[#2563EB] hover:underline mt-0.5 cursor-pointer"
                      >
                        Share lecture feedback now
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (activePage === 'timetable') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Today’s Timetable"
          subtitle="Thursday, 24 December 2026 · TE Computer Engineering · Division A"
        />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Time</Th>
                <Th>Subject &amp; Topic</Th>
                <Th>Faculty</Th>
                <Th>Room</Th>
                <Th>Status</Th>
                <Th align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {studentLectures.map((lec) => (
                <tr key={lec.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <Td className="font-mono text-[12px] whitespace-nowrap">
                    {lec.startTime} – {lec.endTime}
                  </Td>
                  <Td>
                    <div className="font-medium text-[#172B45]">
                      {lec.code} · {lec.subject}
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">{lec.topic}</div>
                  </Td>
                  <Td className="text-[#475569] whitespace-nowrap">{lec.teacherName}</Td>
                  <Td className="font-mono text-[12.5px] whitespace-nowrap">{lec.room}</Td>
                  <Td>
                    <StatusText
                      label={lec.status}
                      tone={lec.status === 'Active' ? 'info' : lec.status === 'Completed' ? 'success' : 'neutral'}
                    />
                  </Td>
                  <Td align="right">
                    <div className="inline-flex items-center gap-2">
                      {lec.status !== 'Upcoming' ? (
                        <Button
                          size="sm"
                          variant={lec.studentFeedbackSubmitted ? 'ghost' : 'primary'}
                          onClick={() => startFeedbackFor(lec.id)}
                        >
                          {lec.studentFeedbackSubmitted ? 'Submitted' : 'Give Feedback'}
                        </Button>
                      ) : (
                        <span className="text-[12px] text-[#64748B]">Opens at {lec.startTime}</span>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'history') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Recent Attendance History"
          subtitle={`${profile.name} · ${profile.rollNo} · ${profile.semester}`}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricBlock label="Sessions Recorded" value={totalHistory} meta="Current demonstration window" />
          <MetricBlock label="Verified Present" value={presentCount} meta="Including simulated checks" tone="success" />
          <MetricBlock
            label="Attendance Rate"
            value={`${attendancePct.toFixed(1)}%`}
            meta="Target minimum: 75.0%"
            tone="teal"
          />
        </div>
        <Panel noPadding>
          {filteredHistory.length === 0 ? (
            <EmptyState
              title="No matching attendance records"
              description="Clear your search filter to inspect recent attendance and feedback records."
            />
          ) : (
            <DataTableWrap>
              <thead>
                <tr>
                  <Th>Date &amp; Time</Th>
                  <Th>Subject</Th>
                  <Th>Room</Th>
                  <Th>Verification Method</Th>
                  <Th>Attendance</Th>
                  <Th>Feedback</Th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <Td className="font-mono text-[12px] whitespace-nowrap">
                      {row.date} · {row.time}
                    </Td>
                    <Td>
                      <span className="font-medium text-[#172B45]">{row.code}</span>
                      <span className="text-[#64748B]"> · {row.subject}</span>
                    </Td>
                    <Td className="font-mono text-[12px]">{row.room}</Td>
                    <Td className="text-[#475569]">{row.method}</Td>
                    <Td>
                      <StatusText
                        label={row.status}
                        tone={row.status === 'Present' ? 'success' : row.status === 'Absent' ? 'error' : 'warning'}
                      />
                    </Td>
                    <Td>
                      <StatusText
                        label={row.feedbackStatus}
                        tone={row.feedbackStatus === 'Submitted' ? 'teal' : row.feedbackStatus === 'Pending' ? 'warning' : 'neutral'}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTableWrap>
          )}
        </Panel>
      </div>
    );
  }

  // Default: Student Dashboard Overview
  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good morning, ${profile.name.split(' ')[0]}`}
        subtitle={`${profile.subtitle} · ${profile.rollNo} · ${profile.semester}`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('verify')}>
              Verify Attendance
            </Button>
            {activeLecture ? (
              <Button variant="primary" size="sm" onClick={() => startFeedbackFor(activeLecture.id)}>
                Start Active Feedback
              </Button>
            ) : null}
          </>
        }
      />

      {/* Current Active Lecture Highlight */}
      {activeLecture ? (
        <section className="bg-white border border-[#2563EB]/35 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#2563EB]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Current Active Lecture</span>
              </span>
              <span className="whitespace-nowrap font-mono">· {activeLecture.startTime}–{activeLecture.endTime}</span>
              <span className="whitespace-nowrap">· Room {activeLecture.room}</span>
            </div>
            <h2 className="mt-2 text-[20px] font-semibold text-[#172B45]">
              {activeLecture.code} · {activeLecture.subject}
            </h2>
            <p className="mt-1 text-[13.5px] text-[#64748B]">
              Topic: {activeLecture.topic} · {activeLecture.teacherName}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px]">
              <StatusText
                label={activeLecture.studentAttended ? 'Attendance Recorded' : 'Attendance Not Yet Verified'}
                tone={activeLecture.studentAttended ? 'success' : 'warning'}
              />
              <StatusText
                label={activeLecture.studentFeedbackSubmitted ? 'Feedback Submitted' : 'Feedback Pending'}
                tone={activeLecture.studentFeedbackSubmitted ? 'teal' : 'neutral'}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedLectureId(activeLecture.id);
                onNavigate('verify');
              }}
            >
              Verify Classroom
            </Button>
            <Button variant="primary" onClick={() => startFeedbackFor(activeLecture.id)}>
              {activeLecture.studentFeedbackSubmitted ? 'View Submission' : 'Give Feedback'}
            </Button>
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Today's Timetable + Pending Feedback */}
        <div className="lg:col-span-8 space-y-5">
          <Panel
            title="Today’s Timetable"
            subtitle="Thursday, 24 December 2026"
            action={
              <Button variant="ghost" size="sm" onClick={() => onNavigate('timetable')}>
                Full view
              </Button>
            }
            noPadding
          >
            <div className="divide-y divide-[#EEF2F6]">
              {studentLectures.map((lec) => (
                <div key={lec.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="font-mono text-[12px] text-[#64748B] w-20 shrink-0 pt-0.5 tabular-nums">
                      {lec.startTime}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#172B45] truncate">
                        {lec.code} · {lec.subject}
                      </div>
                      <div className="text-[12.5px] text-[#64748B] truncate mt-0.5">
                        {lec.topic} · Room {lec.room} · {lec.teacherName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 pl-24 sm:pl-0">
                    <StatusText
                      label={lec.status}
                      tone={lec.status === 'Active' ? 'info' : lec.status === 'Completed' ? 'success' : 'neutral'}
                    />
                    {lec.status !== 'Upcoming' && !lec.studentFeedbackSubmitted ? (
                      <Button size="sm" variant="secondary" onClick={() => startFeedbackFor(lec.id)}>
                        Feedback
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Pending Feedback Notifications"
            subtitle={`${pendingFeedbackLectures.length} response${pendingFeedbackLectures.length === 1 ? '' : 's'} awaiting submission`}
          >
            {pendingFeedbackLectures.length === 0 ? (
              <div className="text-[13.5px] text-[#16A34A] flex items-center gap-2 py-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>All available lecture feedback forms have been submitted.</span>
              </div>
            ) : (
              <div className="divide-y divide-[#EEF2F6]">
                {pendingFeedbackLectures.map((lec) => (
                  <div key={lec.id} className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <BellRing className="w-4 h-4 text-[#D97706] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#172B45]">
                          {lec.code} · {lec.subject}
                        </div>
                        <div className="text-[12px] text-[#64748B]">
                          {lec.startTime} · De-identified · Takes ~45 seconds
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="primary" onClick={() => startFeedbackFor(lec.id)}>
                      Open Form
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        {/* Right: Attendance Overview & Student Profile */}
        <div className="lg:col-span-4 space-y-5">
          <Panel title="Attendance Overview">
            <div className="flex items-center gap-5">
              <AttendanceRing percentage={attendancePct} label="Term Avg" color="#0F766E" />
              <div className="space-y-2 text-[13px] min-w-0">
                <div>
                  <div className="text-[#64748B] text-[12px]">Recent Sessions</div>
                  <div className="font-semibold text-[#172B45] tabular-nums">
                    {presentCount} of {totalHistory} present
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B] text-[12px]">Minimum Requirement</div>
                  <div className="font-medium text-[#0F766E] tabular-nums">75% institutional rule</div>
                </div>
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-[#EEF2F6]">
              <Button variant="secondary" size="sm" className="w-full" onClick={() => onNavigate('history')}>
                Inspect Full Attendance History
              </Button>
            </div>
          </Panel>

          <Panel title="Student Profile">
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Roll Number</dt>
                <dd className="font-mono text-[#172B45]">{profile.rollNo}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Division</dt>
                <dd className="text-[#172B45] font-medium">TE-CE-A</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Faculty Mentor</dt>
                <dd className="text-[#172B45]">{profile.mentor}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Feedback Completion</dt>
                <dd className="font-mono text-[#16A34A] font-medium">{profile.feedbackCompletion}%</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
