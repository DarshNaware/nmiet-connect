import { useCallback, useEffect, useState } from 'react';
import type {
  FeedbackSubmission,
  IdentityReviewRecord,
  ImprovementAction,
  LifecycleUser,
  PlatformState,
  PortalRole,
  RiskException,
  TeacherRecord,
} from './types';
import { createInitialState } from './data/seedData';
import { applyFeedbackToLecture, buildCsvDocument } from './utils/analytics';
import { LandingPage } from './components/landing/LandingPage';
import { AppShell } from './components/layout/AppShell';
import { STUDENT_NAV, StudentPortal } from './components/portals/StudentPortal';
import { TEACHER_NAV, TeacherDashboard } from './components/portals/TeacherDashboard';
import { HOD_NAV, HodDashboard } from './components/portals/HodDashboard';
import { DIRECTOR_NAV, DirectorDashboard } from './components/portals/DirectorDashboard';
import { DEDSEC_NAV, DedsecConsole } from './components/portals/DedsecConsole';
import { ToastContainer, type ToastMessage } from './components/ui/Primitives';

const DEFAULT_PAGE: Record<Exclude<PortalRole, 'landing'>, string> = {
  student: 'overview',
  teacher: 'overview',
  hod: 'overview',
  director: 'overview',
  dedsec: 'command',
};

function readInitialRoleFromUrl(): PortalRole {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  const portal = params.get('portal');
  if (portal === 'student' || portal === 'teacher' || portal === 'hod' || portal === 'director' || portal === 'dedsec') {
    return portal;
  }
  if (params.get('autostart') === '1') {
    return 'director';
  }
  return 'landing';
}

function nowStamp(): string {
  return '24 Dec 2026 · Just now';
}

export default function App() {
  const [role, setRole] = useState<PortalRole>(readInitialRoleFromUrl);
  const [activePageByRole, setActivePageByRole] = useState<Record<Exclude<PortalRole, 'landing'>, string>>(DEFAULT_PAGE);
  const [state, setState] = useState<PlatformState>(() => createInitialState());
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSearchQuery('');
  }, [role]);

  const handleSelectRole = (next: Exclude<PortalRole, 'landing'>) => {
    setRole(next);
  };

  const handleNavigate = (pageId: string) => {
    if (role === 'landing') return;
    setActivePageByRole((prev) => ({ ...prev, [role]: pageId }));
    window.scrollTo({ top: 0 });
  };

  const handleExportCsv = (
    filename: string,
    headers: string[],
    rows: Array<Array<string | number>>
  ) => {
    const csv = buildCsvDocument(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('CSV export ready', `Downloaded ${filename} with synthetic demo records.`, 'success');
  };

  const handleSubmitFeedback = (submission: FeedbackSubmission) => {
    setState((prev) => {
      const targetLecture = prev.lectures.find((l) => l.id === submission.lectureId);
      const nextLectures = prev.lectures.map((l) =>
        l.id === submission.lectureId ? applyFeedbackToLecture(l, submission) : l
      );

      let nextHistory = prev.attendanceHistory;
      if (targetLecture) {
        const existingIdx = prev.attendanceHistory.findIndex(
          (h) => h.code === targetLecture.code && h.date === targetLecture.date && h.time === targetLecture.startTime
        );
        const methodLabel =
          submission.verificationMethod === 'camera_challenge'
            ? 'Classroom Challenge'
            : 'Manual Verification';

        if (existingIdx >= 0) {
          nextHistory = prev.attendanceHistory.map((h, i) =>
            i === existingIdx
              ? {
                  ...h,
                  status: submission.verificationMethod !== 'none' ? 'Present' : h.status,
                  feedbackStatus: 'Submitted',
                }
              : h
          );
        } else {
          nextHistory = [
            {
              id: `att-${Date.now()}`,
              date: targetLecture.date,
              subject: targetLecture.subject,
              code: targetLecture.code,
              time: targetLecture.startTime,
              room: targetLecture.room,
              method: methodLabel,
              status: submission.verificationMethod !== 'none' ? 'Present' : 'Pending',
              feedbackStatus: 'Submitted',
            },
            ...prev.attendanceHistory,
          ];
        }
      }

      return {
        ...prev,
        lectures: nextLectures,
        attendanceHistory: nextHistory,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowStamp(),
            actor: 'Aggregation Worker (Sim)',
            role: 'System',
            category: 'Configuration',
            action: 'Aggregated de-identified feedback',
            target: targetLecture ? `${targetLecture.code} · ${targetLecture.division}` : submission.lectureId,
            outcome: 'Recorded',
            note: 'No student identity persisted in faculty-facing record.',
          },
          ...prev.auditLogs,
        ],
      };
    });

    pushToast(
      'Feedback submitted',
      submission.verificationMethod !== 'none'
        ? 'De-identified feedback saved and attendance recorded.'
        : 'De-identified feedback added to faculty aggregates.',
      'success'
    );
  };

  const handleVerifyAttendanceOnly = (
    lectureId: string,
    method: 'camera_challenge' | 'manual_fallback'
  ) => {
    setState((prev) => {
      const target = prev.lectures.find((l) => l.id === lectureId);
      if (!target) return prev;
      const nextLectures = prev.lectures.map((l) =>
        l.id === lectureId && !l.studentAttended
          ? {
              ...l,
              studentAttended: true,
              attendedCount: Math.min(l.enrolledCount, l.attendedCount + 1),
            }
          : l
      );
      const exists = prev.attendanceHistory.some(
        (h) => h.code === target.code && h.date === target.date && h.time === target.startTime
      );
      const methodLabel: 'Classroom Challenge' | 'Manual Verification' =
        method === 'camera_challenge' ? 'Classroom Challenge' : 'Manual Verification';
      const nextHistory = exists
        ? prev.attendanceHistory.map((h) =>
            h.code === target.code && h.date === target.date && h.time === target.startTime
              ? { ...h, status: 'Present' as const }
              : h
          )
        : [
            {
              id: `att-${Date.now()}`,
              date: target.date,
              subject: target.subject,
              code: target.code,
              time: target.startTime,
              room: target.room,
              method: methodLabel,
              status: 'Present' as const,
              feedbackStatus: (target.studentFeedbackSubmitted ? 'Submitted' : 'Pending') as
                | 'Submitted'
                | 'Pending',
            },
            ...prev.attendanceHistory,
          ];
      return { ...prev, lectures: nextLectures, attendanceHistory: nextHistory };
    });
  };

  const handleUpdateActionStatus = (id: string, status: ImprovementAction['status']) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    pushToast('Action updated', `Marked as ${status}.`, 'success');
  };

  const handleInviteTeacher = (
    teacher: Omit<TeacherRecord, 'id' | 'lecturesConducted' | 'participationRate' | 'avgUnderstanding' | 'lastActive'>
  ) => {
    const id = `tch-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      teachers: [
        {
          ...teacher,
          id,
          lecturesConducted: 0,
          participationRate: 0,
          avgUnderstanding: 0,
          lastActive: 'Invite sent just now',
        },
        ...prev.teachers,
      ],
      users: [
        {
          id: `usr-${Date.now()}`,
          name: teacher.name,
          email: teacher.email,
          role: 'Teacher',
          department: teacher.department,
          status: 'Invited',
          mfaEnabled: false,
          lastLogin: 'Never',
        },
        ...prev.users,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actor: 'Dr. Rajeshwar Patil',
          role: 'HOD · COMP',
          category: 'User Lifecycle',
          action: 'Invited faculty account',
          target: teacher.email,
          outcome: 'Success',
          note: `Assigned subjects: ${teacher.subjects.join(', ')}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Faculty invite created', `${teacher.name} added to roster and DEDSEC user queue.`, 'success');
  };

  const handleUpdateTeacher = (id: string, patch: Partial<TeacherRecord>) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    pushToast('Assignment updated', 'Faculty subject, division, and status changes saved.', 'success');
  };

  const handleSubmitIdentityReview = (
    record: Omit<IdentityReviewRecord, 'id' | 'timestamp' | 'status'>
  ) => {
    const newId = `idr-${Date.now().toString().slice(-4)}`;
    const timestamp = nowStamp();
    setState((prev) => ({
      ...prev,
      identityReviews: [
        { ...record, id: newId, timestamp, status: 'Logged' },
        ...prev.identityReviews,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp,
          actor: record.requestedBy,
          role: record.role,
          category: 'Identity Access',
          action: 'Logged controlled identity review',
          target: record.feedbackRef,
          outcome: 'Recorded',
          note: `${record.purpose} — ${record.reason.slice(0, 80)}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Identity review recorded', `Audit entry created for ${record.feedbackRef}.`, 'warning');
  };

  const handleTogglePolicy = (id: string) => {
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled, lastUpdated: '24 Dec 2026' } : p
      ),
    }));
    pushToast('Policy updated', 'Governance configuration saved for current demo session.', 'success');
  };

  const handleApproveTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) =>
        t.id === id ? { ...t, status: 'Active', updatedAt: '24 Dec 2026' } : t
      ),
    }));
    pushToast('Template approved', 'Question template is now active across the institution.', 'success');
  };

  const handleUpdateRiskStatus = (id: string, status: RiskException['status']) => {
    setState((prev) => ({
      ...prev,
      risks: prev.risks.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    pushToast('Exception updated', `Risk item moved to ${status}.`, 'info');
  };

  const handleInviteUser = (u: Omit<LifecycleUser, 'id' | 'lastLogin' | 'mfaEnabled'>) => {
    setState((prev) => ({
      ...prev,
      users: [
        { ...u, id: `usr-${Date.now()}`, mfaEnabled: false, lastLogin: 'Never' },
        ...prev.users,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actor: 'Vikramaditya Joshi',
          role: 'DEDSEC Admin',
          category: 'User Lifecycle',
          action: 'Provisioned simulated user',
          target: u.email,
          outcome: 'Success',
          note: `Role: ${u.role} · Dept: ${u.department}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Account provisioned', `${u.name} added to simulated directory.`, 'success');
  };

  const handleToggleUserStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u
      ),
    }));
    pushToast('Account status changed', 'Simulated lifecycle state updated.', 'info');
  };

  const handleTriggerRecovery = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, status: 'Recovery Pending' } : u)),
    }));
    pushToast('Recovery queued (simulated)', 'No external recovery email is sent in demo mode.', 'warning');
  };

  const handleCreateBackup = () => {
    const snapId = `bkp-20261224-${Math.floor(10 + Math.random() * 89)}`;
    setState((prev) => ({
      ...prev,
      backups: [
        {
          id: snapId,
          createdAt: nowStamp(),
          type: 'Manual',
          sizeGb: '4.84 GB',
          checksum: `${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`,
          status: 'Verified',
        },
        ...prev.backups,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actor: 'Vikramaditya Joshi',
          role: 'DEDSEC Admin',
          category: 'Backup',
          action: 'Created manual snapshot',
          target: snapId,
          outcome: 'Success',
          note: 'Simulated checksum verified locally.',
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Backup snapshot created', `Simulated snapshot ${snapId} verified.`, 'success');
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    fresh.demoActivity = [
      {
        id: `dem-${Date.now()}`,
        timestamp: nowStamp(),
        actor: 'Demo Operator',
        description: 'Reset all five portals back to initial synthetic demonstration state.',
      },
      ...fresh.demoActivity,
    ];
    setState(fresh);
    setActivePageByRole(DEFAULT_PAGE);
    setSearchQuery('');
    pushToast('Demo data restored', 'All portals reset to initial synthetic dataset.', 'success');
  };

  const handleMarkAllRead = () => {
    if (role === 'landing') return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
  };

  if (role === 'landing') {
    return (
      <>
        <LandingPage onSelectRole={handleSelectRole} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const navMap = {
    student: STUDENT_NAV,
    teacher: TEACHER_NAV,
    hod: HOD_NAV,
    director: DIRECTOR_NAV,
    dedsec: DEDSEC_NAV,
  };

  const activePage = activePageByRole[role];

  return (
    <>
      <AppShell
        role={role}
        navItems={navMap[role]}
        activePage={activePage}
        onNavigate={handleNavigate}
        onSwitchRole={handleSelectRole}
        onExitToLanding={() => setRole('landing')}
        onResetDemo={handleResetDemo}
        notifications={state.notifications}
        onMarkAllNotificationsRead={handleMarkAllRead}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {role === 'student' ? (
          <StudentPortal
            activePage={activePage}
            onNavigate={handleNavigate}
            state={state}
            searchQuery={searchQuery}
            onSubmitFeedback={handleSubmitFeedback}
            onVerifyAttendanceOnly={handleVerifyAttendanceOnly}
            onToast={pushToast}
          />
        ) : null}

        {role === 'teacher' ? (
          <TeacherDashboard
            activePage={activePage}
            onNavigate={handleNavigate}
            state={state}
            searchQuery={searchQuery}
            onUpdateActionStatus={handleUpdateActionStatus}
            onExportCsv={handleExportCsv}
            onToast={pushToast}
          />
        ) : null}

        {role === 'hod' ? (
          <HodDashboard
            activePage={activePage}
            onNavigate={handleNavigate}
            state={state}
            searchQuery={searchQuery}
            onInviteTeacher={handleInviteTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onSubmitIdentityReview={handleSubmitIdentityReview}
            onExportCsv={handleExportCsv}
            onToast={pushToast}
          />
        ) : null}

        {role === 'director' ? (
          <DirectorDashboard
            activePage={activePage}
            onNavigate={handleNavigate}
            state={state}
            searchQuery={searchQuery}
            onTogglePolicy={handleTogglePolicy}
            onApproveTemplate={handleApproveTemplate}
            onUpdateRiskStatus={handleUpdateRiskStatus}
            onExportCsv={handleExportCsv}
            onToast={pushToast}
          />
        ) : null}

        {role === 'dedsec' ? (
          <DedsecConsole
            activePage={activePage}
            onNavigate={handleNavigate}
            state={state}
            searchQuery={searchQuery}
            onInviteUser={handleInviteUser}
            onToggleUserStatus={handleToggleUserStatus}
            onTriggerRecovery={handleTriggerRecovery}
            onCreateBackup={handleCreateBackup}
            onChangeDisputeMode={(mode) => {
              setState((prev) => ({ ...prev, attendanceDisputeMode: mode }));
              pushToast('Configuration updated', `Fallback mode set to ${mode}.`, 'success');
            }}
            onResetDemo={handleResetDemo}
            onExportCsv={handleExportCsv}
            onToast={pushToast}
          />
        ) : null}
      </AppShell>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
