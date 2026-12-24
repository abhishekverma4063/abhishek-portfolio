"use client";

import { useCallback, useEffect, useState, type DragEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  FileText,
  GitCommitHorizontal,
  Loader2,
  Lock,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import type { CvMetadata } from "@/lib/cv-storage";
import { formatBytes, formatShortDate } from "@/lib/utils";
import { profile } from "@/data/portfolio";
import { useToast } from "./Toast";

interface UpdateCvModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded: (meta: CvMetadata) => void;
}

export function UpdateCvModal({
  open,
  onClose,
  onUploaded,
}: UpdateCvModalProps) {
  const [verified, setVerified] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [passcode, setPasscode] = useState("");

  const [meta, setMeta] = useState<CvMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const { showToast } = useToast();

  const checkAuthAndMeta = useCallback(async () => {
    setCheckingSession(true);
    setLoadingMeta(true);
    try {
      const [sessionRes, cvRes] = await Promise.all([
        fetch("/api/admin/auth/session", { cache: "no-store" }),
        fetch("/api/cv", { cache: "no-store" }),
      ]);
      if (sessionRes.ok) {
        const s = (await sessionRes.json()) as { authenticated: boolean };
        setVerified(Boolean(s.authenticated));
      }
      if (cvRes.ok) {
        setMeta((await cvRes.json()) as CvMetadata);
      }
    } catch {
      setVerified(false);
    } finally {
      setCheckingSession(false);
      setLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setInlineError(null);
    setSelectedFile(null);
    setPasscode("");
    checkAuthAndMeta();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, checkAuthAndMeta]);

  async function handleVerifyPasscode(e: FormEvent) {
    e.preventDefault();
    if (!passcode.trim()) {
      setInlineError("Enter your ADMIN_PASSCODE to continue.");
      return;
    }
    setVerifyingPass(true);
    setInlineError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setInlineError(data.error || "Invalid admin passkey.");
        return;
      }
      setVerified(true);
      showToast("Passkey verified — CV upload unlocked.", "success");
    } catch {
      setInlineError("Network error while verifying passkey.");
    } finally {
      setVerifyingPass(false);
    }
  }

  function validateAndPickFile(file: File | undefined) {
    if (!file) return;
    setInlineError(null);

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setInlineError("Please select a valid .pdf file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setInlineError("File exceeds the 10 MB maximum limit.");
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    validateAndPickFile(event.dataTransfer.files?.[0]);
  }

  async function handleUpload() {
    if (!selectedFile) {
      setInlineError("Select or drop a PDF file first.");
      return;
    }

    setUploading(true);
    setInlineError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (passcode.trim()) {
        formData.append("passcode", passcode.trim());
      }

      const response = await fetch("/api/cv/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
        cv?: CvMetadata;
      };

      if (!response.ok || !data.cv) {
        setInlineError(data.error || "Upload failed. Please try again.");
        showToast(data.error || "CV upload failed.", "error");
        return;
      }

      setMeta(data.cv);
      setSelectedFile(null);
      setPasscode("");
      onUploaded(data.cv);
      showToast(data.message || "CV updated!", "success");
    } catch {
      setInlineError("Network error while uploading the PDF.");
      showToast("Network error while uploading the PDF.", "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-cv-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#fb7185]/40 bg-[#0f0c12] p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Update CV modal"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-10">
              <p className="font-mono text-xs uppercase tracking-widest text-[#fb7185]">
                Admin-Only Resume Update
              </p>
              <h3
                id="update-cv-title"
                className="mt-1 font-display text-2xl font-bold text-[#f4f4f5]"
              >
                {verified ? "Update Active CV" : "Verify Admin Passkey"}
              </h3>
              <p className="mt-1 text-sm text-[#a1a1aa]">
                {verified
                  ? "Passkey verified. Upload a new PDF or sync via Git."
                  : "Enter your ADMIN_PASSCODE to unlock CV upload controls."}
              </p>
            </div>

            {checkingSession ? (
              <div className="flex items-center justify-center py-12 text-sm text-[#a1a1aa]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#fb7185]" />
                Checking authorization...
              </div>
            ) : !verified ? (
              <form onSubmit={handleVerifyPasscode} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="cv-admin-passcode"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#a1a1aa]"
                  >
                    Admin Passkey
                  </label>
                  <input
                    id="cv-admin-passcode"
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter ADMIN_PASSCODE"
                    className="cyber-input font-mono text-xs"
                  />
                </div>

                {inlineError ? (
                  <p className="rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                    {inlineError}
                  </p>
                ) : null}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cyber-btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={verifyingPass}
                    className="cyber-btn-primary"
                  >
                    {verifyingPass ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Verify &amp; Unlock
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#241b28] bg-[#070609] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/30 bg-[#fb7185]/10 text-[#fb7185]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-[#f4f4f5]">
                        {meta?.filename ?? profile.resumeFilename}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#71717a]">
                        {loadingMeta
                          ? "Checking current file..."
                          : meta?.exists
                            ? `${formatBytes(meta.sizeBytes)} • Updated ${
                                meta.updatedAt
                                  ? formatShortDate(meta.updatedAt)
                                  : "Unknown"
                              }`
                            : "File not yet uploaded to public/resume/"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#fb7185]/40 bg-[#fb7185]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#fb7185]">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={`mt-5 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    dragging
                      ? "border-[#fb7185] bg-[#fb7185]/10"
                      : "border-[#241b28] bg-[#070609]/70 hover:border-[#fb7185]/50"
                  }`}
                >
                  <UploadCloud className="mx-auto h-8 w-8 text-[#fb7185]" />
                  {selectedFile ? (
                    <div className="mt-3">
                      <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#fb7185]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {selectedFile.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#71717a]">
                        {formatBytes(selectedFile.size)} &bull; Ready to upload
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-sm text-[#a1a1aa]">
                      Drag &amp; drop your new{" "}
                      <span className="font-mono text-[#f4f4f5]">.pdf</span>{" "}
                      resume here, or{" "}
                      <label className="cursor-pointer font-medium text-[#fb7185] underline underline-offset-4 hover:text-[#e11d48]">
                        browse files
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          onChange={(e) =>
                            validateAndPickFile(e.target.files?.[0])
                          }
                        />
                      </label>
                    </p>
                  )}
                  <p className="mt-1.5 font-mono text-[11px] text-[#71717a]">
                    PDF only &bull; Max 10 MB &bull; Magic-byte validated
                  </p>
                </div>

                {inlineError ? (
                  <p className="mt-3 rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                    {inlineError}
                  </p>
                ) : null}

                <div className="mt-5 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cyber-btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={
                      uploading ||
                      !selectedFile ||
                      (meta !== null && !meta.uploadEnabled)
                    }
                    className="cyber-btn-primary"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-4 w-4" />
                        Save New CV
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-6 rounded-xl border border-[#241b28] bg-[#070609] p-4">
                  <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#fb7185]">
                    <GitCommitHorizontal className="h-3.5 w-3.5" />
                    1-Step Vercel Sync
                  </p>
                  <pre className="overflow-x-auto rounded-lg border border-[#241b28] bg-[#0f0c12] p-3 font-mono text-[11px] leading-relaxed text-[#d4d4d8]">
{`git add public/resume/${profile.resumeFilename}
git commit -m "chore: update CV"
git push`}
                  </pre>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
