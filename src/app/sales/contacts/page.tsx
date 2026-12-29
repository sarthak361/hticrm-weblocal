"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Account, Contact, PageResponse } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { extractErrorMessage, formatDate } from "@/lib/utils";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  title: "",
  accountId: "",
  description: "",
};

export default function ContactsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<PageResponse<Contact>>("/api/Contact", {
        page,
        maxSize: 20,
        search: search || undefined,
      });
      setRows(res?.list ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      toast.error("Failed to load contacts", extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, toast]);

  useEffect(() => {
    const t = window.setTimeout(load, 200);
    return () => window.clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api
      .get<PageResponse<Account>>("/api/Account", { page: 1, maxSize: 100 })
      .then((r) => setAccounts(r?.list ?? []))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c: Contact) => {
    setEditing(c);
    setForm({
      firstName: c.firstName || "",
      lastName: c.lastName || "",
      title: c.title || "",
      accountId: c.accountId || "",
      description: c.description || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, accountId: form.accountId || null };
    try {
      if (editing) {
        await api.put(`/api/Contact/${editing.id}`, payload);
        toast.success("Contact updated");
      } else {
        await api.post("/api/Contact", payload);
        toast.success("Contact created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error("Save failed", extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Contact) => {
    if (!window.confirm("Delete this contact?")) return;
    try {
      await api.delete(`/api/Contact/${c.id}`);
      toast.success("Contact deleted");
      load();
    } catch (err) {
      toast.error("Delete failed", extractErrorMessage(err));
    }
  };

  const columns: Column<Contact>[] = [
    {
      key: "name",
      header: "Contact",
      render: (r) => (
        <p className="font-medium text-slate-900">
          {r.name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "—"}
        </p>
      ),
    },
    { key: "title", header: "Title", render: (r) => r.title || "—" },
    {
      key: "accountId",
      header: "Account",
      render: (r) => accounts.find((a) => a.id === r.accountId)?.name || "—",
    },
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
        title="Contacts"
        subtitle="People and stakeholders across your accounts."
        search={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        searchPlaceholder="Search contacts..."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Contact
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
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Contact" : "Create Contact"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">First Name *</label>
              <input
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Job Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VP Sales"
                className="input"
              />
            </div>
            <div>
              <label className="label">Account</label>
              <select
                value={form.accountId}
                onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                className="input"
              >
                <option value="">None</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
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
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Contact"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
