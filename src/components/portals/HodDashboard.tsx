import React, { useState } from 'react';
import {
  LayoutDashboard,
  LineChart,
  Users,
  PieChart,
  FileBarChart2,
  MessageSquare,
  ShieldAlert,
  CheckSquare,
  ClipboardList,
  FileText,
  Settings,
  Plus,
  Download,
  Lock,
} from 'lucide-react';
import type { IdentityReviewRecord, PlatformState, TeacherRecord } from '../../types';
import { WEEK_LABELS } from '../../data/seedData';
import { filterTeachers, isValidInstitutionalEmail } from '../../utils/analytics';
import {
  Button,
  ConfirmDialog,
  DataTableWrap,
  EmptyState,
  MetricBlock,
  Modal,
  PageHeader,
  Panel,
  SegmentedControl,
  StatusText,
  Td,
  Th,
} from '../ui/Primitives';
import { ComparisonBarChart, TrendLineChart, TriBreakdownRow } from '../ui/SvgCharts';
import type { NavItem } from '../layout/AppShell';

export const HOD_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Department Analytics', icon: LineChart },
  { id: 'teachers', label: 'Teachers', icon: Users },
  { id: 'participation', label: 'Student Participation', icon: PieChart },
  { id: 'lecture-reports', label: 'Lecture Reports', icon: FileBarChart2 },
  { id: 'feedback-review', label: 'Feedback Review', icon: MessageSquare },
  { id: 'identity-review', label: 'Identity Review', icon: ShieldAlert },
  { id: 'actions', label: 'Improvement Tracker', icon: CheckSquare },
  { id: 'templates', label: 'Question Templates', icon: ClipboardList },
  { id: 'reports', label: 'Department Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function HodDashboard({
  activePage,
  onNavigate,
  state,
  searchQuery,
  onInviteTeacher,
  onUpdateTeacher,
  onSubmitIdentityReview,
  onExportCsv,
  onToast,
}: {
  activePage: string;
  onNavigate: (id: string) => void;
  state: PlatformState;
  searchQuery: string;
  onInviteTeacher: (teacher: Omit<TeacherRecord, 'id' | 'lecturesConducted' | 'participationRate' | 'avgUnderstanding' | 'lastActive'>) => void;
  onUpdateTeacher: (id: string, patch: Partial<TeacherRecord>) => void;
  onSubmitIdentityReview: (record: Omit<IdentityReviewRecord, 'id' | 'timestamp' | 'status'>) => void;
  onExportCsv: (filename: string, headers: string[], rows: Array<Array<string | number>>) => void;
  onToast: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}) {
  const dept = state.departments.find((d) => d.code === 'COMP') ?? state.departments[0];
  const deptLectures = state.lectures.filter((l) => l.department === dept.name);

  // Teacher management state
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Pending Invite' | 'On Leave' | 'Suspended'>('All');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invDesignation, setInvDesignation] = useState('Assistant Professor');
  const [invSubject, setInvSubject] = useState('');
  const [invDivision, setInvDivision] = useState('TE-CE-A');
  const [invError, setInvError] = useState('');

  const [editingTeacher, setEditingTeacher] = useState<TeacherRecord | null>(null);
  const [editSubjects, setEditSubjects] = useState('');
  const [editDivisions, setEditDivisions] = useState('');
  const [editStatus, setEditStatus] = useState<TeacherRecord['status']>('Active');

  // Identity review state
  const [feedbackRef, setFeedbackRef] = useState('FB-COMP-1048');
  const [reviewScope, setReviewScope] = useState(dept.name);
  const [reviewPurpose, setReviewPurpose] = useState('');
  const [reviewReason, setReviewReason] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [confirmReviewOpen, setConfirmReviewOpen] = useState(false);

  const visibleTeachers = filterTeachers(state.teachers, searchQuery, statusFilter);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invName.trim().length < 3) {
      setInvError('Please enter the faculty member’s full name.');
      return;
    }
    if (!isValidInstitutionalEmail(invEmail)) {
      setInvError('Please provide a valid institutional email address.');
      return;
    }
    if (!invSubject.trim()) {
      setInvError('Assign at least one primary subject.');
      return;
    }
    onInviteTeacher({
      name: invName.trim(),
      email: invEmail.trim(),
      department: dept.name,
      designation: invDesignation,
      subjects: invSubject.split(',').map((s) => s.trim()).filter(Boolean),
      divisions: invDivision.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'Pending Invite',
    });
    setInvName('');
    setInvEmail('');
    setInvSubject('');
    setInvDivision('TE-CE-A');
    setInvError('');
    setInviteOpen(false);
  };

  const openEdit = (t: TeacherRecord) => {
    setEditingTeacher(t);
    setEditSubjects(t.subjects.join(', '));
    setEditDivisions(t.divisions.join(', '));
    setEditStatus(t.status);
  };

  const saveEdit = () => {
    if (!editingTeacher) return;
    onUpdateTeacher(editingTeacher.id, {
      subjects: editSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      divisions: editDivisions.split(',').map((s) => s.trim()).filter(Boolean),
      status: editStatus,
    });
    setEditingTeacher(null);
  };

  const handleValidateIdentityReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackRef.trim()) {
      setReviewError('Enter a valid feedback reference identifier.');
      return;
    }
    if (!reviewPurpose) {
      setReviewError('Select a documented governance purpose.');
      return;
    }
    if (reviewReason.trim().length < 15) {
      setReviewError('Provide a detailed justification (minimum 15 characters) for audit compliance.');
      return;
    }
    setReviewError('');
    setConfirmReviewOpen(true);
  };

  const confirmIdentityReview = () => {
    onSubmitIdentityReview({
      feedbackRef: feedbackRef.trim().toUpperCase(),
      department: reviewScope,
      purpose: reviewPurpose,
      reason: reviewReason.trim(),
      requestedBy: 'Dr. Rajeshwar Patil',
      role: `HOD · ${dept.name}`,
    });
    setConfirmReviewOpen(false);
    setReviewPurpose('');
    setReviewReason('');
  };

  if (activePage === 'teachers') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Faculty Management"
          subtitle={`${dept.name} · ${state.teachers.length} faculty profiles mapped across ${dept.divisions} divisions`}
          actions={
            <Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Invite Teacher</span>
            </Button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            ariaLabel="Filter teachers by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'All', label: 'All' },
              { value: 'Active', label: 'Active' },
              { value: 'Pending Invite', label: 'Pending Invite' },
              { value: 'On Leave', label: 'On Leave' },
            ]}
          />
          <span className="text-[12.5px] text-[#64748B] tabular-nums">
            Showing {visibleTeachers.length} of {state.teachers.length} faculty records
          </span>
        </div>

        <Panel noPadding>
          {visibleTeachers.length === 0 ? (
            <EmptyState
              title="No matching teachers"
              description="Adjust your status filter or search query to locate faculty records."
              actionLabel="Reset Filter"
              onAction={() => setStatusFilter('All')}
            />
          ) : (
            <DataTableWrap>
              <thead>
                <tr>
                  <Th>Faculty Member</Th>
                  <Th>Assigned Subjects</Th>
                  <Th>Divisions</Th>
                  <Th align="right">Participation</Th>
                  <Th align="right">Understanding</Th>
                  <Th>Account Status</Th>
                  <Th align="right">Manage</Th>
                </tr>
              </thead>
              <tbody>
                {visibleTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F8FAFC]">
                    <Td>
                      <div className="font-medium text-[#172B45]">{t.name}</div>
                      <div className="text-[12px] text-[#64748B]">{t.designation} · {t.email}</div>
                    </Td>
                    <Td className="text-[#475569]">{t.subjects.join(', ')}</Td>
                    <Td className="font-mono text-[12px] whitespace-nowrap">{t.divisions.join(', ')}</Td>
                    <Td align="right" className="font-mono text-[12.5px]">
                      {t.lecturesConducted > 0 ? `${t.participationRate}%` : '—'}
                    </Td>
                    <Td align="right" className="font-mono text-[12.5px]">
                      {t.lecturesConducted > 0 ? `${t.avgUnderstanding}%` : '—'}
                    </Td>
                    <Td>
                      <StatusText
                        label={t.status}
                        tone={
                          t.status === 'Active'
                            ? 'success'
                            : t.status === 'Pending Invite'
                            ? 'warning'
                            : t.status === 'Suspended'
                            ? 'error'
                            : 'neutral'
                        }
                      />
                    </Td>
                    <Td align="right">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(t)}>
                        Edit
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTableWrap>
          )}
        </Panel>

        <Modal
          open={inviteOpen}
          title="Invite Faculty Member"
          description="Adds a synthetic faculty profile and records an account lifecycle event in DEDSEC."
          onClose={() => {
            setInviteOpen(false);
            setInvError('');
          }}
          footer={
            <>
              <Button variant="secondary" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => {
                const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                handleInviteSubmit(fakeEvent);
              }}>
                Send Demo Invite
              </Button>
            </>
          }
        >
          <form onSubmit={handleInviteSubmit} className="space-y-4">
            <div>
              <label htmlFor="inv-name" className="block text-[12.5px] font-medium text-[#172B45]">
                Full Name
              </label>
              <input
                id="inv-name"
                type="text"
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="e.g. Prof. Aditya Phadke"
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
              />
            </div>
            <div>
              <label htmlFor="inv-email" className="block text-[12.5px] font-medium text-[#172B45]">
                Institutional Email
              </label>
              <input
                id="inv-email"
                type="email"
                value={invEmail}
                onChange={(e) => setInvEmail(e.target.value)}
                placeholder="aditya.phadke@demo.nmiet.edu.in"
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="inv-desig" className="block text-[12.5px] font-medium text-[#172B45]">
                  Designation
                </label>
                <select
                  id="inv-desig"
                  value={invDesignation}
                  onChange={(e) => setInvDesignation(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white text-[#172B45]"
                >
                  <option>Assistant Professor</option>
                  <option>Associate Professor</option>
                  <option>Professor</option>
                </select>
              </div>
              <div>
                <label htmlFor="inv-div" className="block text-[12.5px] font-medium text-[#172B45]">
                  Divisions (comma-separated)
                </label>
                <input
                  id="inv-div"
                  type="text"
                  value={invDivision}
                  onChange={(e) => setInvDivision(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="inv-sub" className="block text-[12.5px] font-medium text-[#172B45]">
                Subjects (comma-separated)
              </label>
              <input
                id="inv-sub"
                type="text"
                value={invSubject}
                onChange={(e) => setInvSubject(e.target.value)}
                placeholder="e.g. Cloud Computing, Distributed Systems"
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
              />
            </div>
            {invError ? <p className="text-[12.5px] text-[#DC2626]">{invError}</p> : null}
          </form>
        </Modal>

        <Modal
          open={Boolean(editingTeacher)}
          title={editingTeacher ? `Edit Assignment — ${editingTeacher.name}` : 'Edit Assignment'}
          onClose={() => setEditingTeacher(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setEditingTeacher(null)}>Cancel</Button>
              <Button variant="primary" onClick={saveEdit}>Save Changes</Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="edit-subj" className="block text-[12.5px] font-medium text-[#172B45]">Assigned Subjects</label>
              <input
                id="edit-subj"
                type="text"
                value={editSubjects}
                onChange={(e) => setEditSubjects(e.target.value)}
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
              />
            </div>
            <div>
              <label htmlFor="edit-div" className="block text-[12.5px] font-medium text-[#172B45]">Assigned Divisions</label>
              <input
                id="edit-div"
                type="text"
                value={editDivisions}
                onChange={(e) => setEditDivisions(e.target.value)}
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
              />
            </div>
            <div>
              <label htmlFor="edit-status" className="block text-[12.5px] font-medium text-[#172B45]">Account Status</label>
              <select
                id="edit-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as TeacherRecord['status'])}
                className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white text-[#172B45]"
              >
                <option value="Active">Active</option>
                <option value="Pending Invite">Pending Invite</option>
                <option value="On Leave">On Leave</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  if (activePage === 'identity-review') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Controlled Identity Review"
          subtitle="Restricted governance workflow. Every submission inspection requires justification and creates a permanent simulated audit entry."
        />

        <div className="flex items-start gap-3 px-4 py-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg text-[13px] text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Governance safeguard:</strong> Identity access is strictly prohibited for routine faculty performance review. Access requests are mirrored directly into the Director and DEDSEC Audit Ledger.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Panel title="Submit Identity Review Request" subtitle="Simulated restricted workflow" className="lg:col-span-5">
            <form onSubmit={handleValidateIdentityReview} className="space-y-4">
              <div>
                <label htmlFor="id-ref" className="block text-[12.5px] font-medium text-[#172B45]">
                  Feedback Reference ID
                </label>
                <input
                  id="id-ref"
                  type="text"
                  value={feedbackRef}
                  onChange={(e) => setFeedbackRef(e.target.value)}
                  className="mt-1 w-full h-9 px-3 font-mono text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
                />
              </div>
              <div>
                <label htmlFor="id-scope" className="block text-[12.5px] font-medium text-[#172B45]">
                  Department Scope
                </label>
                <select
                  id="id-scope"
                  value={reviewScope}
                  onChange={(e) => setReviewScope(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white text-[#172B45]"
                >
                  <option value="Computer Engineering">Computer Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics & Telecom">Electronics &amp; Telecom</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="AI & Data Science">AI &amp; Data Science</option>
                </select>
              </div>
              <div>
                <label htmlFor="id-purpose" className="block text-[12.5px] font-medium text-[#172B45]">
                  Purpose Selection
                </label>
                <select
                  id="id-purpose"
                  value={reviewPurpose}
                  onChange={(e) => setReviewPurpose(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white text-[#172B45]"
                >
                  <option value="">Select authorized purpose...</option>
                  <option value="Abuse / Harassment Investigation">Abuse / Harassment Investigation</option>
                  <option value="Attendance Verification Dispute">Attendance Verification Dispute</option>
                  <option value="Safety or Self-Harm Concern">Safety or Self-Harm Concern</option>
                  <option value="Formal Institutional Compliance">Formal Institutional Compliance</option>
                </select>
              </div>
              <div>
                <label htmlFor="id-reason" className="block text-[12.5px] font-medium text-[#172B45]">
                  Documented Justification
                </label>
                <textarea
                  id="id-reason"
                  rows={3}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  placeholder="State the specific policy exception and case reference requiring identity inspection..."
                  className="mt-1 w-full px-3 py-2 text-[13px] border border-[#CBD5E1] rounded-md text-[#172B45]"
                />
              </div>
              {reviewError ? <p className="text-[12.5px] text-[#DC2626]">{reviewError}</p> : null}
              <Button type="submit" variant="primary" className="w-full">
                Log Controlled Review Request
              </Button>
            </form>
          </Panel>

          <Panel title="Simulated Audit Records" subtitle="Permanent review log (read-only)" className="lg:col-span-7" noPadding>
            <DataTableWrap>
              <thead>
                <tr>
                  <Th>Reference &amp; Scope</Th>
                  <Th>Purpose &amp; Justification</Th>
                  <Th>Requested By</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {state.identityReviews.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                    <Td>
                      <div className="font-mono text-[12.5px] font-semibold text-[#172B45]">{rec.feedbackRef}</div>
                      <div className="text-[12px] text-[#64748B]">{rec.department}</div>
                      <div className="text-[11px] font-mono text-[#64748B] mt-0.5">{rec.timestamp}</div>
                    </Td>
                    <Td>
                      <div className="font-medium text-[#172B45]">{rec.purpose}</div>
                      <div className="text-[12px] text-[#64748B] mt-0.5 max-w-xs">{rec.reason}</div>
                    </Td>
                    <Td className="text-[12.5px] text-[#475569]">{rec.requestedBy}</Td>
                    <Td>
                      <StatusText
                        label={rec.status}
                        tone={rec.status === 'Approved' ? 'success' : rec.status === 'Rejected' ? 'error' : 'info'}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTableWrap>
          </Panel>
        </div>

        <ConfirmDialog
          open={confirmReviewOpen}
          title="Confirm Controlled Identity Review"
          message={`You are about to log an audited identity review request for ${feedbackRef.toUpperCase()} under "${reviewPurpose}". This entry cannot be deleted and will immediately appear in Director and DEDSEC audit logs.`}
          confirmLabel="Confirm & Record Audit Entry"
          onCancel={() => setConfirmReviewOpen(false)}
          onConfirm={confirmIdentityReview}
        />
      </div>
    );
  }

  if (activePage === 'analytics' || activePage === 'participation') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={activePage === 'analytics' ? 'Department Analytics' : 'Student Participation'}
          subtitle={`${dept.name} · 8-week trend and division-level distributions`}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title="Attendance vs Understanding Trend" subtitle="Weekly cohort means across 9 divisions">
            <TrendLineChart
              labels={WEEK_LABELS}
              minY={68}
              maxY={95}
              series={[
                { label: 'Attendance', color: '#0F766E', values: dept.weeklyAttendance },
                { label: 'Understanding', color: '#2563EB', values: dept.weeklyUnderstanding },
              ]}
            />
          </Panel>
          <Panel title="Participation by Subject Area" subtitle="Feedback responses vs verified attendance">
            <ComparisonBarChart
              targetValue={80}
              targetLabel="Dept target: 80%"
              items={[
                { label: 'Database Management Systems', value: 92, color: '#0F766E' },
                { label: 'Operating Systems', value: 88, color: '#2563EB' },
                { label: 'Computer Networks', value: 82, color: '#2563EB' },
                { label: 'Machine Learning Foundations', value: 76, color: '#D97706' },
                { label: 'Theory of Computation', value: 85, color: '#0F766E' },
              ]}
            />
          </Panel>
        </div>
      </div>
    );
  }

  if (activePage === 'lecture-reports' || activePage === 'feedback-review') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={activePage === 'lecture-reports' ? 'Department Lecture Reports' : 'Aggregated Feedback Review'}
          subtitle={`${dept.name} · De-identified lecture intelligence snapshots`}
        />
        <div className="space-y-4">
          {deptLectures.map((l) => (
            <Panel
              key={l.id}
              title={`${l.code} · ${l.subject} (${l.division})`}
              subtitle={`${l.topic} · ${l.teacherName} · ${l.date}, ${l.startTime}`}
              action={<span className="font-mono text-[13px] font-semibold text-[#172B45]">{l.avgUnderstanding}% avg understanding</span>}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <TriBreakdownRow label="Concept clarity" breakdown={l.clarity} />
                <TriBreakdownRow label="Engagement" breakdown={l.engagement} />
                <TriBreakdownRow label="Syllabus relevance" breakdown={l.relevance} />
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  if (activePage === 'actions') {
    const deptActions = state.actions.filter((a) => a.department === dept.name);
    return (
      <div className="space-y-6">
        <PageHeader title="Improvement Tracker" subtitle="Department-wide follow-up actions derived from recurring learning gaps." />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Action Item</Th>
                <Th>Owner</Th>
                <Th>Priority</Th>
                <Th>Due Date</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {deptActions.map((a) => (
                <tr key={a.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{a.title}</div>
                    <div className="text-[12px] text-[#64748B]">{a.lectureRef} · {a.rationale}</div>
                  </Td>
                  <Td className="text-[#475569] whitespace-nowrap">{a.owner}</Td>
                  <Td><StatusText label={a.priority} tone={a.priority === 'High' ? 'error' : a.priority === 'Medium' ? 'warning' : 'neutral'} /></Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{a.dueDate}</Td>
                  <Td><StatusText label={a.status} tone={a.status === 'Completed' ? 'success' : a.status === 'In Progress' ? 'info' : 'warning'} /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'templates') {
    return (
      <div className="space-y-6">
        <PageHeader title="Question Templates" subtitle="Active department rubrics synced with institutional standards." />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Template Name</Th>
                <Th>Version</Th>
                <Th>Scope</Th>
                <Th align="right">Questions</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {state.templates.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{tpl.name}</div>
                    <div className="text-[12px] text-[#64748B]">{tpl.summary}</div>
                  </Td>
                  <Td className="font-mono text-[12px]">{tpl.version}</Td>
                  <Td className="text-[#475569]">{tpl.scope}</Td>
                  <Td align="right" className="font-mono text-[12.5px]">{tpl.questionCount}</Td>
                  <Td><StatusText label={tpl.status} tone={tpl.status === 'Active' ? 'success' : tpl.status === 'Pending Approval' ? 'warning' : 'neutral'} /></Td>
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
        <PageHeader title="Department Reports" subtitle="Generate compliance and academic quality summaries." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Department Faculty Allocation Roster', note: 'Active subjects, divisions, and participation baselines.' },
            { name: 'Attendance & Feedback Quality Report', note: 'Division-level attendance trends vs target thresholds.' },
            { name: 'Controlled Identity Review Ledger', note: 'Complete read-only extract of logged inspection requests.' },
            { name: 'Improvement Closure Summary', note: 'Open vs resolved action items prior to internal review.' },
          ].map((r) => (
            <Panel key={r.name} title={r.name} subtitle={r.note}>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onExportCsv(
                      `${r.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
                      ['Teacher', 'Subjects', 'Divisions', 'Participation %', 'Understanding %', 'Status'],
                      state.teachers.map((t) => [t.name, t.subjects.join('; '), t.divisions.join('; '), t.participationRate, t.avgUnderstanding, t.status])
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onToast('PDF simulated', `${r.name} prepared for department review.`, 'success')}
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

  if (activePage === 'settings') {
    return (
      <div className="space-y-6 max-w-2xl">
        <PageHeader title="Department Settings" subtitle={`${dept.name} · Governance parameters`} />
        <Panel title="Threshold & Escalation Defaults">
          <div className="space-y-4 text-[13.5px]">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F6]">
              <div>
                <div className="font-medium text-[#172B45]">Low Participation Alert Threshold</div>
                <div className="text-[12.5px] text-[#64748B]">Flags lectures falling below target feedback response rate.</div>
              </div>
              <span className="font-mono font-semibold text-[#172B45]">60%</span>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F6]">
              <div>
                <div className="font-medium text-[#172B45]">HOD Department Scope</div>
                <div className="text-[12.5px] text-[#64748B]">Restricted strictly to Computer Engineering records.</div>
              </div>
              <StatusText label="Scoped" tone="teal" />
            </div>
            <Button size="sm" variant="secondary" onClick={() => onToast('Settings saved', 'Department thresholds saved in demo session.', 'success')}>
              Save Department Settings
            </Button>
          </div>
        </Panel>
      </div>
    );
  }

  // Default: HOD Overview
  return (
    <div className="space-y-6">
      <PageHeader
        title={`${dept.name} Overview`}
        subtitle={`Head of Department: ${dept.hod} · ${dept.divisions} divisions · ${dept.activeSubjects} active subjects`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('identity-review')}>
              Identity Review
            </Button>
            <Button variant="primary" size="sm" onClick={() => onNavigate('teachers')}>
              Manage Teachers
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricBlock label="Teachers" value={state.teachers.length} meta={`${state.teachers.filter((t) => t.status === 'Active').length} active`} />
        <MetricBlock label="Active Subjects" value={dept.activeSubjects} meta="Semester II / IV / VI" />
        <MetricBlock label="Divisions" value={dept.divisions} meta={`${dept.students} enrolled learners`} />
        <MetricBlock label="Attendance Trend" value={`${dept.attendanceRate}%`} meta="+1.8% vs last month" tone="teal" />
        <MetricBlock label="Feedback Rate" value={`${dept.feedbackParticipation}%`} meta="Target: 80%" tone="accent" />
        <MetricBlock label="Pending Actions" value={dept.openActions} meta={`+${dept.trendDelta} pts understanding`} tone="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel
          title="Department Attendance & Understanding"
          subtitle="8-week rolling average trend"
          className="lg:col-span-7"
        >
          <TrendLineChart
            labels={WEEK_LABELS}
            minY={68}
            maxY={95}
            series={[
              { label: 'Attendance', color: '#0F766E', values: dept.weeklyAttendance },
              { label: 'Understanding', color: '#2563EB', values: dept.weeklyUnderstanding },
            ]}
          />
        </Panel>

        <Panel
          title="Understanding Distribution"
          subtitle="Subject group ranges (non-ranking diagnostic)"
          className="lg:col-span-5"
        >
          <ComparisonBarChart
            targetValue={80}
            items={[
              { label: 'Systems & OS', value: 81, color: '#2563EB' },
              { label: 'Database & Data Engg', value: 84, color: '#0F766E' },
              { label: 'Networks & Security', value: 79, color: '#2563EB' },
              { label: 'AI & ML Foundations', value: 76, color: '#D97706' },
            ]}
          />
        </Panel>
      </div>

      <Panel
        title="Faculty Roster Snapshot"
        action={
          <Button size="sm" variant="ghost" onClick={() => onNavigate('teachers')}>
            Open full roster
          </Button>
        }
        noPadding
      >
        <DataTableWrap>
          <thead>
            <tr>
              <Th>Teacher</Th>
              <Th>Subjects</Th>
              <Th>Divisions</Th>
              <Th align="right">Participation</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {state.teachers.slice(0, 5).map((t) => (
              <tr key={t.id} className="hover:bg-[#F8FAFC]">
                <Td>
                  <div className="font-medium text-[#172B45]">{t.name}</div>
                  <div className="text-[12px] text-[#64748B]">{t.designation}</div>
                </Td>
                <Td className="text-[#475569]">{t.subjects.join(', ')}</Td>
                <Td className="font-mono text-[12px]">{t.divisions.join(', ')}</Td>
                <Td align="right" className="font-mono text-[12.5px]">
                  {t.lecturesConducted > 0 ? `${t.participationRate}%` : '—'}
                </Td>
                <Td>
                  <StatusText
                    label={t.status}
                    tone={t.status === 'Active' ? 'success' : t.status === 'Pending Invite' ? 'warning' : 'neutral'}
                  />
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTableWrap>
      </Panel>
    </div>
  );
}
