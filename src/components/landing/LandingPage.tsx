import React, { useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  BookOpenCheck,
  Building2,
  Landmark,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import type { PortalRole } from '../../types';
import { CAMPUS_HERO_IMAGE, LECTURE_HALL_IMAGE } from '../../data/seedData';
import { BrandMark } from '../ui/Primitives';

interface RoleOption {
  id: Exclude<PortalRole, 'landing'>;
  index: string;
  title: string;
  audience: string;
  summary: string;
  highlights: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'student',
    index: '01',
    title: 'Student Portal',
    audience: 'Learners · Desktop & Mobile',
    summary: 'Daily timetable, simulated classroom attendance verification, and guided 6-question lecture feedback.',
    highlights: 'Timetable · Feedback flow · Attendance challenge',
    icon: GraduationCap,
    accent: 'text-[#2563EB]',
  },
  {
    id: 'teacher',
    index: '02',
    title: 'Teacher Dashboard',
    audience: 'Faculty · De-identified insights',
    summary: 'Aggregated understanding metrics, star distributions, recurring learning gaps, and daily teaching digests.',
    highlights: 'Lecture reports · Daily digest · Improvement actions',
    icon: BookOpenCheck,
    accent: 'text-[#0F766E]',
  },
  {
    id: 'hod',
    index: '03',
    title: 'HOD Dashboard',
    audience: 'Department leadership',
    summary: 'Faculty assignment management, participation trends, feedback review, and audited identity access workflows.',
    highlights: 'Teacher roster · Identity review · Templates',
    icon: Building2,
    accent: 'text-[#172B45]',
  },
  {
    id: 'director',
    index: '04',
    title: 'Director Dashboard',
    audience: 'Executive governance',
    summary: 'Institution-wide attendance and comprehension comparisons, policy governance, risk tracking, and exports.',
    highlights: 'Dept comparison · Governance · Risk register',
    icon: Landmark,
    accent: 'text-[#2563EB]',
  },
  {
    id: 'dedsec',
    index: '05',
    title: 'DEDSEC Admin Console',
    audience: 'Technical operations',
    summary: 'Simulated system health monitoring, user lifecycle management, security events, backups, and demo reset.',
    highlights: 'Health status · Audit ledger · Demo environment',
    icon: Terminal,
    accent: 'text-[#172B45]',
  },
];

export function LandingPage({
  onSelectRole,
}: {
  onSelectRole: (role: Exclude<PortalRole, 'landing'>) => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[#172B45] flex flex-col">
      {/* Strict 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark />
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#64748B]"
          >
            <button
              type="button"
              onClick={() => scrollTo('portals')}
              className="hover:text-[#172B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Portals
            </button>
            <button
              type="button"
              onClick={() => scrollTo('purpose')}
              className="hover:text-[#172B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Purpose
            </button>
            <button
              type="button"
              onClick={() => scrollTo('capabilities')}
              className="hover:text-[#172B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollTo('privacy')}
              className="hover:text-[#172B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Privacy
            </button>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectRole('student')}
              className="px-4 py-2 text-[13px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Enter Portal
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 -mr-2 text-[#172B45] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-[14px] font-medium text-[#475569]">
              <button type="button" onClick={() => scrollTo('portals')} className="text-left py-1.5 cursor-pointer">
                Portals
              </button>
              <button type="button" onClick={() => scrollTo('purpose')} className="text-left py-1.5 cursor-pointer">
                Purpose
              </button>
              <button type="button" onClick={() => scrollTo('capabilities')} className="text-left py-1.5 cursor-pointer">
                Capabilities
              </button>
              <button type="button" onClick={() => scrollTo('privacy')} className="text-left py-1.5 cursor-pointer">
                Privacy
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectRole('student');
              }}
              className="w-full py-2.5 text-[13.5px] font-medium text-white bg-[#2563EB] rounded-md cursor-pointer"
            >
              Enter Portal
            </button>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-[13px] font-medium text-[#0F766E] tracking-normal">
                  Nutan Maharashtra Institute of Engineering &amp; Technology
                </p>
                <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.35rem)] leading-[1.08] font-semibold text-[#172B45] max-w-[18ch]">
                  Academic Feedback. Attendance. Teaching Intelligence.
                </h1>
                <p className="mt-5 text-[15.5px] leading-[1.65] text-[#64748B] max-w-[54ch]">
                  An institution-grade academic workspace connecting every lecture room to structured,
                  privacy-preserving faculty insights, verified attendance records, and department governance.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollTo('portals')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Enter Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectRole('director')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#172B45] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Preview Director View
                  </button>
                </div>

                <p className="mt-6 text-[12.5px] text-[#64748B]">
                  Interactive prototype · Synthetic demonstration dataset · Instant role switching enabled
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full h-full min-h-[280px] lg:min-h-[420px] rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                  <img
                    src={CAMPUS_HERO_IMAGE}
                    alt="NMIET sunlit campus atrium and timber louver corridor"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#172B45]/80 via-[#172B45]/35 to-transparent px-5 pb-4 pt-12">
                    <p className="text-[12.5px] text-white/90 font-medium">
                      One connected record across five academic departments
                    </p>
                    <p className="text-[11.5px] text-white/75 mt-0.5 tabular-nums">
                      Computer · IT · Electronics &amp; Telecom · Mechanical · AI &amp; Data Science
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quiet Institutional Summary Row */}
            <div className="mt-12 pt-8 border-t border-[#EEF2F6] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="text-[24px] font-semibold text-[#172B45] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  2,020
                </div>
                <div className="text-[12.5px] text-[#64748B] mt-0.5">Students in synthetic demo cohort</div>
              </div>
              <div>
                <div className="text-[24px] font-semibold text-[#172B45] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  94
                </div>
                <div className="text-[12.5px] text-[#64748B] mt-0.5">Faculty profiles across 5 departments</div>
              </div>
              <div>
                <div className="text-[24px] font-semibold text-[#172B45] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  84.3%
                </div>
                <div className="text-[12.5px] text-[#64748B] mt-0.5">Weighted attendance baseline</div>
              </div>
              <div>
                <div className="text-[24px] font-semibold text-[#0F766E] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  100%
                </div>
                <div className="text-[12.5px] text-[#64748B] mt-0.5">De-identified teacher feedback views</div>
              </div>
            </div>
          </div>
        </section>

        {/* Five Portal Role Selection */}
        <section id="portals" className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[12.5px] font-medium text-[#2563EB]">Interactive Demonstration</p>
                <h2 className="mt-1.5 text-[28px] leading-tight font-semibold text-[#172B45]">
                  Select a portal to explore
                </h2>
              </div>
              <p className="text-[13.5px] text-[#64748B] max-w-md">
                Every role opens immediately with simulated session data. Switch portals anytime using the Demo Role Switcher in the top navigation bar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {ROLE_OPTIONS.map((role, i) => {
                const Icon = role.icon;
                const colSpan = i < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => onSelectRole(role.id)}
                    className={`${colSpan} group text-left bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg p-6 transition-all flex flex-col justify-between cursor-pointer`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] ${role.accent}`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </span>
                        <span className="text-[12px] font-mono text-[#64748B] tabular-nums">
                          {role.index}
                        </span>
                      </div>

                      <h3 className="mt-5 text-[17px] font-semibold text-[#172B45] group-hover:text-[#2563EB] transition-colors">
                        {role.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] text-[#64748B]">{role.audience}</p>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
                        {role.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="text-[#64748B] truncate">{role.highlights}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#2563EB] shrink-0 whitespace-nowrap">
                        Open
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Purpose & Mechanism */}
        <section id="purpose" className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-5">
                <div className="w-full h-full min-h-[260px] rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                  <img
                    src={LECTURE_HALL_IMAGE}
                    alt="Modern NMIET tiered lecture hall with daylight windows"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-[12.5px] font-medium text-[#0F766E]">Platform Purpose</p>
                <h2 className="mt-1.5 text-[28px] leading-tight font-semibold text-[#172B45]">
                  Closing the gap between what is taught and what students retain
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.68] text-[#64748B] max-w-[62ch]">
                  Traditional end-of-semester surveys arrive months too late to help an active classroom.
                  NMIET CONNECT shifts academic listening to the end of each lecture, combining structured
                  comprehension signals with verified attendance so faculty can adjust pacing the very next day.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#EEF2F6]">
                  <div>
                    <div className="text-[13px] font-semibold text-[#172B45]">01. Capture in 45 seconds</div>
                    <p className="mt-1.5 text-[13px] text-[#64748B] leading-relaxed">
                      Students verify presence and share structured comprehension signals from their mobile browser.
                    </p>
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-[#172B45]">02. Aggregate privately</div>
                    <p className="mt-1.5 text-[13px] text-[#64748B] leading-relaxed">
                      Faculty see class-wide patterns, clarity breakdowns, and themes without individual student exposure.
                    </p>
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-[#172B45]">03. Act and measure</div>
                    <p className="mt-1.5 text-[13px] text-[#64748B] leading-relaxed">
                      Daily digests translate recurring gaps into trackable teaching actions across divisions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Overview */}
        <section id="capabilities" className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-[12.5px] font-medium text-[#2563EB]">Core Capabilities</p>
              <h2 className="mt-1.5 text-[28px] leading-tight font-semibold text-[#172B45]">
                Structured for daily faculty workflows and executive review
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E2E8F0] border border-[#E2E8F0] rounded-lg overflow-hidden">
              {[
                {
                  num: '01',
                  title: 'Verified Attendance',
                  body: 'Classroom challenge codes paired with a simulated camera capture step and accessible manual fallback.',
                },
                {
                  num: '02',
                  title: 'Lecture Intelligence',
                  body: 'Understanding sliders, star distributions, and Yes / Partially / No breakdowns consolidated into one report.',
                },
                {
                  num: '03',
                  title: 'Department Governance',
                  body: 'Versioned question templates, division assignments, and distribution-led cross-department comparisons.',
                },
                {
                  num: '04',
                  title: 'Operational Integrity',
                  body: 'Immutable simulated audit records, backup checkpoints, security alerts, and controlled demo reset tools.',
                },
              ].map((item) => (
                <div key={item.num} className="bg-white p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-[12px] font-mono text-[#64748B] tabular-nums">{item.num}</div>
                    <h3 className="mt-3 text-[15.5px] font-semibold text-[#172B45]">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Trust Band */}
        <section id="privacy" className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0F766E]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Privacy by Architecture</span>
                </div>
                <h2 className="mt-2 text-[22px] font-semibold text-[#172B45]">
                  Honest student feedback depends on institutional trust
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#64748B]">
                  Teachers never see which student submitted a response. Controlled identity review is restricted to authorized HOD and Director roles for documented policy exceptions, with every access logged permanently.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-[13px] text-[#172B45] shrink-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>De-identified faculty reports</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>Minimum cohort threshold (n ≥ 5)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>Justification-locked identity review</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>Full audit ledger traceability</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="bg-[#F8FAFC]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-[#64748B]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-[#172B45]" style={{ fontFamily: 'var(--font-display)' }}>
              NMIET CONNECT
            </span>
            <span aria-hidden="true">·</span>
            <span>Academic Feedback, Attendance &amp; Teaching Intelligence</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>Frontend Demonstration Prototype</span>
            <span aria-hidden="true">·</span>
            <span>Synthetic Data Only</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
