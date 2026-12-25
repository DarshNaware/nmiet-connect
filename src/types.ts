export type PortalRole = 'landing' | 'student' | 'teacher' | 'hod' | 'director' | 'dedsec';

export type TriAnswer = 'Yes' | 'Partially' | 'No';

export interface NotificationItem {
  id: string;
  role: Exclude<PortalRole, 'landing'>;
  title: string;
  message: string;
  time: string;
  read: boolean;
  tone: 'info' | 'warning' | 'success' | 'error';
}

export interface FeedbackSubmission {
  lectureId: string;
  understanding: number; // 0-100
  rating: number; // 1-5
  clarity: TriAnswer;
  engagement: TriAnswer;
  relevance: TriAnswer;
  suggestion: string;
  submittedAt: string;
  verificationMethod: 'camera_challenge' | 'manual_fallback' | 'none';
  challengeCode?: string;
}

export interface TriBreakdown {
  yes: number;
  partially: number;
  no: number;
}

export interface LectureRecord {
  id: string;
  code: string;
  subject: string;
  department: string;
  division: string;
  teacherName: string;
  room: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'Active' | 'Upcoming' | 'Completed';
  topic: string;
  enrolledCount: number;
  attendedCount: number;
  feedbackCount: number;
  avgUnderstanding: number;
  avgRating: number;
  ratingDistribution: [number, number, number, number, number]; // counts for 1, 2, 3, 4, 5
  clarity: TriBreakdown;
  engagement: TriBreakdown;
  relevance: TriBreakdown;
  learningGaps: string[];
  suggestions: string[]; // Always de-identified
  teachingRecommendations: string[];
  studentAttended?: boolean;
  studentFeedbackSubmitted?: boolean;
  challengeCode: string;
}

export interface AttendanceHistoryRow {
  id: string;
  date: string;
  subject: string;
  code: string;
  time: string;
  room: string;
  method: 'Classroom Challenge' | 'Manual Verification' | 'Faculty Override';
  status: 'Present' | 'Absent' | 'Pending';
  feedbackStatus: 'Submitted' | 'Pending' | 'Not Required';
}

export interface ImprovementAction {
  id: string;
  lectureRef: string;
  subject: string;
  division: string;
  owner: string;
  department: string;
  title: string;
  rationale: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Completed';
}

export interface TeacherRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  subjects: string[];
  divisions: string[];
  status: 'Active' | 'Pending Invite' | 'On Leave' | 'Suspended';
  lecturesConducted: number;
  participationRate: number;
  avgUnderstanding: number;
  lastActive: string;
}

export interface DepartmentSummary {
  id: string;
  code: string;
  name: string;
  hod: string;
  students: number;
  teachers: number;
  divisions: number;
  activeSubjects: number;
  attendanceRate: number;
  feedbackParticipation: number;
  avgUnderstanding: number;
  avgRating: number;
  openActions: number;
  trendDelta: number; // change in understanding pts vs prior month
  weeklyUnderstanding: number[];
  weeklyAttendance: number[];
}

export interface IdentityReviewRecord {
  id: string;
  feedbackRef: string;
  department: string;
  purpose: string;
  reason: string;
  requestedBy: string;
  role: string;
  timestamp: string;
  status: 'Logged' | 'Approved' | 'Rejected';
}

export interface QuestionTemplate {
  id: string;
  name: string;
  version: string;
  scope: string;
  status: 'Active' | 'Draft' | 'Pending Approval' | 'Archived';
  questionCount: number;
  updatedAt: string;
  author: string;
  summary: string;
}

export interface GovernancePolicy {
  id: string;
  name: string;
  scope: string;
  description: string;
  enabled: boolean;
  lastUpdated: string;
}

export interface RiskException {
  id: string;
  category: 'Attendance Dispute' | 'Low Participation' | 'Data Quality' | 'Pending Action' | 'Security Incident';
  department: string;
  title: string;
  detail: string;
  severity: 'High' | 'Medium' | 'Low';
  raisedAt: string;
  owner: string;
  status: 'Open' | 'Under Review' | 'Resolved';
}

export interface SystemServiceStatus {
  id: string;
  name: string;
  layer: string;
  status: 'Operational' | 'Degraded' | 'Scheduled';
  uptime: string;
  latencyMs: number;
  lastChecked: string;
}

export interface LifecycleUser {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Teacher' | 'HOD' | 'Director' | 'DEDSEC Admin';
  department: string;
  status: 'Active' | 'Invited' | 'Suspended' | 'Recovery Pending';
  mfaEnabled: boolean;
  lastLogin: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  category: 'Identity Access' | 'Authentication' | 'User Lifecycle' | 'Configuration' | 'Backup' | 'Demo Environment';
  action: string;
  target: string;
  outcome: 'Recorded' | 'Success' | 'Denied' | 'Alert';
  note: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  event: string;
  actor: string;
  location: string;
  severity: 'Info' | 'Warning' | 'Critical';
  status: 'Normal' | 'Investigating' | 'Blocked';
}

export interface BackupSnapshot {
  id: string;
  createdAt: string;
  type: 'Scheduled' | 'Manual';
  sizeGb: string;
  checksum: string;
  status: 'Verified' | 'Restorable';
}

export interface DemoActivityItem {
  id: string;
  timestamp: string;
  actor: string;
  description: string;
}

export interface PlatformState {
  lectures: LectureRecord[];
  attendanceHistory: AttendanceHistoryRow[];
  actions: ImprovementAction[];
  teachers: TeacherRecord[];
  departments: DepartmentSummary[];
  identityReviews: IdentityReviewRecord[];
  templates: QuestionTemplate[];
  policies: GovernancePolicy[];
  risks: RiskException[];
  services: SystemServiceStatus[];
  users: LifecycleUser[];
  auditLogs: AuditLogEntry[];
  securityEvents: SecurityEvent[];
  backups: BackupSnapshot[];
  demoActivity: DemoActivityItem[];
  notifications: NotificationItem[];
  attendanceDisputeMode: 'Strict Challenge' | 'Balanced Fallback' | 'Faculty Assisted';
}
