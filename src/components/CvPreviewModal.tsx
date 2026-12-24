"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  ExternalLink,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";
import type { CvMetadata } from "@/lib/cv-storage";
import { formatBytes, formatShortDate } from "@/lib/utils";
import type { LiveProfile } from "@/lib/portfolio-types";

interface CvPreviewModalProps {
  open: boolean;
  profile: LiveProfile;
  cvVersion: number;
  onClose: () => void;
  onOpenUpdateCv: () => void;
}

export function CvPreviewModal({
  open,
  profile,
  cvVersion,
  onClose,
  onOpenUpdateCv,
}: CvPreviewModalProps) {
  const [meta, setMeta] = useState<CvMetadata | null>(null);
  const [loading, setLoading] = useState(false);

  const isExternalUrl = /^https?:\/\//i.test(profile.resumeUrl);
  const previewUrl = isExternalUrl
    ? profile.resumeUrl
    : `${profile.resumeUrl}?v=${cvVersion}`;

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/cv", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CvMetadata | null) => setMeta(data))
      .catch(() => setMeta(null))
      .finally(() => setLoading(false));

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
  }, [open, onClose, cvVersion]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-preview-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#fb7185]/40 bg-[#0f0c12] shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#241b28] px-5 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/35 bg-[#fb7185]/10 text-[#fb7185]">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="cv-preview-title"
                    className="truncate font-display text-sm font-bold text-[#f4f4f5] sm:text-base"
                  >
                    {profile.resumeFilename}
                  </h3>
                  <p className="font-mono text-[11px] text-[#71717a]">
                    {loading
                      ? "Loading metadata..."
                      : meta?.exists
                        ? `${formatBytes(meta.sizeBytes)} • Updated ${
                            meta.updatedAt
                              ? formatShortDate(meta.updatedAt)
                              : "Unknown"
                          }`
                        : "Add your PDF at public/resume/Abhishek_Verma_CV.pdf"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUpdateCv();
                  }}
                  className="hidden items-center gap-1.5 rounded-lg border border-[#241b28] bg-[#070609] px-3 py-1.5 font-mono text-xs text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185] sm:inline-flex"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Update
                </button>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                  title="Open in new tab"
                  aria-label="Open PDF in new tab"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={previewUrl}
                  download={profile.resumeFilename}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#e11d48] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#f43f5e]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer */}
            <div className="relative flex-1 bg-[#070609]">
              {!isExternalUrl && !loading && meta && !meta.exists ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                  <FileText className="h-12 w-12 text-[#fb7185]/60" />
                  <div>
                    <p className="font-display text-lg font-bold text-[#f4f4f5]">
                      No CV PDF Found Yet
                    </p>
                    <p className="mt-1 max-w-md text-sm text-[#a1a1aa]">
                      Drop your resume at{" "}
                      <code className="rounded bg-[#0f0c12] px-1.5 py-0.5 font-mono text-xs text-[#fb7185]">
                        public/resume/{profile.resumeFilename}
                      </code>{" "}
                      or upload one right now.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUpdateCv();
                    }}
                    className="cyber-btn-primary"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Upload CV PDF
                  </button>
                </div>
              ) : (
                <iframe
                  title={`${profile.fullName} CV Preview`}
                  src={`${previewUrl}#toolbar=1&navpanes=0`}
                  className="h-full w-full border-0 bg-[#070609]"
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
