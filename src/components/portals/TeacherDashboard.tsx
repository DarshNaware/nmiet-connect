import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Newspaper,
  UserCheck,
  CheckSquare,
  FileText,
  Bell,
  Settings,
  ShieldCheck,
  Download,
} from 'lucide-react';
import type { ImprovementAction, PlatformState } from '../../types';
import { DEMO_PROFILES, WEEK_LABELS } from '../../data/seedData';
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
import { StarDistributionChart, TrendLineChart, TriBreakdownRow } from '../ui/SvgCharts';
import type { NavItem } from '../layout/AppShell';

export const TEACHER_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'lectures', label: 'My Lectures', icon: BookOpen },
  { id: 'insights', label: 'Lecture Insights', icon: BarChart3 },
  { id: 'digest', label: 'Daily Teaching Digest', icon: Newspaper },
  { id: 'attendance', label: 'Attendance', icon: UserCheck },
  { id: 'actions', label: 'Improvement Actions', icon: CheckSquare },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function TeacherDashboard({
  activePage,
  onNavigate,
  state,
  searchQuery,
  onUpdateActionStatus,
  onExportCsv,
  onToast,
}: {
  activePage: string;
  onNavigate: (id: string) => void;
  state: PlatformState;
  searchQuery: string;
  onUpdateActionStatus: (id: string, status: ImprovementAction['status']) => void;
  onExportCsv: (filename: string, headers: string[], rows: Array<Array<string | number>>) => void;
  onToast: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}) {
  const teacher = DEMO_PROFILES.teacher;
  const teacherLectures = useMemo(
    () => state.lectures.filter((l) => l.teacherName === teacher.name),
    [state.lectures, teacher.name]
  );
  const [selectedLectureId, setSelectedLectureId] = useState(teacherLectures[0]?.id ?? '');
  const selectedLecture = teacherLectures.find((l) => l.id === selectedLectureId) ?? teacherLectures[0];

  const teacherActions = state.actions.filter((a) => a.owner === teacher.name);
  const openActionsCount = teacherActions.filter((a) => a.status !== 'Completed').length;

  const totalFeedback = teacherLectures.reduce((s, l) => s + l.feedbackCount, 0);
  const totalAttended = teacherLectures.reduce((s, l) => s + l.attendedCount, 0);
  const totalEnrolled = teacherLectures.reduce((s, l) => s + l.enrolledCount, 0);
  const avgUnderstanding = teacherLectures.length
    ? Math.round(teacherLectures.reduce((s, l) => s + l.avgUnderstanding, 0) / teacherLectures.length)
    : 0;
  const avgRating = teacherLectures.length
    ? (teacherLectures.reduce((s, l) => s + l.avgRating, 0) / teacherLectures.length).toFixed(2)
    : '0.00';
  const attendanceRate = totalEnrolled > 0 ? ((totalAttended / totalEnrolled) * 100).toFixed(1) : '0.0';

  const filteredLectures = teacherLectures.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.subject.toLowerCase().includes(q) ||
      l.topic.toLowerCase().includes(q) ||
      l.division.toLowerCase().includes(q)
    );
  });

  const privacyBanner = (
    <div className="flex items-start gap-2.5 px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[12.5px] text-[#0F766E]">
      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
      <span>
        <strong>Privacy guarantee:</strong> Individual student identities, roll numbers, and submission timestamps are never shown in teacher views. All feedback metrics and suggestions below are aggregated and de-identified.
      </span>
    </div>
  );

  if (activePage === 'insights' && selectedLecture) {
    const participationPct =
      selectedLecture.attendedCount > 0
        ? Math.round((selectedLecture.feedbackCount / selectedLecture.attendedCount) * 100)
        : 0;
    return (
      <div className="space-y-6">
        <PageHeader
          title="Lecture Insights"
          subtitle={`${selectedLecture.code} · ${selectedLecture.subject} · ${selectedLecture.division} · ${selectedLecture.date}, ${selectedLecture.startTime}`}
          actions={
            <>
              <select
                aria-label="Select lecture report"
                value={selectedLecture.id}
                onChange={(e) => setSelectedLectureId(e.target.value)}
                className="h-9 px-3 text-[13px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
              >
                {teacherLectures.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.division} — {l.date} ({l.topic.slice(0, 28)}…)
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  onExportCsv(
                    `lecture-insight-${selectedLecture.code}-${selectedLecture.division}.csv`,
                    ['Metric', 'Value'],
                    [
                      ['Subject', selectedLecture.subject],
                      ['Division', selectedLecture.division],
                      ['Topic', selectedLecture.topic],
                      ['Attended', selectedLecture.attendedCount],
                      ['Feedback Responses', selectedLecture.feedbackCount],
                      ['Avg Understanding (%)', selectedLecture.avgUnderstanding],
                      ['Avg Rating (/5)', selectedLecture.avgRating],
                    ]
                  )
                }
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </Button>
            </>
          }
        />

        {privacyBanner}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricBlock
            label="Attendance Summary"
            value={`${selectedLecture.attendedCount}/${selectedLecture.enrolledCount}`}
            meta={`${Math.round((selectedLecture.attendedCount / selectedLecture.enrolledCount) * 100)}% verified present`}
          />
          <MetricBlock
            label="Feedback Participation"
            value={`${selectedLecture.feedbackCount}`}
            meta={`${participationPct}% of attendees responded`}
            tone="teal"
          />
          <MetricBlock
            label="Average Understanding"
            value={`${selectedLecture.avgUnderstanding}%`}
            meta={selectedLecture.avgUnderstanding >= 80 ? 'Above dept target (80%)' : 'Review recommended'}
            tone={selectedLecture.avgUnderstanding >= 80 ? 'success' : 'warning'}
          />
          <MetricBlock
            label="Average Rating"
            value={`${selectedLecture.avgRating.toFixed(2)} / 5`}
            meta={`Across ${selectedLecture.feedbackCount} aggregated ratings`}
            tone="accent"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title="Star Rating Distribution" subtitle="Aggregated 1–5 star responses">
            <StarDistributionChart distribution={selectedLecture.ratingDistribution} />
          </Panel>

          <Panel title="Structured Teaching Signals" subtitle="Yes / Partially / No percentage breakdown">
            <div className="space-y-5">
              <TriBreakdownRow label="Concepts explained clearly" breakdown={selectedLecture.clarity} />
              <TriBreakdownRow label="Interactive and engaging" breakdown={selectedLecture.engagement} />
              <TriBreakdownRow label="Relevant to subject syllabus" breakdown={selectedLecture.relevance} />
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Panel title="Recurring Learning Gaps" subtitle="Synthesized from low-clarity topics">
            <ul className="space-y-3 text-[13.5px] text-[#475569] leading-relaxed list-disc pl-4">
              {selectedLecture.learningGaps.map((g, idx) => (
                <li key={idx}>{g}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Student Suggestions" subtitle="De-identified · Cohort threshold n ≥ 5 met">
            <div className="space-y-3">
              {selectedLecture.suggestions.map((s, idx) => (
                <div key={idx} className="pb-3 border-b border-[#EEF2F6] last:border-0 last:pb-0 text-[13px] text-[#172B45] leading-relaxed">
                  “{s}”
                  <div className="mt-1 text-[11px] text-[#64748B]">De-identified response</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Suggested Improvements" subtitle="Actionable next-lecture adjustments">
            <ul className="space-y-3 text-[13.5px] text-[#475569] leading-relaxed list-decimal pl-4">
              {selectedLecture.teachingRecommendations.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    );
  }

  if (activePage === 'digest') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Daily Teaching Digest"
          subtitle="Thursday, 24 December 2026 · End-of-day academic synthesis for Prof. Snehal Deshmukh"
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onToast('Digest exported (simulated)', 'PDF summary prepared for offline faculty review.', 'success')}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </Button>
          }
        />

        {privacyBanner}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Panel title="Today’s Snapshot" className="lg:col-span-2">
            <div className="divide-y divide-[#EEF2F6]">
              {teacherLectures.slice(0, 3).map((lec) => (
                <div key={lec.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[14.5px] font-semibold text-[#172B45]">
                      {lec.code} ({lec.division}) · {lec.topic}
                    </div>
                    <p className="text-[12.5px] text-[#64748B] mt-0.5 tabular-nums">
                      {lec.date} · {lec.attendedCount}/{lec.enrolledCount} attended · {lec.feedbackCount} feedback · {lec.avgUnderstanding}% understanding
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelectedLectureId(lec.id);
                      onNavigate('insights');
                    }}
                  >
                    Open Report
                  </Button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Strongest Engagement Signals">
            <ul className="space-y-3 text-[13px] text-[#475569] leading-relaxed">
              <li className="pb-2.5 border-b border-[#EEF2F6]">
                <strong className="text-[#172B45] block">Comparative visuals work best</strong>
                MLFQ Gantt chart comparisons reached 88% understanding and 4.70 rating.
              </li>
              <li>
                <strong className="text-[#172B45] block">Closing Q&amp;A buffer</strong>
                Sessions reserving 8 minutes for doubts saw +11% clarity ratings.
              </li>
            </ul>
          </Panel>
        </div>

        <Panel title="Active Improvement Action Tracking" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Action Item</Th>
                <Th>Division</Th>
                <Th>Due Date</Th>
                <Th>Status</Th>
                <Th align="right">Update</Th>
              </tr>
            </thead>
            <tbody>
              {teacherActions.map((act) => (
                <tr key={act.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{act.title}</div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">{act.rationale}</div>
                  </Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{act.division}</Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{act.dueDate}</Td>
                  <Td>
                    <StatusText
                      label={act.status}
                      tone={act.status === 'Completed' ? 'success' : act.status === 'In Progress' ? 'info' : 'warning'}
                    />
                  </Td>
                  <Td align="right">
                    <select
                      aria-label={`Update status for ${act.title}`}
                      value={act.status}
                      onChange={(e) => onUpdateActionStatus(act.id, e.target.value as ImprovementAction['status'])}
                      className="h-8 px-2 text-[12px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'lectures' || activePage === 'attendance') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={activePage === 'lectures' ? 'My Lectures' : 'Lecture Attendance'}
          subtitle="Assigned divisions for Operating Systems (CE302) · Semester VI"
        />
        <Panel noPadding>
          {filteredLectures.length === 0 ? (
            <EmptyState title="No matching lectures" description="Try clearing the search query above." />
          ) : (
            <DataTableWrap>
              <thead>
                <tr>
                  <Th>Date &amp; Time</Th>
                  <Th>Division &amp; Topic</Th>
                  <Th>Room</Th>
                  <Th align="right">Attendance</Th>
                  <Th align="right">Feedback</Th>
                  <Th align="right">Understanding</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {filteredLectures.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F8FAFC]">
                    <Td className="font-mono text-[12px] whitespace-nowrap">{l.date} · {l.startTime}</Td>
                    <Td>
                      <div className="font-medium text-[#172B45]">{l.division} · {l.subject}</div>
                      <div className="text-[12px] text-[#64748B]">{l.topic}</div>
                    </Td>
                    <Td className="font-mono text-[12px]">{l.room}</Td>
                    <Td align="right" className="font-mono text-[12.5px]">
                      {l.attendedCount}/{l.enrolledCount}
                    </Td>
                    <Td align="right" className="font-mono text-[12.5px]">{l.feedbackCount}</Td>
                    <Td align="right" className="font-mono text-[12.5px] font-medium">{l.avgUnderstanding}%</Td>
                    <Td align="right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedLectureId(l.id);
                          onNavigate('insights');
                        }}
                      >
                        Insights
                      </Button>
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

  if (activePage === 'actions') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Improvement Actions"
          subtitle="Track follow-ups generated from de-identified lecture insights."
        />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Action &amp; Rationale</Th>
                <Th>Reference</Th>
                <Th>Priority</Th>
                <Th>Due</Th>
                <Th>Status</Th>
                <Th align="right">Change State</Th>
              </tr>
            </thead>
            <tbody>
              {teacherActions.map((act) => (
                <tr key={act.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{act.title}</div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">{act.rationale}</div>
                  </Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{act.lectureRef}</Td>
                  <Td>
                    <StatusText
                      label={act.priority}
                      tone={act.priority === 'High' ? 'error' : act.priority === 'Medium' ? 'warning' : 'neutral'}
                    />
                  </Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{act.dueDate}</Td>
                  <Td>
                    <StatusText
                      label={act.status}
                      tone={act.status === 'Completed' ? 'success' : act.status === 'In Progress' ? 'info' : 'warning'}
                    />
                  </Td>
                  <Td align="right">
                    <select
                      aria-label={`Change status for ${act.title}`}
                      value={act.status}
                      onChange={(e) => onUpdateActionStatus(act.id, e.target.value as ImprovementAction['status'])}
                      className="h-8 px-2 text-[12px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'reports') {
    return (
      <div className="space-y-6">
        <PageHeader title="Faculty Reports" subtitle="Downloadable de-identified teaching summaries for review." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Weekly Teaching Intelligence Pack', desc: 'Aggregated understanding, star curves, and gap trends for all divisions.' },
            { name: 'Attendance Verification Summary', desc: 'Session-by-session room challenge and manual fallback totals.' },
            { name: 'Improvement Action Closure Log', desc: 'Status history of follow-up actions addressed during lectures.' },
            { name: 'Term De-identified Feedback Archive', desc: 'Anonymized qualitative comments meeting cohort threshold n ≥ 5.' },
          ].map((r) => (
            <Panel key={r.name} title={r.name} subtitle={r.desc}>
              <div className="flex items-center gap-2.5">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onExportCsv(
                      `${r.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
                      ['Division', 'Date', 'Attended', 'Feedback', 'Avg Understanding'],
                      teacherLectures.map((l) => [l.division, l.date, l.attendedCount, l.feedbackCount, l.avgUnderstanding])
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onToast('PDF report simulated', `${r.name} generated with de-identified metrics.`, 'success')}
                >
                  Export PDF
                </Button>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  if (activePage === 'notifications') {
    const items = state.notifications.filter((n) => n.role === 'teacher');
    return (
      <div className="space-y-6">
        <PageHeader title="Notifications" subtitle="Teaching digest alerts and action deadlines." />
        <Panel noPadding>
          <div className="divide-y divide-[#EEF2F6]">
            {items.map((n) => (
              <div key={n.id} className="px-5 py-4 flex items-start justify-between gap-4">
                <div>
                  <div className="text-[14px] font-semibold text-[#172B45]">{n.title}</div>
                  <p className="text-[13px] text-[#64748B] mt-0.5">{n.message}</p>
                </div>
                <span className="text-[12px] text-[#64748B] whitespace-nowrap">{n.time}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  if (activePage === 'settings') {
    return (
      <div className="space-y-6 max-w-2xl">
        <PageHeader title="Faculty Preferences" subtitle="Manage digest delivery and classroom display options." />
        <Panel title="Daily Digest & Privacy Defaults">
          <div className="space-y-4 text-[13.5px]">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF2F6]">
              <div>
                <div className="font-medium text-[#172B45]">Evening Teaching Digest</div>
                <div className="text-[12.5px] text-[#64748B]">Receive consolidated insights at 05:30 PM after final lecture.</div>
              </div>
              <StatusText label="Enabled" tone="success" />
            </div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF2F6]">
              <div>
                <div className="font-medium text-[#172B45]">Minimum Cohort Threshold</div>
                <div className="text-[12.5px] text-[#64748B]">Controlled institution-wide policy (n ≥ 5 responses).</div>
              </div>
              <StatusText label="Enforced" tone="teal" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-[#172B45]">Display Name</div>
                <div className="text-[12.5px] text-[#64748B]">{teacher.name} · {teacher.employeeId}</div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => onToast('Preferences saved', 'Simulated faculty preferences updated.', 'info')}>
                Verify Profile
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    );
  }

  // Default: Teacher Overview
  return (
    <div className="space-y-6">
      <PageHeader
        title="Teaching Intelligence Overview"
        subtitle={`${teacher.name} · ${teacher.subtitle} · ${teacher.employeeId}`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('digest')}>
              Daily Teaching Digest
            </Button>
            <Button variant="primary" size="sm" onClick={() => onNavigate('insights')}>
              Open Latest Insight
            </Button>
          </>
        }
      />

      {privacyBanner}

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricBlock label="Lectures Conducted" value={teacherLectures.length} meta="Active term demo" />
        <MetricBlock label="Student Participation" value={totalFeedback} meta="Aggregated responses" tone="teal" />
        <MetricBlock label="Avg Understanding" value={`${avgUnderstanding}%`} meta="Target: 80%" tone="accent" />
        <MetricBlock label="Avg Lecture Rating" value={avgRating} meta="Out of 5.00" />
        <MetricBlock label="Attendance Rate" value={`${attendanceRate}%`} meta={`${totalAttended}/${totalEnrolled} verified`} tone="success" />
        <MetricBlock label="Pending Actions" value={openActionsCount} meta="Follow-ups due" tone={openActionsCount > 0 ? 'warning' : 'success'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel
          title="Understanding & Attendance Trend"
          subtitle="8-week rolling cohort averages (Computer Engineering)"
          className="lg:col-span-7"
        >
          <TrendLineChart
            labels={WEEK_LABELS}
            minY={65}
            maxY={95}
            series={[
              { label: 'Attendance', color: '#0F766E', values: [82, 84, 83, 85, 84, 86, 87, 88] },
              { label: 'Understanding', color: '#2563EB', values: [75, 76, 79, 78, 74, 82, 84, avgUnderstanding] },
            ]}
          />
        </Panel>

        <Panel
          title="Latest Lecture Signals"
          subtitle={selectedLecture ? `${selectedLecture.code} · ${selectedLecture.division}` : ''}
          className="lg:col-span-5"
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate('insights')}>
              Full report
            </Button>
          }
        >
          {selectedLecture ? (
            <div className="space-y-4">
              <TriBreakdownRow label="Concept clarity" breakdown={selectedLecture.clarity} />
              <TriBreakdownRow label="Engagement" breakdown={selectedLecture.engagement} />
              <TriBreakdownRow label="Topic relevance" breakdown={selectedLecture.relevance} />
              <div className="pt-3 border-t border-[#EEF2F6] text-[12.5px] text-[#64748B]">
                Top learning gap: <span className="text-[#172B45]">{selectedLecture.learningGaps[0]}</span>
              </div>
            </div>
          ) : null}
        </Panel>
      </div>

      <Panel title="Recent Lectures" noPadding>
        <DataTableWrap>
          <thead>
            <tr>
              <Th>Lecture</Th>
              <Th>Division</Th>
              <Th align="right">Attendance</Th>
              <Th align="right">Feedback</Th>
              <Th align="right">Understanding</Th>
              <Th align="right">Rating</Th>
              <Th align="right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {teacherLectures.map((l) => (
              <tr key={l.id} className="hover:bg-[#F8FAFC]">
                <Td>
                  <div className="font-medium text-[#172B45]">{l.topic}</div>
                  <div className="text-[12px] text-[#64748B]">{l.date} · {l.startTime} · Room {l.room}</div>
                </Td>
                <Td className="font-mono text-[12px]">{l.division}</Td>
                <Td align="right" className="font-mono text-[12.5px]">{l.attendedCount}/{l.enrolledCount}</Td>
                <Td align="right" className="font-mono text-[12.5px]">{l.feedbackCount}</Td>
                <Td align="right" className="font-mono text-[12.5px] font-medium">{l.avgUnderstanding}%</Td>
                <Td align="right" className="font-mono text-[12.5px]">{l.avgRating.toFixed(1)}</Td>
                <Td align="right">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelectedLectureId(l.id);
                      onNavigate('insights');
                    }}
                  >
                    View Report
                  </Button>
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTableWrap>
      </Panel>
    </div>
  );
}
