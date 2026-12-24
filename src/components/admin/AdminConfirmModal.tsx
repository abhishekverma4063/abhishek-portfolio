"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, X } from "lucide-react";

interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  requireTypedText?: string;
  danger?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm Delete",
  requireTypedText,
  danger = true,
  loading = false,
  onCancel,
  onConfirm,
}: AdminConfirmModalProps) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (open) setTyped("");
  }, [open]);

  const matches = !requireTypedText || typed.trim() === requireTypedText;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-2xl border bg-[#0f0c12] p-6 shadow-2xl ${
              danger ? "border-red-500/40" : "border-[#fb7185]/40"
            }`}
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close confirmation dialog"
              className="absolute right-4 top-4 rounded-lg border border-[#241b28] bg-[#070609] p-1.5 text-[#a1a1aa] hover:text-[#f4f4f5]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  danger
                    ? "border-red-500/40 bg-red-500/10 text-red-400"
                    : "border-[#fb7185]/40 bg-[#fb7185]/10 text-[#fb7185]"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="pr-6">
                <h3 className="font-display text-lg font-bold text-[#f4f4f5]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#a1a1aa]">
                  {description}
                </p>
              </div>
            </div>

            {requireTypedText ? (
              <div className="mt-5">
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                  Type{" "}
                  <code className="rounded bg-[#070609] px-1.5 py-0.5 text-red-300">
                    {requireTypedText}
                  </code>{" "}
                  to confirm
                </label>
                <input
                  type="text"
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={requireTypedText}
                  className="cyber-input font-mono text-xs"
                />
              </div>
            ) : null}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="cyber-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!matches || loading}
                onClick={onConfirm}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  danger
                    ? "bg-red-600 text-white hover:bg-red-500"
                    : "bg-[#e11d48] text-white hover:bg-[#f43f5e]"
                }`}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
