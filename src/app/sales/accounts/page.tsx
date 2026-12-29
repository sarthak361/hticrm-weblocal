"use client";

import { useCallback, useEffect, useState } from "react";
import { Globe, Plus, Trash2, Pencil } from "lucide-react";
import { api } from "@/lib/api";
import type { Account, PageResponse } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { extractErrorMessage, formatDate } from "@/lib/utils";

const EMPTY_FORM = {
  name: "",
  type: "Customer",
  industry: "",
  website: "",
  description: "",
};

export default function AccountsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Account[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<PageResponse<Account>>("/api/Account", {
        page,
        maxSize: 20,
        search: search || undefined,
      });
      setRows(res?.list ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      toast.error("Failed to load accounts", extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, toast]);

  useEffect(() => {
    const t = window.setTimeout(load, 200);
    return () => window.clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (acc: Account) => {
    setEditing(acc);
    setForm({
      name: acc.name || "",
      type: acc.type || "Customer",
      industry: acc.industry || "",
      website: acc.website || "",
      description: acc.description || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/api/Account/${editing.id}`, form);
        toast.success("Account updated");
      } else {
        await api.post("/api/Account", form);
        toast.success("Account created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error("Save failed", extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (acc: Account) => {
    if (!window.confirm(`Delete account "${acc.name}"?`)) return;
    try {
      await api.delete(`/api/Account/${acc.id}`);
      toast.success("Account deleted");
      load();
    } catch (err) {
      toast.error("Delete failed", extractErrorMessage(err));
    }
  };

  const columns: Column<Account>[] = [
    {
      key: "name",
      header: "Account Name",
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.name}</p>
          {r.website && (
            <a
              href={r.website.startsWith("http") ? r.website : `https://${r.website}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-0.5 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
            >
              <Globe className="h-3 w-3" />
              {r.website}
            </a>
          )}
        </div>
      ),
    },
    { key: "type", header: "Type", render: (r) => <Badge value={r.type || "—"} /> },
    { key: "industry", header: "Industry", render: (r) => r.industry || "—" },
    { key: "createdAt", header: "Created", render: (r) => formatDate(r.createdAt) },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => openEdit(r)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(r)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Accounts"
        subtitle="Manage organizations, partners, and enterprise customers."
        search={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        searchPlaceholder="Search accounts..."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Account
          </button>
        }
      />

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        total={total}
        page={page}
        pageSize={20}
        onPageChange={setPage}
        emptyTitle="No accounts yet"
        emptyDescription="Create your first customer account to start tracking deals."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Account" : "Create Account"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Account Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Acme Corporation"
              className="input"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input"
              >
                <option value="Customer">Customer</option>
                <option value="Partner">Partner</option>
                <option value="Prospect">Prospect</option>
                <option value="Investor">Investor</option>
              </select>
            </div>
            <div>
              <label className="label">Industry</label>
              <input
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="Technology"
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://acme.example.com"
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="textarea"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Account"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
