"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import type { LiveProfile } from "@/lib/portfolio-types";
import { parseJsonSafe } from "@/lib/utils";
import { useToast } from "@/components/Toast";

export function AdminProfileEditor({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    initials: "AV",
    brandName: "Abhishek Verma",
    headline: "",
    tagline: "",
    availabilityBadge: "",
    location: "",
    phone: "",
    email: "",
    avatarUrl: "/images/profile.jpg",
    githubUsername: "abhishekverma4063",
    githubUrl: "",
    linkedinUrl: "",
    whatsappUrl: "",
    highlightsText: "6+ | Shipped Projects\n30+ | Core Technologies\n7.94 | B.Tech CSE GPA",
  });
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      const data = (await res.json()) as { profile: LiveProfile };
      const p = data.profile;
      setProfileId(p.id || null);
      setForm({
        fullName: p.fullName,
        initials: p.initials,
        brandName: p.brandName,
        headline: p.headline,
        tagline: p.tagline,
        availabilityBadge: p.availabilityBadge,
        location: p.location,
        phone: p.phone,
        email: p.email,
        avatarUrl: p.avatarUrl,
        githubUsername: p.githubUsername || "abhishekverma4063",
        githubUrl: p.social.github,
        linkedinUrl: p.social.linkedin,
        whatsappUrl: p.social.whatsapp,
        highlightsText: (p.highlights ?? [])
          .map((h) => `${h.value} | ${h.label}`)
          .join("\n"),
      });
    } catch {
      showToast("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabaseConfigured) {
      showToast("Connect Supabase to save profile edits.", "error");
      return;
    }
    setSaving(true);
    try {
      const highlights = form.highlightsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [value, label] = line.split("|").map((s) => s.trim());
          return { value: value || "", label: label || "" };
        })
        .filter((h) => h.value && h.label);

      const payload = {
        fullName: form.fullName,
        initials: form.initials,
        brandName: form.brandName,
        headline: form.headline,
        tagline: form.tagline,
        availabilityBadge: form.availabilityBadge,
        location: form.location,
        phone: form.phone,
        email: form.email,
        avatarUrl: form.avatarUrl,
        githubUsername: form.githubUsername,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl,
        whatsappUrl: form.whatsappUrl,
        highlights,
      };

      const res = await fetch(
        profileId ? `/api/admin/items/profile/${profileId}` : "/api/admin/items/profile",
        {
          method: profileId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await parseJsonSafe<{ error?: string; item?: LiveProfile }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to save profile");
      if (data.item?.id) setProfileId(data.item.id);
      showToast("Profile updated live!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-[#a1a1aa]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#fb7185]" />
        Loading profile...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="cyber-card space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <PField label="Full Name">
          <input
            className="cyber-input"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </PField>
        <PField label="Brand Logo">
          <input
            className="cyber-input"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
          />
        </PField>
        <PField label="Initials Fallback">
          <input
            className="cyber-input font-mono"
            value={form.initials}
            onChange={(e) => setForm({ ...form, initials: e.target.value })}
          />
        </PField>
      </div>

      <PField label="Hero Headline">
        <input
          className="cyber-input"
          value={form.headline}
          onChange={(e) => setForm({ ...form, headline: e.target.value })}
        />
      </PField>

      <PField label="Hero Tagline">
        <textarea
          rows={2}
          className="cyber-input resize-none"
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />
      </PField>

      <div className="grid gap-4 sm:grid-cols-2">
        <PField label="Availability Badge">
          <input
            className="cyber-input"
            value={form.availabilityBadge}
            onChange={(e) =>
              setForm({ ...form, availabilityBadge: e.target.value })
            }
          />
        </PField>
        <PField label="Location">
          <input
            className="cyber-input"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </PField>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <PField label="Email">
          <input
            type="email"
            className="cyber-input font-mono text-xs"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </PField>
        <PField label="Phone">
          <input
            className="cyber-input font-mono text-xs"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </PField>
        <PField label="Avatar URL">
          <input
            className="cyber-input font-mono text-xs"
            value={form.avatarUrl}
            onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
          />
        </PField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <PField label="GitHub Username (for live stats widget)">
          <input
            className="cyber-input font-mono text-xs"
            value={form.githubUsername}
            onChange={(e) =>
              setForm({ ...form, githubUsername: e.target.value })
            }
          />
        </PField>
        <PField label="GitHub URL">
          <input
            className="cyber-input font-mono text-xs"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
          />
        </PField>
        <PField label="LinkedIn URL">
          <input
            className="cyber-input font-mono text-xs"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
          />
        </PField>
        <PField label="WhatsApp URL">
          <input
            className="cyber-input font-mono text-xs"
            value={form.whatsappUrl}
            onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
          />
        </PField>
      </div>

      <PField label="Hero Metric Highlights (one per line: Value | Label)">
        <textarea
          rows={3}
          className="cyber-input font-mono text-xs resize-none"
          value={form.highlightsText}
          onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
        />
      </PField>

      <div className="flex justify-end border-t border-[#241b28] pt-4">
        <button type="submit" disabled={saving || !supabaseConfigured} className="cyber-btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>
    </form>
  );
}

function PField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
        {label}
      </label>
      {children}
    </div>
  );
}
