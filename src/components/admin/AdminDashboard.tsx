"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import type {
  LiveEducation,
  LiveExperience,
  LiveProject,
  LiveSkill,
  RecordStatus,
} from "@/lib/portfolio-types";
import { parseJsonSafe } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { TechIcon } from "@/components/TechIcon";
import { AdminConfirmModal } from "./AdminConfirmModal";
import { AdminCvManager } from "./AdminCvManager";
import { AdminItemDrawer, type EditableResource } from "./AdminItemDrawer";
import { AdminProfileEditor } from "./AdminProfileEditor";

type AdminTab = EditableResource | "profile" | "cv_files";
type AnyEntity = LiveProject | LiveSkill | LiveExperience | LiveEducation;

interface SessionState {
  authenticated: boolean;
  authEnabled: boolean;
  requiresPasscode: boolean;
  isDevFallback: boolean;
  supabaseConfigured: boolean;
}

const TABS: Array<{ id: AdminTab; label: string; icon: typeof FolderGit2 }> = [
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "profile", label: "Profile", icon: User },
  { id: "cv_files", label: "CV Manager", icon: FileText },
];

export function AdminDashboard() {
  const [session, setSession] = useState<SessionState | null>(null);
  const [passcode, setPasscode] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("projects");
  const [statusFilter, setStatusFilter] = useState<RecordStatus | "all">("active");
  const [search, setSearch] = useState("");

  const [items, setItems] = useState<AnyEntity[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnyEntity | null>(null);
  const [saving, setSaving] = useState(false);

  const [hardDeleteTarget, setHardDeleteTarget] = useState<AnyEntity | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const checkSession = useCallback(async () => {
    const res = await fetch("/api/admin/auth/session", { cache: "no-store" });
    if (res.ok) {
      setSession(await parseJsonSafe<SessionState>(res));
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const isCrudTab =
    tab === "projects" ||
    tab === "skills" ||
    tab === "experience" ||
    tab === "education";

  const fetchItems = useCallback(async () => {
    if (!session?.authenticated || !isCrudTab) {
      setItems([]);
      return;
    }
    setLoadingItems(true);
    try {
      const res = await fetch(`/api/admin/items/${tab}`, { cache: "no-store" });
      const data = await parseJsonSafe<{ items?: AnyEntity[]; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to load items");
      setItems(data.items ?? []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load items", "error");
    } finally {
      setLoadingItems(false);
    }
  }, [session, tab, isCrudTab, showToast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await parseJsonSafe<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Login failed");
      setPasscode("");
      showToast("Signed in to Admin CMS", "success");
      await checkSession();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Login failed", "error");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    showToast("Signed out", "info");
    await checkSession();
  }

  async function handleSeedMissing() {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "insert_missing", prune: false }),
      });
      const data = await parseJsonSafe<{ message?: string; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Seed failed");
      showToast(data.message || "Seed completed!", "success");
      await fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed failed", "error");
    } finally {
      setSeeding(false);
    }
  }

  async function handleExportBackup() {
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `abhishek-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported portfolio JSON backup", "success");
    } catch {
      showToast("Failed to export backup", "error");
    }
  }

  async function handleSaveItem(
    payload: Record<string, unknown>,
    existingId: string | null
  ) {
    setSaving(true);
    try {
      const url = existingId
        ? `/api/admin/items/${tab}/${existingId}`
        : `/api/admin/items/${tab}`;
      const res = await fetch(url, {
        method: existingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await parseJsonSafe<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Save failed");

      setDrawerOpen(false);
      setEditingItem(null);
      showToast(existingId ? "Changes saved live!" : "Item created live!", "success");
      await fetchItems();
    } finally {
      setSaving(false);
    }
  }

  async function patchItem(
    id: string,
    updates: Record<string, unknown>,
    message: string
  ) {
    try {
      const res = await fetch(`/api/admin/items/${tab}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await parseJsonSafe<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Update failed");
      showToast(message, "success");
      await fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  }

  async function handleSoftDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/items/${tab}/${id}`, {
        method: "DELETE",
      });
      const data = await parseJsonSafe<{ message?: string; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Delete failed");
      showToast(data.message || "Moved to Trash", "success");
      await fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  }

  async function handleHardDelete() {
    if (!hardDeleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/items/${tab}/${hardDeleteTarget.id}?hard=true`,
        { method: "DELETE" }
      );
      const data = await parseJsonSafe<{ message?: string; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Permanent delete failed");
      showToast(data.message || "Permanently deleted", "success");
      setHardDeleteTarget(null);
      await fetchItems();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Permanent delete failed",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleReorder(item: AnyEntity, direction: "up" | "down") {
    const list = items.filter((i) => i.status === item.status);
    const idx = list.findIndex((i) => i.id === item.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;

    const neighbor = list[swapIdx];
    const orderA = item.sortOrder;
    const orderB = neighbor.sortOrder === orderA ? (direction === "up" ? orderA - 1 : orderA + 1) : neighbor.sortOrder;

    await Promise.all([
      fetch(`/api/admin/items/${tab}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: Math.max(0, orderB) }),
      }),
      fetch(`/api/admin/items/${tab}/${neighbor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: Math.max(0, orderA === orderB ? orderA + 1 : orderA) }),
      }),
    ]);
    await fetchItems();
  }

  const counts = useMemo(() => {
    return {
      active: items.filter((i) => i.status === "active").length,
      archived: items.filter((i) => i.status === "archived").length,
      trashed: items.filter((i) => i.status === "trashed").length,
      all: items.length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return JSON.stringify(item).toLowerCase().includes(q);
    });
  }, [items, statusFilter, search]);

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070609] text-[#a1a1aa]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#fb7185]" />
        Checking admin session...
      </div>
    );
  }

  // Login Gate
  if (!session.authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070609] p-4">
        <div className="cyber-card w-full max-w-md p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#fb7185]/40 bg-[#fb7185]/10 text-[#fb7185]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#fb7185]">
                Abhishek Verma CMS
              </p>
              <h1 className="font-display text-2xl font-bold text-[#f4f4f5]">
                Admin Sign In
              </h1>
            </div>
          </div>

          {!session.authEnabled ? (
            <p className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
              ADMIN_PASSCODE is not set in production. Add it to your Vercel environment variables to unlock `/admin`.
            </p>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {session.isDevFallback ? (
                <p className="flex items-center gap-2 rounded-lg border border-[#241b28] bg-[#070609] p-3 font-mono text-[11px] text-[#fb7185]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Dev mode active — press Sign In without a passcode or set ADMIN_PASSCODE.
                </p>
              ) : null}

              <div>
                <label
                  htmlFor="admin-pass"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#a1a1aa]"
                >
                  Admin Passcode
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoFocus
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter ADMIN_PASSCODE"
                  className="cyber-input font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="cyber-btn-primary w-full"
              >
                {loggingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Unlock Admin CMS
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#241b28] pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a1a1aa] hover:text-[#fb7185]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to live portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070609] text-[#f4f4f5]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#241b28] bg-[#070609]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#fb7185]/40 bg-[#0f0c12] text-[#fb7185]">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-[#f4f4f5]">
                Portfolio <span className="text-[#fb7185]">Admin CMS</span>
              </h1>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#71717a]">
                <Database className="h-3 w-3 text-[#fb7185]" />
                {session.supabaseConfigured
                  ? "Supabase Live Mode"
                  : "Local File Mode (portfolio.local.json + portfolio.ts)"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="cyber-btn-outline px-3 py-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Backup JSON
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedMissing}
              className="cyber-btn-outline border-[#fb7185]/40 px-3 py-1.5 text-xs text-[#fb7185]"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Sync from portfolio.ts
            </button>
            <Link href="/" className="cyber-btn-outline px-3 py-1.5 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#241b28] bg-[#0f0c12] text-[#a1a1aa] hover:border-red-500/50 hover:text-red-400"
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#241b28] pb-4">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setSearch("");
                  setStatusFilter("active");
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-all ${
                  active
                    ? "border-[#fb7185] bg-[#fb7185]/15 text-[#fb7185] shadow-accent-sm"
                    : "border-[#241b28] bg-[#0f0c12] text-[#a1a1aa] hover:border-[#fb7185]/50 hover:text-[#f4f4f5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {tab === "cv_files" ? (
            <AdminCvManager supabaseConfigured={session.supabaseConfigured} />
          ) : tab === "profile" ? (
            <AdminProfileEditor supabaseConfigured={true} />
          ) : (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ["active", "Active", counts.active],
                      ["archived", "Archived", counts.archived],
                      ["trashed", "Trash", counts.trashed],
                      ["all", "All", counts.all],
                    ] as const
                  ).map(([val, lbl, count]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStatusFilter(val)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                        statusFilter === val
                          ? "border-[#fb7185] bg-[#fb7185]/15 text-[#fb7185]"
                          : "border-[#241b28] bg-[#0f0c12] text-[#a1a1aa] hover:border-[#fb7185]/50"
                      }`}
                    >
                      <span>{lbl}</span>
                      <span className="rounded bg-[#070609] px-1.5 py-0.5 text-[10px] text-[#d4d4d8]">
                        {count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={`Search ${tab}...`}
                      className="cyber-input h-9 w-52 pl-9 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setDrawerOpen(true);
                    }}
                    className="cyber-btn-primary h-9 px-4 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add New
                  </button>
                </div>
              </div>

              {/* Items List */}
              {loadingItems ? (
                <div className="flex items-center justify-center py-14 text-[#a1a1aa]">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#fb7185]" />
                  Loading {tab}...
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="cyber-card p-10 text-center text-sm text-[#a1a1aa]">
                  No {tab} match this filter.{" "}
                  {statusFilter === "active" && counts.all === 0 ? (
                    <button
                      type="button"
                      onClick={handleSeedMissing}
                      className="ml-1 font-medium text-[#fb7185] underline underline-offset-4"
                    >
                      Import seed data now
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItems.map((item) => {
                    const isProject = tab === "projects";
                    const isSkill = tab === "skills";
                    const isExp = tab === "experience";

                    const primaryTitle = isProject
                      ? (item as LiveProject).title
                      : isSkill
                        ? (item as LiveSkill).name
                        : isExp
                          ? `${(item as LiveExperience).role} @ ${(item as LiveExperience).company}`
                          : (item as LiveEducation).degree;

                    const secondaryText = isProject
                      ? (item as LiveProject).subtitle || (item as LiveProject).category
                      : isSkill
                        ? `${(item as LiveSkill).category} • ${(item as LiveSkill).iconKey}`
                        : isExp
                          ? (item as LiveExperience).period
                          : `${(item as LiveEducation).institution} • ${(item as LiveEducation).gpa}`;

                    return (
                      <div
                        key={item.id}
                        className="cyber-card flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:border-[#fb7185]/40"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {isSkill ? (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609]">
                              <TechIcon
                                iconKey={(item as LiveSkill).iconKey}
                                className="h-5 w-5"
                              />
                            </div>
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] font-mono text-xs text-[#fb7185]">
                              #{item.sortOrder}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate font-display text-sm font-bold text-[#f4f4f5]">
                                {primaryTitle}
                              </span>
                              {!item.isVisible ? (
                                <span className="rounded border border-[#241b28] bg-[#070609] px-1.5 py-0.5 font-mono text-[10px] text-[#71717a]">
                                  Hidden
                                </span>
                              ) : null}
                              {isProject && !(item as LiveProject).liveUrl ? (
                                <span className="rounded border border-[#241b28] bg-[#070609] px-1.5 py-0.5 font-mono text-[10px] text-[#a1a1aa]">
                                  GitHub Only
                                </span>
                              ) : null}
                              {isProject && (item as LiveProject).liveUrl ? (
                                <span className="rounded border border-[#fb7185]/40 bg-[#fb7185]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#fb7185]">
                                  Live Demo
                                </span>
                              ) : null}
                            </div>
                            <p className="truncate font-mono text-[11px] text-[#71717a]">
                              {secondaryText}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.status === "active" ? (
                            <>
                              <button
                                type="button"
                                title="Move up"
                                onClick={() => handleReorder(item, "up")}
                                className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Move down"
                                onClick={() => handleReorder(item, "down")}
                                className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title={item.isVisible ? "Hide from site" : "Show on site"}
                                onClick={() =>
                                  patchItem(
                                    item.id,
                                    { isVisible: !item.isVisible },
                                    item.isVisible ? "Hidden from live site" : "Visible on live site"
                                  )
                                }
                                className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                              >
                                {item.isVisible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </>
                          ) : null}

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => {
                              setEditingItem(item);
                              setDrawerOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#241b28] bg-[#070609] px-2.5 py-1.5 font-mono text-[11px] text-[#f4f4f5] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </button>

                          {item.status === "active" ? (
                            <button
                              type="button"
                              title="Archive"
                              onClick={() =>
                                patchItem(item.id, { status: "archived" }, "Moved to Archive")
                              }
                              className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-amber-400/50 hover:text-amber-300"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title="Restore"
                              onClick={() =>
                                patchItem(
                                  item.id,
                                  { status: "active", isVisible: true },
                                  "Restored to Active"
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#fb7185]/40 bg-[#fb7185]/10 px-2.5 py-1.5 font-mono text-[11px] text-[#fb7185]"
                            >
                              <RotateCcw className="h-3 w-3" /> Restore
                            </button>
                          )}

                          {item.status !== "trashed" ? (
                            <button
                              type="button"
                              title="Move to Trash"
                              onClick={() => handleSoftDelete(item.id)}
                              className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-red-500/50 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setHardDeleteTarget(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/30 px-2.5 py-1.5 font-mono text-[11px] text-red-300 hover:bg-red-900/40"
                            >
                              <Trash2 className="h-3 w-3" /> Delete Forever
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {isCrudTab ? (
        <AdminItemDrawer
          open={drawerOpen}
          resource={tab}
          item={editingItem}
          saving={saving}
          onClose={() => {
            setDrawerOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveItem}
        />
      ) : null}

      <AdminConfirmModal
        open={Boolean(hardDeleteTarget)}
        title="Permanently Delete Item?"
        description="This deletes the row permanently from Supabase PostgreSQL and cannot be undone."
        confirmLabel="Delete Forever"
        requireTypedText="DELETE"
        loading={deleting}
        onCancel={() => setHardDeleteTarget(null)}
        onConfirm={handleHardDelete}
      />
    </div>
  );
}
