"use client";

import { useState } from "react";
import { FolderKanban, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { extractErrorMessage } from "@/lib/utils";

export default function LoginPage() {
  const { loginWithPassword, loginWithToken } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState<"password" | "token">("password");
  const [username, setUsername] = useState("sarthak.hti@gmail.com");
  const [password, setPassword] = useState("");
  const [bearerToken, setBearerToken] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "password") {
        await loginWithPassword(username, password);
      } else {
        await loginWithToken(bearerToken);
      }
      toast.success("Welcome back to HTI CRM!");
    } catch (err) {
      toast.error("Sign in failed", extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand Panel */}
      <div className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight">HTI CRM</p>
            <p className="text-xs text-slate-400">Enterprise Revenue Suite</p>
          </div>
        </div>

        <div className="max-w-md space-y-5">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            One workspace for Sales, Activity, Docs &amp; Support.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Connected live to your Spring Boot microservices, Keycloak OIDC,
            MinIO object storage, Redis Streams, and real-time WebSocket
            notifications.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
            {[
              "Multi-tenant RBAC",
              "Real-time WebSockets",
              "MinIO File Storage",
              "Email TO / CC / BCC",
            ].map((feat) => (
              <div
                key={feat}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2.5"
              >
                <ShieldCheck className="h-4 w-4 text-indigo-400" />
                {feat}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          High Tech Infosystems · Local Gateway `http://localhost:8080`
        </p>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900">
              Sign in to HTI CRM
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Authenticate via Keycloak or paste a local Bearer JWT.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode("password")}
              className={`rounded-md py-1.5 transition-colors ${
                mode === "password"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => setMode("token")}
              className={`rounded-md py-1.5 transition-colors ${
                mode === "token"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Paste JWT Token
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "password" ? (
              <>
                <div>
                  <label className="label">Email / Username</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="you@company.com"
                      className="input pl-9"
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input pl-9"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="label">Bearer Access Token (JWT)</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    required
                    rows={5}
                    value={bearerToken}
                    onChange={(e) => setBearerToken(e.target.value)}
                    placeholder="eyJhbGciOiJSUzI1NiIs..."
                    className="textarea pl-9 font-mono text-xs"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
