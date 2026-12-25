import React, { useState } from 'react';
import {
  Activity,
  Users,
  Shield,
  KeyRound,
  Lock,
  DatabaseBackup,
  Sliders,
  FlaskConical,
  FileTerminal,
  ScrollText,
  RotateCcw,
  Plus,
  Download,
} from 'lucide-react';
import type { LifecycleUser, PlatformState } from '../../types';
import { isValidInstitutionalEmail } from '../../utils/analytics';
import {
  Button,
  ConfirmDialog,
  DataTableWrap,
  MetricBlock,
  Modal,
  PageHeader,
  Panel,
  StatusText,
  Td,
  Th,
} from '../ui/Primitives';
import type { NavItem } from '../layout/AppShell';

export const DEDSEC_NAV: NavItem[] = [
  { id: 'command', label: 'System Command Centre', icon: Activity },
  { id: 'users', label: 'User Lifecycle', icon: Users },
  { id: 'roles', label: 'Role & Scope Manager', icon: Shield },
  { id: 'auth', label: 'Authentication Centre', icon: KeyRound },
  { id: 'security', label: 'Security Operations', icon: Lock },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup },
  { id: 'config', label: 'System Configuration', icon: Sliders },
  { id: 'demo', label: 'Demo Environment', icon: FlaskConical },
  { id: 'reports', label: 'Operational Reports', icon: FileTerminal },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText },
];

export function DedsecConsole({
  activePage,
  onNavigate,
  state,
  searchQuery,
  onInviteUser,
  onToggleUserStatus,
  onTriggerRecovery,
  onCreateBackup,
  onChangeDisputeMode,
  onResetDemo,
  onExportCsv,
  onToast,
}: {
  activePage: string;
  onNavigate: (id: string) => void;
  state: PlatformState;
  searchQuery: string;
  onInviteUser: (u: Omit<LifecycleUser, 'id' | 'lastLogin' | 'mfaEnabled'>) => void;
  onToggleUserStatus: (id: string) => void;
  onTriggerRecovery: (id: string) => void;
  onCreateBackup: () => void;
  onChangeDisputeMode: (mode: PlatformState['attendanceDisputeMode']) => void;
  onResetDemo: () => void;
  onExportCsv: (filename: string, headers: string[], rows: Array<Array<string | number>>) => void;
  onToast: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState<LifecycleUser['role']>('Teacher');
  const [uDept, setUDept] = useState('Computer Engineering');
  const [uErr, setUErr] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleInviteUser = () => {
    if (uName.trim().length < 3) {
      setUErr('Enter full name (min 3 characters).');
      return;
    }
    if (!isValidInstitutionalEmail(uEmail)) {
      setUErr('Enter a valid synthetic email address.');
      return;
    }
    onInviteUser({
      name: uName.trim(),
      email: uEmail.trim(),
      role: uRole,
      department: uDept,
      status: 'Invited',
    });
    setUName('');
    setUEmail('');
    setUErr('');
    setInviteOpen(false);
  };

  const filteredUsers = state.users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const filteredLogs = state.auditLogs.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.action.toLowerCase().includes(q) ||
      l.actor.toLowerCase().includes(q) ||
      l.target.toLowerCase().includes(q) ||
      l.category.toLowerCase().includes(q)
    );
  });

  if (activePage === 'users') {
    return (
      <div className="space-y-6">
        <PageHeader
          mono
          title="User Lifecycle Management"
          subtitle="Simulated institutional account provisioning, activation toggles, and recovery requests."
          actions={
            <Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Provision Account</span>
            </Button>
          }
        />

        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Account</Th>
                <Th>Role</Th>
                <Th>Department</Th>
                <Th>MFA</Th>
                <Th>Status</Th>
                <Th align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{u.name}</div>
                    <div className="font-mono text-[11.5px] text-[#64748B]">{u.email}</div>
                  </Td>
                  <Td className="font-mono text-[12px]">{u.role}</Td>
                  <Td className="text-[#475569]">{u.department}</Td>
                  <Td><StatusText label={u.mfaEnabled ? 'MFA On' : 'Pending'} tone={u.mfaEnabled ? 'success' : 'warning'} /></Td>
                  <Td>
                    <StatusText
                      label={u.status}
                      tone={u.status === 'Active' ? 'success' : u.status === 'Suspended' ? 'error' : 'warning'}
                      showDot
                    />
                  </Td>
                  <Td align="right">
                    <div className="inline-flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => onToggleUserStatus(u.id)}>
                        {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onTriggerRecovery(u.id)}>
                        Recovery
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>

        <Modal
          open={inviteOpen}
          title="Provision Simulated Account"
          description="No real credentials or emails are transmitted in demonstration mode."
          onClose={() => {
            setInviteOpen(false);
            setUErr('');
          }}
          footer={
            <>
              <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleInviteUser}>Create Invite</Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="u-name" className="block text-[12.5px] font-medium text-[#172B45]">Full Name</label>
              <input id="u-name" value={uName} onChange={(e) => setUName(e.target.value)} className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md" placeholder="e.g. Prof. Tanvi Deshmukh" />
            </div>
            <div>
              <label htmlFor="u-email" className="block text-[12.5px] font-medium text-[#172B45]">Demo Email</label>
              <input id="u-email" type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="mt-1 w-full h-9 px-3 font-mono text-[12.5px] border border-[#CBD5E1] rounded-md" placeholder="name@demo.nmiet.edu.in" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="u-role" className="block text-[12.5px] font-medium text-[#172B45]">Role</label>
                <select id="u-role" value={uRole} onChange={(e) => setURole(e.target.value as LifecycleUser['role'])} className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white">
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                  <option value="HOD">HOD</option>
                  <option value="Director">Director</option>
                </select>
              </div>
              <div>
                <label htmlFor="u-dept" className="block text-[12.5px] font-medium text-[#172B45]">Department</label>
                <select id="u-dept" value={uDept} onChange={(e) => setUDept(e.target.value)} className="mt-1 w-full h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white">
                  <option value="Computer Engineering">Computer Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics & Telecom">Electronics &amp; Telecom</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="AI & Data Science">AI &amp; Data Science</option>
                </select>
              </div>
            </div>
            {uErr ? <p className="text-[12.5px] text-[#DC2626]">{uErr}</p> : null}
          </div>
        </Modal>
      </div>
    );
  }

  if (activePage === 'security') {
    return (
      <div className="space-y-6">
        <PageHeader
          mono
          title="Security Operations"
          subtitle="Simulated authentication telemetry, access alerts, and privileged activity review."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricBlock mono label="Active Alerts" value={state.securityEvents.filter((e) => e.severity !== 'Info').length} meta="Simulated events" tone="warning" />
          <MetricBlock mono label="Blocked Attempts" value={state.securityEvents.filter((e) => e.status === 'Blocked').length} meta="Rate-limit enforced" tone="error" />
          <MetricBlock mono label="Identity Reviews" value={state.identityReviews.length} meta="Audit logged" tone="teal" />
          <MetricBlock mono label="MFA Coverage" value={`${Math.round((state.users.filter((u) => u.mfaEnabled).length / state.users.length) * 100)}%`} meta="Demo directory" tone="success" />
        </div>
        <Panel title="Recent Security & Access Events" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Timestamp</Th>
                <Th>Event</Th>
                <Th>Actor</Th>
                <Th>Origin</Th>
                <Th>Severity</Th>
                <Th>State</Th>
              </tr>
            </thead>
            <tbody>
              {state.securityEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[11.5px] whitespace-nowrap">{ev.timestamp}</Td>
                  <Td className="font-medium text-[#172B45]">{ev.event}</Td>
                  <Td className="font-mono text-[11.5px] text-[#475569]">{ev.actor}</Td>
                  <Td className="text-[#64748B] whitespace-nowrap">{ev.location}</Td>
                  <Td><StatusText label={ev.severity} tone={ev.severity === 'Critical' ? 'error' : ev.severity === 'Warning' ? 'warning' : 'info'} /></Td>
                  <Td><StatusText label={ev.status} tone={ev.status === 'Blocked' ? 'error' : ev.status === 'Investigating' ? 'warning' : 'success'} showDot /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'demo') {
    return (
      <div className="space-y-6">
        <PageHeader
          mono
          title="Demo Environment Control"
          subtitle="Manage synthetic institutional records presented to college authorities."
          actions={
            <Button variant="danger" size="sm" onClick={() => setResetConfirmOpen(true)}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demonstration Data</span>
            </Button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricBlock mono label="Environment Mode" value="DEMO" meta="Client-side sandbox active" tone="teal" />
          <MetricBlock mono label="Data Source" value="Synthetic" meta="No real student identities" tone="accent" />
          <MetricBlock mono label="Credentials Stored" value="None" meta="Zero real auth secrets" tone="success" />
        </div>

        <Panel title="Demo Activity History" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Timestamp</Th>
                <Th>Actor</Th>
                <Th>Activity</Th>
              </tr>
            </thead>
            <tbody>
              {state.demoActivity.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[11.5px] whitespace-nowrap">{item.timestamp}</Td>
                  <Td className="font-medium text-[#172B45] whitespace-nowrap">{item.actor}</Td>
                  <Td className="text-[#475569]">{item.description}</Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>

        <ConfirmDialog
          open={resetConfirmOpen}
          title="Reset All Demonstration Data?"
          message="This restores all five portals — Student feedback submissions, HOD faculty invitations, identity review records, Director policy toggles, and DEDSEC audit logs — back to the initial synthetic dataset."
          confirmLabel="Reset Everything"
          destructive
          onCancel={() => setResetConfirmOpen(false)}
          onConfirm={() => {
            setResetConfirmOpen(false);
            onResetDemo();
          }}
        />
      </div>
    );
  }

  if (activePage === 'backup') {
    return (
      <div className="space-y-6">
        <PageHeader
          mono
          title="Backup & Restore (Simulated)"
          subtitle="Encrypted snapshot checkpoints with local restore simulation."
          actions={
            <Button variant="primary" size="sm" onClick={onCreateBackup}>
              Create Snapshot
            </Button>
          }
        />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Snapshot ID</Th>
                <Th>Created</Th>
                <Th>Type</Th>
                <Th align="right">Size</Th>
                <Th>Checksum</Th>
                <Th>Status</Th>
                <Th align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {state.backups.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[12px] font-semibold">{b.id}</Td>
                  <Td className="font-mono text-[11.5px] whitespace-nowrap">{b.createdAt}</Td>
                  <Td>{b.type}</Td>
                  <Td align="right" className="font-mono text-[12px]">{b.sizeGb}</Td>
                  <Td className="font-mono text-[11.5px] text-[#64748B]">{b.checksum}</Td>
                  <Td><StatusText label={b.status} tone="success" showDot /></Td>
                  <Td align="right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onToast('Restore check passed (simulated)', `Snapshot ${b.id} verified without overwriting active session.`, 'info')}
                    >
                      Verify Restore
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

  if (activePage === 'audit') {
    return (
      <div className="space-y-6">
        <PageHeader
          mono
          title="Immutable Audit Logs"
          subtitle="Unified operational, authentication, configuration, and identity-access trace."
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                onExportCsv(
                  'dedsec-audit-log.csv',
                  ['Timestamp', 'Actor', 'Role', 'Category', 'Action', 'Target', 'Outcome', 'Note'],
                  state.auditLogs.map((l) => [l.timestamp, l.actor, l.role, l.category, l.action, l.target, l.outcome, l.note])
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </Button>
          }
        />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Timestamp</Th>
                <Th>Actor</Th>
                <Th>Category</Th>
                <Th>Action &amp; Target</Th>
                <Th>Outcome</Th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[11.5px] whitespace-nowrap">{log.timestamp}</Td>
                  <Td>
                    <div className="font-medium text-[#172B45]">{log.actor}</div>
                    <div className="text-[11px] font-mono text-[#64748B]">{log.role}</div>
                  </Td>
                  <Td className="font-mono text-[11.5px] text-[#475569] whitespace-nowrap">{log.category}</Td>
                  <Td>
                    <div className="font-medium text-[#172B45]">{log.action}</div>
                    <div className="text-[11.5px] font-mono text-[#64748B]">{log.target} · {log.note}</div>
                  </Td>
                  <Td>
                    <StatusText
                      label={log.outcome}
                      tone={log.outcome === 'Denied' ? 'error' : log.outcome === 'Alert' ? 'warning' : 'success'}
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

  if (activePage === 'config' || activePage === 'roles' || activePage === 'auth' || activePage === 'reports') {
    return (
      <div className="space-y-6 max-w-4xl">
        <PageHeader
          mono
          title={
            activePage === 'config'
              ? 'System Configuration'
              : activePage === 'roles'
              ? 'Role & Scope Manager'
              : activePage === 'auth'
              ? 'Authentication Centre'
              : 'Operational Reports'
          }
          subtitle="Simulated administrative settings — no live security backend connected."
        />

        <Panel title="Attendance Verification Policy">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[13.5px] font-semibold text-[#172B45]">Fallback Mode</div>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Determines how classroom verification handles manual fallback submissions.
              </p>
            </div>
            <select
              aria-label="Attendance dispute mode"
              value={state.attendanceDisputeMode}
              onChange={(e) => onChangeDisputeMode(e.target.value as PlatformState['attendanceDisputeMode'])}
              className="h-9 px-3 text-[13px] border border-[#CBD5E1] rounded-md bg-white text-[#172B45]"
            >
              <option value="Strict Challenge">Strict Challenge</option>
              <option value="Balanced Fallback">Balanced Fallback</option>
              <option value="Faculty Assisted">Faculty Assisted</option>
            </select>
          </div>
        </Panel>

        <Panel title="Role Permission Matrix (Read-Only Summary)" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Role</Th>
                <Th>Scope Boundary</Th>
                <Th>Feedback Identity Access</Th>
                <Th>Audit Logging</Th>
              </tr>
            </thead>
            <tbody>
              {[
                { role: 'Student', scope: 'Own timetable & records', idAccess: 'None', audit: 'Standard' },
                { role: 'Teacher', scope: 'Assigned divisions only', idAccess: 'Strictly De-identified', audit: 'Standard' },
                { role: 'HOD', scope: 'Single department', idAccess: 'Justified Request Only', audit: 'Mandatory' },
                { role: 'Director', scope: 'All departments', idAccess: 'Justified Request Only', audit: 'Mandatory' },
                { role: 'DEDSEC Admin', scope: 'Technical operations', idAccess: 'Audit Ledger Only', audit: 'Immutable' },
              ].map((row) => (
                <tr key={row.role} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[12px] font-semibold">{row.role}</Td>
                  <Td className="text-[#475569]">{row.scope}</Td>
                  <Td>{row.idAccess}</Td>
                  <Td><StatusText label={row.audit} tone="teal" /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  // Default: System Command Centre
  return (
    <div className="space-y-6">
      <PageHeader
        mono
        title="System Command Centre"
        subtitle="Simulated technical operations overview · White-label institutional console · Synthetic telemetry"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('demo')}>
              Demo Environment
            </Button>
            <Button variant="primary" size="sm" onClick={onCreateBackup}>
              Create Backup Snapshot
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricBlock mono label="System Status" value="Nominal" meta="6/6 simulated services healthy" tone="success" />
        <MetricBlock mono label="Platform Uptime" value="99.96%" meta="Rolling 30-day simulation" tone="teal" />
        <MetricBlock mono label="Database Status" value="Simulated" meta="Synthetic academic store" tone="accent" />
        <MetricBlock mono label="Storage Status" value="4.82 GB" meta={`${state.backups.length} restorable snapshots`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel title="Service Health Matrix" subtitle="Simulated application layer telemetry" className="lg:col-span-7" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Service</Th>
                <Th>Layer</Th>
                <Th align="right">Uptime</Th>
                <Th align="right">Latency</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {state.services.map((srv) => (
                <tr key={srv.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[12px] font-medium text-[#172B45]">{srv.name}</Td>
                  <Td className="text-[12.5px] text-[#64748B]">{srv.layer}</Td>
                  <Td align="right" className="font-mono text-[12px]">{srv.uptime}</Td>
                  <Td align="right" className="font-mono text-[12px]">{srv.latencyMs}ms</Td>
                  <Td>
                    <StatusText
                      label={srv.status}
                      tone={srv.status === 'Operational' ? 'success' : srv.status === 'Scheduled' ? 'info' : 'warning'}
                      showDot
                    />
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>

        <Panel
          title="Recent System Events"
          className="lg:col-span-5"
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate('audit')}>
              Full ledger
            </Button>
          }
        >
          <div className="divide-y divide-[#EEF2F6]">
            {state.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[#172B45] truncate">{log.action}</span>
                  <span className="font-mono text-[10.5px] text-[#64748B] whitespace-nowrap">{log.outcome}</span>
                </div>
                <div className="mt-0.5 text-[11.5px] font-mono text-[#64748B] truncate">
                  {log.target} · {log.actor}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
