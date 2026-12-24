"use client";

import { useCallback, useEffect, useState, type DragEvent } from "react";
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  RotateCcw,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { LiveCvFile, RecordStatus } from "@/lib/portfolio-types";
import { formatBytes, formatShortDate } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { AdminConfirmModal } from "./AdminConfirmModal";

interface AdminCvManagerProps {
  supabaseConfigured: boolean;
}

export function AdminCvManager({ supabaseConfigured }: AdminCvManagerProps) {
  const [items, setItems] = useState<LiveCvFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<RecordStatus | "all">("active");
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [setActive, setSetActive] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hardDeleteTarget, setHardDeleteTarget] = useState<LiveCvFile | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cv", { cache: "no-store" });
      const data = (await res.json()) as { items?: LiveCvFile[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load CV files");
      setItems(data.items ?? []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load CVs", "error");
    } finally {
      setLoading(false);
    }
  }, [supabaseConfigured, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  function handlePickFile(picked: File | undefined) {
    if (!picked) return;
    if (!picked.name.toLowerCase().endsWith(".pdf")) {
      showToast("Only .pdf files are supported.", "error");
      return;
    }
    setFile(picked);
    if (!label) setLabel(picked.name.replace(/\.pdf$/i, ""));
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    handlePickFile(e.dataTransfer.files?.[0]);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("label", label.trim() || file.name.replace(/\.pdf$/i, ""));
      fd.append("setActive", String(setActive));

      const res = await fetch("/api/admin/cv", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setFile(null);
      setLabel("");
      showToast(data.message || "CV uploaded!", "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  }

  async function patchCv(id: string, body: Record<string, unknown>, msg: string) {
    try {
      const res = await fetch(`/api/admin/cv/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Update failed");
      showToast(msg, "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  }

  async function trashCv(id: string) {
    try {
      const res = await fetch(`/api/admin/cv/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || "Delete failed");
      showToast(data.message || "Moved to Trash", "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  }

  async function confirmHardDelete() {
    if (!hardDeleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/cv/${hardDeleteTarget.id}?hard=true`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || "Permanent delete failed");
      showToast(data.message || "CV permanently removed", "success");
      setHardDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Permanent delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filtered =
    statusFilter === "all" ? items : items.filter((i) => i.status === statusFilter);

  if (!supabaseConfigured) {
    return (
      <div className="cyber-card p-8 text-center">
        <FileText className="mx-auto h-10 w-10 text-[#fb7185]/70" />
        <h3 className="mt-3 font-display text-lg font-bold text-[#f4f4f5]">
          Connect Supabase Storage for Versioned CV Management
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#a1a1aa]">
          Add <code className="rounded bg-[#070609] px-1.5 py-0.5 font-mono text-xs text-[#fb7185]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-[#070609] px-1.5 py-0.5 font-mono text-xs text-[#fb7185]">SUPABASE_SERVICE_ROLE_KEY</code> to unlock drag-and-drop uploads to the{" "}
          <code className="font-mono text-xs text-[#f4f4f5]">resumes</code> bucket, archiving, and one-click version switching.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="cyber-card p-6">
        <h3 className="font-display text-lg font-bold text-[#f4f4f5]">
          Upload New Resume Version
        </h3>
        <p className="mt-1 text-xs text-[#a1a1aa]">
          Stored securely in Supabase Storage (<code className="font-mono text-[#fb7185]">resumes</code> bucket). Max 10 MB, PDF magic-byte validated.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mt-4 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            dragging
              ? "border-[#fb7185] bg-[#fb7185]/10"
              : "border-[#241b28] bg-[#070609]/70 hover:border-[#fb7185]/50"
          }`}
        >
          <UploadCloud className="mx-auto h-7 w-7 text-[#fb7185]" />
          {file ? (
            <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#fb7185]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {file.name} ({formatBytes(file.size)})
            </p>
          ) : (
            <p className="mt-2 text-sm text-[#a1a1aa]">
              Drag &amp; drop PDF here or{" "}
              <label className="cursor-pointer font-medium text-[#fb7185] underline underline-offset-4">
                browse
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(e) => handlePickFile(e.target.files?.[0])}
                />
              </label>
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <div className="min-w-[220px] flex-1">
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
              Version Label
            </label>
            <input
              className="cyber-input"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Abhishek Verma — Java Full-Stack v2"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-[#d4d4d8]">
            <input
              type="checkbox"
              checked={setActive}
              onChange={(e) => setSetActive(e.target.checked)}
              className="h-4 w-4 accent-[#e11d48]"
            />
            Set as active download CV
          </label>
          <button
            type="button"
            disabled={!file || uploading}
            onClick={handleUpload}
            className="cyber-btn-primary"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            Upload PDF
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["active", "archived", "trashed", "all"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs capitalize transition-colors ${
              statusFilter === s
                ? "border-[#fb7185] bg-[#fb7185]/15 text-[#fb7185]"
                : "border-[#241b28] bg-[#0f0c12] text-[#a1a1aa] hover:border-[#fb7185]/50"
            }`}
          >
            {s === "trashed" ? "Trash" : s}
          </button>
        ))}
      </div>

      {/* Version List */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-[#a1a1aa]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#fb7185]" />
          Loading CV versions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="cyber-card p-10 text-center text-sm text-[#a1a1aa]">
          No CV files in this view yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cv) => (
            <div
              key={cv.id}
              className="cyber-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/35 bg-[#fb7185]/10 text-[#fb7185]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-[#f4f4f5]">
                      {cv.label}
                    </span>
                    {cv.isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#fb7185]/50 bg-[#fb7185]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#fb7185]">
                        <Star className="h-2.5 w-2.5 fill-current" /> Active
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate font-mono text-[11px] text-[#71717a]">
                    {cv.filename} &bull; {formatBytes(cv.sizeBytes)} &bull;{" "}
                    {cv.createdAt ? formatShortDate(cv.createdAt) : "Uploaded"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewUrl(cv.publicUrl)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#241b28] bg-[#070609] px-2.5 py-1.5 font-mono text-[11px] text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <a
                  href={cv.publicUrl}
                  download={cv.filename}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#241b28] bg-[#070609] px-2.5 py-1.5 font-mono text-[11px] text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </a>

                {cv.status === "active" && !cv.isActive ? (
                  <button
                    type="button"
                    onClick={() => patchCv(cv.id, { isActive: true }, "Set as active CV")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#fb7185]/40 bg-[#fb7185]/10 px-2.5 py-1.5 font-mono text-[11px] text-[#fb7185] hover:bg-[#fb7185]/20"
                  >
                    <Star className="h-3.5 w-3.5" /> Set Active
                  </button>
                ) : null}

                {cv.status === "active" ? (
                  <button
                    type="button"
                    onClick={() => patchCv(cv.id, { status: "archived" }, "CV archived")}
                    title="Archive"
                    className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => patchCv(cv.id, { status: "active" }, "CV restored")}
                    title="Restore"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#fb7185]/40 bg-[#fb7185]/10 px-2.5 py-1.5 font-mono text-[11px] text-[#fb7185]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </button>
                )}

                {cv.status !== "trashed" ? (
                  <button
                    type="button"
                    onClick={() => trashCv(cv.id)}
                    title="Move to Trash"
                    className="rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:border-red-500/50 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHardDeleteTarget(cv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/30 px-2.5 py-1.5 font-mono text-[11px] text-red-300 hover:bg-red-900/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Forever
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Lightbox */}
      {previewUrl ? (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#fb7185]/40 bg-[#0f0c12]"
          >
            <div className="flex items-center justify-between border-b border-[#241b28] px-5 py-3">
              <span className="font-mono text-xs text-[#fb7185]">PDF Preview</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="rounded-lg border border-[#241b28] p-1.5 text-[#a1a1aa] hover:text-[#f4f4f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              src={previewUrl}
              title="CV Preview"
              className="h-full w-full flex-1 border-0 bg-[#070609]"
            />
          </div>
        </div>
      ) : null}

      <AdminConfirmModal
        open={Boolean(hardDeleteTarget)}
        title="Permanently Delete CV PDF?"
        description={`This removes "${hardDeleteTarget?.label}" from Supabase Storage and cannot be undone.`}
        confirmLabel="Delete Forever"
        requireTypedText="DELETE"
        loading={deleting}
        onCancel={() => setHardDeleteTarget(null)}
        onConfirm={confirmHardDelete}
      />
    </div>
  );
}
