import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  X,
  Check,
  GraduationCap,
  BookOpenCheck,
  Building2,
  Landmark,
  Terminal,
} from 'lucide-react';
import type { NotificationItem, PortalRole } from '../../types';
import { DEMO_PROFILES } from '../../data/seedData';
import { BrandMark } from '../ui/Primitives';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

const ROLE_META: Record<
  Exclude<PortalRole, 'landing'>,
  {
    label: string;
    short: string;
    icon: React.ComponentType<{ className?: string }>;
    scope: string;
  }
> = {
  student: { label: 'Student Portal', short: 'Student', icon: GraduationCap, scope: 'TE Computer · Div A' },
  teacher: { label: 'Teacher Dashboard', short: 'Teacher', icon: BookOpenCheck, scope: 'Faculty · COMP' },
  hod: { label: 'HOD Dashboard', short: 'HOD', icon: Building2, scope: 'Computer Engineering' },
  director: { label: 'Director Dashboard', short: 'Director', icon: Landmark, scope: 'Institution Governance' },
  dedsec: { label: 'DEDSEC Console', short: 'DEDSEC', icon: Terminal, scope: 'System Operations' },
};

export function AppShell({
  role,
  navItems,
  activePage,
  onNavigate,
  onSwitchRole,
  onExitToLanding,
  onResetDemo,
  notifications,
  onMarkAllNotificationsRead,
  searchQuery,
  onSearchChange,
  children,
}: {
  role: Exclude<PortalRole, 'landing'>;
  navItems: NavItem[];
  activePage: string;
  onNavigate: (pageId: string) => void;
  onSwitchRole: (role: Exclude<PortalRole, 'landing'>) => void;
  onExitToLanding: () => void;
  onResetDemo: () => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const roleRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const isDedsec = role === 'dedsec';
  const profile = DEMO_PROFILES[role];
  const roleMeta = ROLE_META[role];
  const activeNav = navItems.find((n) => n.id === activePage) ?? navItems[0];
  const roleNotifications = notifications.filter((n) => n.role === role);
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setRoleMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#E2E8F0] shrink-0">
        <button
          type="button"
          onClick={onExitToLanding}
          className="cursor-pointer whitespace-nowrap shrink-0"
          title="Return to landing page"
        >
          <BrandMark compact technical={isDedsec} />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-[#64748B] hover:text-[#172B45] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-[#EEF2F6]">
        <div className={`text-[11px] font-medium ${isDedsec ? 'font-mono text-[#172B45]' : 'text-[#64748B]'}`}>
          {roleMeta.label}
        </div>
        <div className="text-[12.5px] font-medium text-[#172B45] truncate mt-0.5">
          {roleMeta.scope}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto thin-scroll px-2.5 py-3 space-y-0.5" aria-label="Portal navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === activePage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors cursor-pointer text-left ${
                active
                  ? isDedsec
                    ? 'bg-[#172B45] text-white'
                    : 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172B45]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-[16px] h-[16px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.count !== undefined && item.count > 0 ? (
                <span
                  className={`text-[11px] font-mono tabular-nums shrink-0 ${
                    active ? (isDedsec ? 'text-[#5EEAD4]' : 'text-[#2563EB]') : 'text-[#64748B]'
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E2E8F0] space-y-1 shrink-0">
        <button
          type="button"
          onClick={onExitToLanding}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[12.5px] font-medium text-[#64748B] hover:text-[#172B45] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Overview Landing</span>
        </button>
        <div className="px-3 pt-1.5 text-[11px] text-[#64748B]">
          Demo Mode · Synthetic Data
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[264px] max-w-[85vw] h-full shadow-xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-[#172B45]/35"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-[#172B45] hover:bg-[#F1F5F9] rounded-md cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] min-w-0 truncate">
              <span className={`hidden sm:inline text-[#64748B] truncate ${isDedsec ? 'font-mono text-[12px]' : ''}`}>
                {roleMeta.short}
              </span>
              <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">/</span>
              <span className={`font-semibold text-[#172B45] truncate ${isDedsec ? 'font-mono text-[12.5px]' : ''}`}>
                {activeNav?.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Global Quick Filter Search */}
            <div className="hidden md:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter current view..."
                aria-label="Filter current view"
                className="w-44 lg:w-52 h-8 pl-8 pr-3 text-[12.5px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#172B45] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle filter search"
              className="md:hidden p-2 text-[#475569] hover:text-[#172B45] hover:bg-[#F1F5F9] rounded-md cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Demo Role Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                type="button"
                onClick={() => {
                  setRoleMenuOpen((v) => !v);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                aria-expanded={roleMenuOpen}
                aria-haspopup="menu"
                className="h-8 px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#172B45] bg-white border border-[#CBD5E1] hover:border-[#2563EB] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="hidden sm:inline text-[#64748B] font-normal">Role:</span>
                <span>{roleMeta.short}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {roleMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Demo role switcher"
                  className="absolute right-0 mt-1.5 w-64 bg-white border border-[#E2E8F0] rounded-lg shadow-[0_12px_32px_rgba(23,43,69,0.14)] py-1.5 z-40"
                >
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-[#64748B] border-b border-[#EEF2F6]">
                    Demo Role Switcher
                  </div>
                  {(Object.keys(ROLE_META) as Array<Exclude<PortalRole, 'landing'>>).map((r) => {
                    const meta = ROLE_META[r];
                    const RIcon = meta.icon;
                    const active = r === role;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          onSwitchRole(r);
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-[13px] transition-colors cursor-pointer ${
                          active ? 'bg-[#EFF6FF] text-[#2563EB] font-medium' : 'text-[#172B45] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <RIcon className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            <span className="block leading-tight">{meta.label}</span>
                            <span className="block text-[11px] text-[#64748B] font-normal mt-0.5">{meta.scope}</span>
                          </span>
                        </span>
                        {active ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setRoleMenuOpen(false);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative p-2 text-[#475569] hover:text-[#172B45] hover:bg-[#F1F5F9] rounded-md transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 ? (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-1.5 w-80 max-w-[90vw] bg-white border border-[#E2E8F0] rounded-lg shadow-[0_12px_32px_rgba(23,43,69,0.14)] z-40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#EEF2F6] flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-[#172B45]">Notifications</span>
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-[12px] font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF2F6]">
                    {roleNotifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-[12.5px] text-[#64748B]">
                        No notifications for this role.
                      </div>
                    ) : (
                      roleNotifications.map((n) => (
                        <div key={n.id} className={`px-4 py-3 ${n.read ? 'bg-white' : 'bg-[#F8FAFC]'}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-[#172B45]">{n.title}</span>
                            <span className="text-[11px] text-[#64748B] whitespace-nowrap">{n.time}</span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#64748B] leading-snug">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setRoleMenuOpen(false);
                  setNotifOpen(false);
                }}
                aria-label="Account profile menu"
                className="w-8 h-8 rounded-md bg-[#172B45] text-white text-[12px] font-semibold flex items-center justify-center hover:bg-[#1E3A5F] transition-colors cursor-pointer shrink-0"
              >
                {profile.initials}
              </button>

              {profileOpen ? (
                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-[#E2E8F0] rounded-lg shadow-[0_12px_32px_rgba(23,43,69,0.14)] z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#EEF2F6]">
                    <div className="text-[13.5px] font-semibold text-[#172B45]">{profile.name}</div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">{profile.subtitle}</div>
                    <div className="text-[11px] font-mono text-[#64748B] mt-1 truncate">{profile.email}</div>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onResetDemo();
                      }}
                      className="w-full px-4 py-2 text-left text-[12.5px] text-[#172B45] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Reset demo data</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onExitToLanding();
                      }}
                      className="w-full px-4 py-2 text-left text-[12.5px] text-[#172B45] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Exit to landing page</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Mobile search bar */}
        {searchOpen ? (
          <div className="md:hidden bg-white border-b border-[#E2E8F0] px-4 py-2.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter current view..."
              aria-label="Filter current view"
              className="w-full h-9 px-3 text-[13px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#172B45] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              autoFocus
            />
          </div>
        ) : null}

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
