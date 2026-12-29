"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CheckCheck,
  CheckSquare,
  FileText,
  FolderKanban,
  Headphones,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wifi,
  WifiOff,
  X,
  AlarmClock,
  BookOpen,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useNotificationsWs, type WsEvent } from "@/lib/ws";
import { api } from "@/lib/api";
import type { NotificationItem, PageResponse } from "@/lib/types";
import { cn, formatDateTime, getInitials } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    title: "Sales",
    items: [
      { label: "Accounts", href: "/sales/accounts", icon: Building2 },
      { label: "Contacts", href: "/sales/contacts", icon: Users },
      { label: "Leads", href: "/sales/leads", icon: Target },
      { label: "Opportunities", href: "/sales/opportunities", icon: TrendingUp },
    ],
  },
  {
    title: "Activity",
    items: [
      { label: "Tasks", href: "/activity/tasks", icon: CheckSquare },
      { label: "Emails", href: "/activity/emails", icon: Mail },
      { label: "Notes & Stream", href: "/activity/notes", icon: MessageSquare },
      { label: "Reminders", href: "/activity/reminders", icon: AlarmClock },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Documents", href: "/docs", icon: FileText },
      { label: "Cases", href: "/support/cases", icon: Headphones },
      { label: "Knowledge Base", href: "/support/kb", icon: BookOpen },
      { label: "Marketing", href: "/marketing", icon: Megaphone },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings & Admin", href: "/settings", icon: Settings }],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, loading, logout } = useAuth();
  const toast = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const isAuthPage = pathname === "/login";

  const fetchUnread = useCallback(async () => {
    if (!token) return;
    try {
      const count = await api.get<number | { count?: number; notReadCount?: number }>(
        "/api/Notification/action/notReadCount"
      );
      if (typeof count === "number") setUnreadCount(count);
      else setUnreadCount(count?.count ?? count?.notReadCount ?? 0);
    } catch {
      // ignore background poll failures
    }
  }, [token]);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const page = await api.get<PageResponse<NotificationItem>>("/api/Notification", {
        offset: 0,
        maxSize: 12,
        orderBy: "createdAt",
        order: "desc",
      });
      setNotifications(page?.list ?? []);
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    if (!loading && !token && !isAuthPage) {
      router.replace("/login");
    }
  }, [loading, token, isAuthPage, router]);

  useEffect(() => {
    if (token && !isAuthPage) {
      fetchUnread();
    }
  }, [token, isAuthPage, fetchUnread]);

  const handleWsEvent = useCallback(
    (evt: WsEvent) => {
      const eventName = evt.event || "notification";
      toast.info(`Live event: ${eventName}`, evt.entityType ? `${evt.entityType} updated` : undefined);
      fetchUnread();
      if (notifOpen) fetchNotifications();
    },
    [toast, fetchUnread, fetchNotifications, notifOpen]
  );

  const { connected } = useNotificationsWs(isAuthPage ? null : token, handleWsEvent);

  const markRead = async (id: string) => {
    try {
      await api.post(`/api/Notification/${id}/markRead`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      toast.error("Failed to mark notification read");
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/api/Notification/action/markAllRead");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (loading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <p className="text-sm font-medium text-slate-600">Loading HTI CRM...</p>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <FolderKanban className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">HTI CRM</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Enterprise Suite
            </p>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800/80 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/90 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
            {getInitials(user?.name || user?.email)}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name || "CRM User"}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {user?.email || user?.orgId?.slice(0, 8)}
            </p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                ORG: {user?.orgId ? `${user.orgId.slice(0, 8)}…` : "default"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset sm:inline-flex",
                connected
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-slate-100 text-slate-500 ring-slate-200"
              )}
            >
              {connected ? (
                <Wifi className="h-3 w-3" />
              ) : (
                <WifiOff className="h-3 w-3" />
              )}
              {connected ? "Live" : "Offline"}
            </span>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) fetchNotifications();
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-semibold text-slate-900">
                        Notifications
                      </p>
                      <button
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs text-slate-500">
                          You&apos;re all caught up!
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => !n.isRead && markRead(n.id)}
                            className={cn(
                              "flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-slate-50",
                              !n.isRead && "bg-indigo-50/40"
                            )}
                          >
                            <span
                              className={cn(
                                "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                                n.isRead ? "bg-slate-200" : "bg-indigo-600"
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-slate-900">
                                {n.type}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {n.relatedType ? `${n.relatedType} · ` : ""}
                                {formatDateTime(n.createdAt)}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
