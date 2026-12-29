"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckSquare,
  FileText,
  Headphones,
  Mail,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type {
  Account,
  EmailItem,
  Lead,
  Opportunity,
  PageResponse,
  SupportCase,
  TaskItem,
} from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface DashboardStats {
  accounts: number;
  leads: number;
  opportunities: number;
  pipelineValue: number;
  tasks: number;
  emails: number;
  cases: number;
  recentTasks: TaskItem[];
  recentEmails: EmailItem[];
  chartData: Array<{ name: string; count: number }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    accounts: 0,
    leads: 0,
    opportunities: 0,
    pipelineValue: 0,
    tasks: 0,
    emails: 0,
    cases: 0,
    recentTasks: [],
    recentEmails: [],
    chartData: [],
  });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const safeGet = <T,>(url: string, params?: Record<string, string | number>) =>
        api.get<PageResponse<T>>(url, params).catch(() => ({ list: [] as T[], total: 0, maxSize: 20 }));

      const [acc, leads, opps, tasks, emails, cases] = await Promise.all([
        safeGet<Account>("/api/Account", { page: 1, maxSize: 5 }),
        safeGet<Lead>("/api/Lead", { page: 1, maxSize: 5 }),
        safeGet<Opportunity>("/api/Opportunity", { page: 1, maxSize: 50 }),
        safeGet<TaskItem>("/api/Task", { page: 1, maxSize: 5, orderBy: "createdAt", order: "desc" }),
        safeGet<EmailItem>("/api/Email", { page: 1, maxSize: 5, orderBy: "createdAt", order: "desc" }),
        safeGet<SupportCase>("/api/Case", { page: 1, maxSize: 5 }),
      ]);

      if (!active) return;

      const pipelineValue = (opps.list || []).reduce(
        (sum, o) => sum + (Number(o.amount) || 0),
        0
      );

      setStats({
        accounts: acc.total ?? acc.list?.length ?? 0,
        leads: leads.total ?? leads.list?.length ?? 0,
        opportunities: opps.total ?? opps.list?.length ?? 0,
        pipelineValue,
        tasks: tasks.total ?? tasks.list?.length ?? 0,
        emails: emails.total ?? emails.list?.length ?? 0,
        cases: cases.total ?? cases.list?.length ?? 0,
        recentTasks: tasks.list || [],
        recentEmails: emails.list || [],
        chartData: [
          { name: "Accounts", count: acc.total ?? 0 },
          { name: "Leads", count: leads.total ?? 0 },
          { name: "Deals", count: opps.total ?? 0 },
          { name: "Tasks", count: tasks.total ?? 0 },
          { name: "Emails", count: emails.total ?? 0 },
          { name: "Cases", count: cases.total ?? 0 },
        ],
      });
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const kpis = [
    {
      label: "Pipeline Value",
      value: loading ? "—" : formatCurrency(stats.pipelineValue),
      sub: `${stats.opportunities} open opportunities`,
      href: "/sales/opportunities",
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Accounts",
      value: loading ? "—" : stats.accounts.toLocaleString(),
      sub: "Active organizations",
      href: "/sales/accounts",
      icon: Building2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Leads",
      value: loading ? "—" : stats.leads.toLocaleString(),
      sub: "Sales prospects",
      href: "/sales/leads",
      icon: Target,
      color: "text-violet-600 bg-violet-50",
    },
    {
      label: "Open Tasks",
      value: loading ? "—" : stats.tasks.toLocaleString(),
      sub: `${stats.emails} emails tracked`,
      href: "/activity/tasks",
      icon: CheckSquare,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live snapshot across Sales, Activity, Documents, and Support.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/sales/accounts" className="btn-secondary">
            <Building2 className="h-4 w-4" />
            New Account
          </Link>
          <Link href="/activity/emails" className="btn-primary">
            <Mail className="h-4 w-4" />
            Compose Email
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              href={k.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${k.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-indigo-500" />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500">{k.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                {k.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{k.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Chart + Quick Links */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                CRM Module Volume
              </h2>
              <p className="text-xs text-slate-500">
                Total active records across core workspace modules
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Jump straight into key workflows
          </p>
          <div className="mt-4 space-y-2.5">
            {[
              { label: "Manage Tasks", desc: "Track follow-ups & due dates", href: "/activity/tasks", icon: CheckSquare },
              { label: "Document Vault", desc: "Upload files to MinIO storage", href: "/docs", icon: FileText },
              { label: "Support Cases", desc: "Resolve customer tickets", href: "/support/cases", icon: Headphones },
              { label: "Send Email", desc: "TO, CC, BCC & attachments", href: "/activity/emails", icon: Mail },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/80">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900">{item.label}</p>
                    <p className="truncate text-xs text-slate-500">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent Tasks</h2>
            <Link href="/activity/tasks" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentTasks.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-slate-400">
                No tasks yet.
              </p>
            ) : (
              stats.recentTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">
                      Due {formatDate(t.dateEnd)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {t.priority && <Badge value={t.priority} />}
                    <Badge value={t.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent Emails</h2>
            <Link href="/activity/emails" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentEmails.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-slate-400">
                No emails yet.
              </p>
            ) : (
              stats.recentEmails.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {e.name || "(No subject)"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(e.dateSent || e.createdAt)}
                      {e.hasAttachment ? " · Attachment" : ""}
                    </p>
                  </div>
                  <Badge value={e.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
