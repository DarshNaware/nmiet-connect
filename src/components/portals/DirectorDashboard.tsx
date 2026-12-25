import React, { useState } from 'react';
import {
  LayoutDashboard,
  BarChart4,
  GitCompare,
  Award,
  Sparkles,
  UserCheck,
  Scale,
  ShieldAlert,
  Users,
  AlertTriangle,
  FileText,
  Settings,
  Download,
} from 'lucide-react';
import type { GovernancePolicy, PlatformState, RiskException } from '../../types';
import { WEEK_LABELS } from '../../data/seedData';
import { computeInstitutionRollup } from '../../utils/analytics';
import {
  Button,
  DataTableWrap,
  MetricBlock,
  PageHeader,
  Panel,
  SegmentedControl,
  StatusText,
  Td,
  Th,
} from '../ui/Primitives';
import { ComparisonBarChart, TrendLineChart } from '../ui/SvgCharts';
import type { NavItem } from '../layout/AppShell';

export const DIRECTOR_NAV: NavItem[] = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Institution Analytics', icon: BarChart4 },
  { id: 'comparison', label: 'Department Comparison', icon: GitCompare },
  { id: 'performance', label: 'Academic Performance', icon: Award },
  { id: 'intelligence', label: 'Feedback Intelligence', icon: Sparkles },
  { id: 'attendance', label: 'Attendance Overview', icon: UserCheck },
  { id: 'governance', label: 'Governance Centre', icon: Scale },
  { id: 'identity-review', label: 'Identity Review', icon: ShieldAlert },
  { id: 'accounts', label: 'Account Management', icon: Users },
  { id: 'risks', label: 'Risk & Exceptions', icon: AlertTriangle },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function DirectorDashboard({
  activePage,
  onNavigate,
  state,
  searchQuery,
  onTogglePolicy,
  onApproveTemplate,
  onUpdateRiskStatus,
  onExportCsv,
  onToast,
}: {
  activePage: string;
  onNavigate: (id: string) => void;
  state: PlatformState;
  searchQuery: string;
  onTogglePolicy: (id: string) => void;
  onApproveTemplate: (id: string) => void;
  onUpdateRiskStatus: (id: string, status: RiskException['status']) => void;
  onExportCsv: (filename: string, headers: string[], rows: Array<Array<string | number>>) => void;
  onToast: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}) {
  const rollup = computeInstitutionRollup(state.departments);
  const [comparisonMetric, setComparisonMetric] = useState<'understanding' | 'attendance' | 'participation'>('understanding');
  const [riskFilter, setRiskFilter] = useState<'All' | 'Open' | 'Under Review' | 'Resolved'>('All');

  const avgWeeklyAttendance = WEEK_LABELS.map((_, idx) =>
    Math.round(state.departments.reduce((s, d) => s + d.weeklyAttendance[idx], 0) / state.departments.length)
  );
  const avgWeeklyUnderstanding = WEEK_LABELS.map((_, idx) =>
    Math.round(state.departments.reduce((s, d) => s + d.weeklyUnderstanding[idx], 0) / state.departments.length)
  );

  const visibleRisks = state.risks.filter((r) => {
    const matchFilter = riskFilter === 'All' || r.status === riskFilter;
    const matchSearch =
      !searchQuery.trim() ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (activePage === 'comparison' || activePage === 'analytics' || activePage === 'performance') {
    const chartData = state.departments.map((d) => ({
      label: d.name,
      sublabel: `${d.students} learners · ${d.divisions} divs`,
      value:
        comparisonMetric === 'understanding'
          ? d.avgUnderstanding
          : comparisonMetric === 'attendance'
          ? d.attendanceRate
          : d.feedbackParticipation,
      color:
        comparisonMetric === 'attendance'
          ? '#0F766E'
          : comparisonMetric === 'participation'
          ? '#172B45'
          : '#2563EB',
    }));

    return (
      <div className="space-y-6">
        <PageHeader
          title="Department Comparison"
          subtitle="Diagnostic distributions across all five NMIET academic departments — intended for resource support, not punitive ranking."
          actions={
            <SegmentedControl
              ariaLabel="Comparison metric"
              value={comparisonMetric}
              onChange={setComparisonMetric}
              options={[
                { value: 'understanding', label: 'Understanding' },
                { value: 'attendance', label: 'Attendance' },
                { value: 'participation', label: 'Participation' },
              ]}
            />
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Panel
            title={`Institutional Distribution: ${
              comparisonMetric === 'understanding'
                ? 'Average Understanding'
                : comparisonMetric === 'attendance'
                ? 'Attendance Rate'
                : 'Feedback Participation'
            }`}
            subtitle="Target institutional benchmark: 80%"
            className="lg:col-span-7"
          >
            <ComparisonBarChart items={chartData} targetValue={80} targetLabel="Institution benchmark: 80%" />
          </Panel>

          <Panel title="Multi-Department Improvement Trajectory" subtitle="8-week understanding movement" className="lg:col-span-5">
            <TrendLineChart
              labels={WEEK_LABELS}
              minY={68}
              maxY={90}
              series={[
                { label: 'COMP', color: '#2563EB', values: state.departments[0].weeklyUnderstanding },
                { label: 'AI & DS', color: '#0F766E', values: state.departments[4].weeklyUnderstanding },
                { label: 'MECH', color: '#D97706', values: state.departments[3].weeklyUnderstanding },
              ]}
            />
          </Panel>
        </div>

        <Panel title="Department Snapshot Matrix" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Department</Th>
                <Th>HOD</Th>
                <Th align="right">Students</Th>
                <Th align="right">Faculty</Th>
                <Th align="right">Attendance</Th>
                <Th align="right">Participation</Th>
                <Th align="right">Understanding</Th>
                <Th align="right">Trend Δ</Th>
              </tr>
            </thead>
            <tbody>
              {state.departments.map((d) => (
                <tr key={d.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{d.name}</div>
                    <div className="text-[11.5px] font-mono text-[#64748B]">{d.code} · {d.divisions} divisions</div>
                  </Td>
                  <Td className="text-[#475569]">{d.hod}</Td>
                  <Td align="right" className="font-mono text-[12.5px]">{d.students}</Td>
                  <Td align="right" className="font-mono text-[12.5px]">{d.teachers}</Td>
                  <Td align="right" className="font-mono text-[12.5px]">{d.attendanceRate}%</Td>
                  <Td align="right" className="font-mono text-[12.5px]">{d.feedbackParticipation}%</Td>
                  <Td align="right" className="font-mono text-[12.5px] font-semibold">{d.avgUnderstanding}%</Td>
                  <Td align="right" className="font-mono text-[12.5px] text-[#16A34A]">+{d.trendDelta} pts</Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'governance') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Governance Centre"
          subtitle="Institution-wide question templates, policy controls, version approvals, and privacy configuration."
        />

        <Panel title="Question Templates & Approval History" noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Template</Th>
                <Th>Version</Th>
                <Th>Scope</Th>
                <Th>Updated</Th>
                <Th>Status</Th>
                <Th align="right">Decision</Th>
              </tr>
            </thead>
            <tbody>
              {state.templates.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{tpl.name}</div>
                    <div className="text-[12px] text-[#64748B] max-w-md">{tpl.summary}</div>
                  </Td>
                  <Td className="font-mono text-[12px]">{tpl.version}</Td>
                  <Td className="text-[#475569]">{tpl.scope}</Td>
                  <Td className="font-mono text-[12px] whitespace-nowrap">{tpl.updatedAt}</Td>
                  <Td>
                    <StatusText
                      label={tpl.status}
                      tone={tpl.status === 'Active' ? 'success' : tpl.status === 'Pending Approval' ? 'warning' : 'neutral'}
                    />
                  </Td>
                  <Td align="right">
                    {tpl.status === 'Pending Approval' ? (
                      <Button size="sm" variant="primary" onClick={() => onApproveTemplate(tpl.id)}>
                        Approve
                      </Button>
                    ) : (
                      <span className="text-[12px] text-[#64748B]">No action</span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>

        <Panel title="Institutional Policy Configuration" subtitle="Changes apply immediately across the simulated prototype">
          <div className="divide-y divide-[#EEF2F6]">
            {state.policies.map((pol: GovernancePolicy) => (
              <div key={pol.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-[#172B45]">{pol.name}</span>
                    <span className="text-[12px] text-[#64748B]">· {pol.scope}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#64748B]">{pol.description}</p>
                  <div className="mt-1 text-[11.5px] font-mono text-[#64748B]">Last updated {pol.lastUpdated}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePolicy(pol.id)}
                  aria-pressed={pol.enabled}
                  className={`px-3.5 py-1.5 rounded-md border text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pol.enabled
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#16A34A]'
                      : 'bg-white border-[#CBD5E1] text-[#64748B] hover:text-[#172B45]'
                  }`}
                >
                  {pol.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  if (activePage === 'risks') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Risk & Exceptions"
          subtitle="Unresolved attendance disputes, participation warnings, data-quality notes, and security events."
          actions={
            <SegmentedControl
              ariaLabel="Filter risk items"
              value={riskFilter}
              onChange={setRiskFilter}
              options={[
                { value: 'All', label: 'All' },
                { value: 'Open', label: 'Open' },
                { value: 'Under Review', label: 'Under Review' },
                { value: 'Resolved', label: 'Resolved' },
              ]}
            />
          }
        />

        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Exception</Th>
                <Th>Category</Th>
                <Th>Department</Th>
                <Th>Severity</Th>
                <Th>Status</Th>
                <Th align="right">Workflow</Th>
              </tr>
            </thead>
            <tbody>
              {visibleRisks.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{r.title}</div>
                    <div className="text-[12px] text-[#64748B] max-w-md mt-0.5">{r.detail}</div>
                  </Td>
                  <Td className="text-[#475569] whitespace-nowrap">{r.category}</Td>
                  <Td className="text-[#475569] whitespace-nowrap">{r.department}</Td>
                  <Td>
                    <StatusText
                      label={r.severity}
                      tone={r.severity === 'High' ? 'error' : r.severity === 'Medium' ? 'warning' : 'neutral'}
                    />
                  </Td>
                  <Td>
                    <StatusText
                      label={r.status}
                      tone={r.status === 'Resolved' ? 'success' : r.status === 'Under Review' ? 'info' : 'warning'}
                    />
                  </Td>
                  <Td align="right">
                    <select
                      aria-label={`Update status for ${r.title}`}
                      value={r.status}
                      onChange={(e) => onUpdateRiskStatus(r.id, e.target.value as RiskException['status'])}
                      className="h-8 px-2 text-[12px] bg-white border border-[#CBD5E1] rounded-md text-[#172B45]"
                    >
                      <option value="Open">Open</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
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
        <PageHeader
          title="Executive Reports"
          subtitle="Institution-wide briefing packs prepared for Board of Studies, IQAC, and accreditation reviews."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Executive Academic Intelligence Brief', desc: 'Cross-department understanding, attendance, and action velocity.' },
            { name: 'IQAC Quality Assurance Export', desc: 'Standardized rubric completion rates and versioned template history.' },
            { name: 'Attendance Integrity & Exceptions Log', desc: 'Dispute counts, fallback ratio, and resolution turnaround times.' },
            { name: 'Privacy & Identity Audit Summary', desc: 'Zero-disclosure verification plus logged exception reviews.' },
          ].map((rep) => (
            <Panel key={rep.name} title={rep.name} subtitle={rep.desc}>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onToast('PDF briefing generated (simulated)', `${rep.name} ready for executive presentation.`, 'success')}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    onExportCsv(
                      `${rep.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
                      ['Department', 'Students', 'Teachers', 'Attendance %', 'Participation %', 'Understanding %', 'Trend Delta'],
                      state.departments.map((d) => [d.name, d.students, d.teachers, d.attendanceRate, d.feedbackParticipation, d.avgUnderstanding, d.trendDelta])
                    )
                  }
                >
                  Export CSV
                </Button>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  if (activePage === 'identity-review') {
    return (
      <div className="space-y-6">
        <PageHeader title="Institution Identity Review Ledger" subtitle="Read-only executive oversight of all logged feedback identity inspections." />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Department</Th>
                <Th>Purpose &amp; Justification</Th>
                <Th>Requested By</Th>
                <Th>Timestamp</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {state.identityReviews.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                  <Td className="font-mono text-[12.5px] font-semibold">{rec.feedbackRef}</Td>
                  <Td>{rec.department}</Td>
                  <Td>
                    <div className="font-medium text-[#172B45]">{rec.purpose}</div>
                    <div className="text-[12px] text-[#64748B] max-w-md">{rec.reason}</div>
                  </Td>
                  <Td className="text-[12.5px] text-[#475569]">{rec.requestedBy}</Td>
                  <Td className="font-mono text-[11.5px] whitespace-nowrap">{rec.timestamp}</Td>
                  <Td><StatusText label={rec.status} tone={rec.status === 'Approved' ? 'success' : 'info'} /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'accounts') {
    return (
      <div className="space-y-6">
        <PageHeader title="Leadership & Account Directory" subtitle="Institutional role coverage across all departments." />
        <Panel noPadding>
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Account</Th>
                <Th>Role</Th>
                <Th>Department</Th>
                <Th>MFA</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {state.users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{u.name}</div>
                    <div className="text-[12px] font-mono text-[#64748B]">{u.email}</div>
                  </Td>
                  <Td>{u.role}</Td>
                  <Td className="text-[#475569]">{u.department}</Td>
                  <Td><StatusText label={u.mfaEnabled ? 'Enabled' : 'Pending'} tone={u.mfaEnabled ? 'success' : 'warning'} /></Td>
                  <Td><StatusText label={u.status} tone={u.status === 'Active' ? 'success' : 'warning'} /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>
      </div>
    );
  }

  if (activePage === 'intelligence' || activePage === 'attendance' || activePage === 'settings') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={
            activePage === 'intelligence'
              ? 'Feedback Intelligence'
              : activePage === 'attendance'
              ? 'Institution Attendance Overview'
              : 'Executive Settings'
          }
          subtitle="Institution-wide academic monitoring across 33 active divisions."
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title="Institutional Trend (8 Weeks)">
            <TrendLineChart
              labels={WEEK_LABELS}
              minY={68}
              maxY={92}
              series={[
                { label: 'Attendance', color: '#0F766E', values: avgWeeklyAttendance },
                { label: 'Understanding', color: '#2563EB', values: avgWeeklyUnderstanding },
              ]}
            />
          </Panel>
          <Panel title="Department Benchmarks">
            <ComparisonBarChart
              targetValue={80}
              items={state.departments.map((d) => ({
                label: d.name,
                value: activePage === 'attendance' ? d.attendanceRate : d.avgUnderstanding,
                color: activePage === 'attendance' ? '#0F766E' : '#2563EB',
              }))}
            />
          </Panel>
        </div>
      </div>
    );
  }

  // Default: Director Executive Overview
  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Overview"
        subtitle="NMIET Institution-Wide Academic Intelligence · Term VI · Synthetic Demonstration Data"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('reports')}>
              <Download className="w-3.5 h-3.5" />
              <span>Export Pack</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => onNavigate('governance')}>
              Governance Centre
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricBlock label="Total Students" value={rollup.totalStudents.toLocaleString()} meta={`${rollup.totalDepartments} departments · ${rollup.totalDivisions} divisions`} />
        <MetricBlock label="Total Faculty" value={rollup.totalTeachers} meta="Mapped across active subjects" />
        <MetricBlock label="Institution Attendance" value={`${rollup.attendanceRate}%`} meta="Weighted across enrolled cohorts" tone="teal" />
        <MetricBlock label="Avg Understanding" value={`${rollup.avgUnderstanding}%`} meta={`${rollup.feedbackParticipation}% feedback participation`} tone="accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel
          title="Attendance & Understanding Trajectory"
          subtitle="Weighted 8-week institutional averages"
          className="lg:col-span-7"
        >
          <TrendLineChart
            labels={WEEK_LABELS}
            minY={68}
            maxY={92}
            series={[
              { label: 'Attendance', color: '#0F766E', values: avgWeeklyAttendance },
              { label: 'Understanding', color: '#2563EB', values: avgWeeklyUnderstanding },
            ]}
          />
        </Panel>

        <Panel
          title="Understanding Distribution by Department"
          subtitle="Supporting targeted academic intervention"
          className="lg:col-span-5"
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate('comparison')}>
              Compare
            </Button>
          }
        >
          <ComparisonBarChart
            targetValue={80}
            targetLabel="Benchmark: 80%"
            items={state.departments.map((d) => ({
              label: d.code,
              sublabel: d.name,
              value: d.avgUnderstanding,
              color: d.avgUnderstanding >= 80 ? '#2563EB' : '#D97706',
            }))}
          />
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel
          title="Open Risks & Exceptions"
          subtitle={`${state.risks.filter((r) => r.status !== 'Resolved').length} active items requiring oversight`}
          className="lg:col-span-7"
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate('risks')}>
              View all
            </Button>
          }
          noPadding
        >
          <DataTableWrap>
            <thead>
              <tr>
                <Th>Exception</Th>
                <Th>Department</Th>
                <Th>Severity</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {state.risks.slice(0, 4).map((r) => (
                <tr key={r.id} className="hover:bg-[#F8FAFC]">
                  <Td>
                    <div className="font-medium text-[#172B45]">{r.title}</div>
                    <div className="text-[12px] text-[#64748B]">{r.category}</div>
                  </Td>
                  <Td className="text-[#475569] whitespace-nowrap">{r.department}</Td>
                  <Td><StatusText label={r.severity} tone={r.severity === 'High' ? 'error' : r.severity === 'Medium' ? 'warning' : 'neutral'} /></Td>
                  <Td><StatusText label={r.status} tone={r.status === 'Resolved' ? 'success' : r.status === 'Under Review' ? 'info' : 'warning'} /></Td>
                </tr>
              ))}
            </tbody>
          </DataTableWrap>
        </Panel>

        <Panel
          title="Pending Governance Decisions"
          className="lg:col-span-5"
        >
          <div className="space-y-4">
            {state.templates
              .filter((t) => t.status === 'Pending Approval')
              .map((t) => (
                <div key={t.id} className="pb-4 border-b border-[#EEF2F6]">
                  <div className="text-[13.5px] font-semibold text-[#172B45]">{t.name} ({t.version})</div>
                  <p className="mt-1 text-[12.5px] text-[#64748B]">{t.summary}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="primary" onClick={() => onApproveTemplate(t.id)}>
                      Approve Template
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => onNavigate('governance')}>
                      Inspect
                    </Button>
                  </div>
                </div>
              ))}
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#64748B]">Open institutional actions</span>
              <span className="font-mono font-semibold text-[#172B45]">{rollup.openActions}</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#64748B]">Logged identity inspections</span>
              <span className="font-mono font-semibold text-[#172B45]">{state.identityReviews.length}</span>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
