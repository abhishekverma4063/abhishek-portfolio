"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { SiGithub, SiWhatsapp } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import type { LiveProfile } from "@/lib/portfolio-types";
import { contactSchema } from "@/lib/contact-schema";
import { SectionHeading } from "./SectionHeading";
import { useToast } from "./Toast";

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type DeliveryChannel = "email" | "whatsapp";
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export function Contact({ profile }: { profile: LiveProfile }) {
  const [channel, setChannel] = useState<DeliveryChannel>("email");
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [fallbackVisible, setFallbackVisible] = useState(false);
  const { showToast } = useToast();

  function handleChange(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (fallbackVisible) setFallbackVisible(false);
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      showToast(`Copied ${profile.email}`, "success");
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast(`Copy manually: ${profile.email}`, "info");
    }
  }

  function buildWhatsAppUrl(data: FormValues): string {
    const base =
      profile.social.whatsapp ||
      `https://wa.me/${profile.phone.replace(/[^0-9]/g, "")}`;
    const textLines = [
      `Hi ${profile.fullName},`,
      data.name ? `Name: ${data.name}` : "",
      data.email ? `Email: ${data.email}` : "",
      data.subject ? `Subject: ${data.subject}` : "",
      data.message ? `\n${data.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}text=${encodeURIComponent(textLines)}`;
  }

  function buildMailtoUrl(data: FormValues): string {
    const subject = data.subject || `Portfolio Inquiry from ${data.name || "Visitor"}`;
    const body = [
      data.name ? `From: ${data.name}` : "",
      data.email ? `Email: ${data.email}` : "",
      "",
      data.message,
    ]
      .filter(Boolean)
      .join("\n");
    return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (channel === "whatsapp") {
      if (!values.message.trim() && !values.name.trim()) {
        window.open(buildWhatsAppUrl(values), "_blank", "noopener,noreferrer");
        return;
      }
      const waUrl = buildWhatsAppUrl(values);
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Opening WhatsApp chat with your message...", "success");
      return;
    }

    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      showToast("Please check the highlighted fields.", "error");
      return;
    }

    setSubmitting(true);
    setErrors({});
    setFallbackVisible(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        if (response.status >= 500) {
          setFallbackVisible(true);
        }
        showToast(
          data.error || "Failed to send email. Try WhatsApp or Mail App below.",
          "error"
        );
        return;
      }

      setValues(INITIAL_VALUES);
      showToast(
        data.message || "Message delivered! I will reply soon.",
        "success"
      );
    } catch {
      setFallbackVisible(true);
      showToast(
        "Network error. Use WhatsApp or your Mail App below.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get In Touch"
          title="Let's Build Something Impactful"
          description="Choose to send a direct email to my inbox or start a live WhatsApp chat with your message pre-filled."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left Info Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="space-y-4 lg:col-span-5"
          >
            <div className="cyber-card cyber-card-hover p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/30 bg-[#fb7185]/10 text-[#fb7185]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#71717a]">
                      Email
                    </p>
                    <a
                      href={profile.social.email}
                      className="mt-0.5 block text-sm font-medium text-[#f4f4f5] transition-colors hover:text-[#fb7185]"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185]"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-[#fb7185]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="cyber-card cyber-card-hover p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/30 bg-[#fb7185]/10 text-[#fb7185]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#71717a]">
                      Phone / WhatsApp
                    </p>
                    <a
                      href={profile.social.phone}
                      className="mt-0.5 block text-sm font-medium text-[#f4f4f5] transition-colors hover:text-[#fb7185]"
                    >
                      {profile.phone}
                    </a>
                  </div>
                </div>
                <a
                  href={profile.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#241b28] bg-[#070609] px-2.5 py-1.5 font-mono text-[11px] text-[#25D366] transition-colors hover:border-[#25D366]/60"
                >
                  <SiWhatsapp className="h-3.5 w-3.5" />
                  Chat
                </a>
              </div>
            </div>

            <div className="cyber-card cyber-card-hover p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/30 bg-[#fb7185]/10 text-[#fb7185]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#71717a]">
                    Location
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#f4f4f5]">
                    {profile.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links Row */}
            <div className="cyber-card p-5">
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-[#71717a]">
                Connect Across Platforms
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={profile.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-outline px-4 py-2 text-xs"
                >
                  <SiGithub className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={profile.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-outline px-4 py-2 text-xs"
                >
                  <FaLinkedinIn className="h-4 w-4" />
                  LinkedIn
                </a>
                <a
                  href={profile.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-outline px-4 py-2 text-xs"
                >
                  <SiWhatsapp className="h-4 w-4 text-[#25D366]" />
                  WhatsApp
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Form Column with Channel Choice (Email vs WhatsApp) */}
          <motion.form
            noValidate
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="cyber-card p-6 sm:p-8 lg:col-span-7"
          >
            {/* Channel Selector */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#a1a1aa]">
                Choose Messaging Channel
              </p>
              <div
                role="tablist"
                aria-label="Choose messaging channel"
                className="inline-flex rounded-xl border border-white/[0.1] bg-[#070609] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === "email"}
                  onClick={() => setChannel("email")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium transition-all ${
                    channel === "email"
                      ? "bg-[#e11d48] text-white shadow-accent-sm"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === "whatsapp"}
                  onClick={() => setChannel("whatsapp")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium transition-all ${
                    channel === "whatsapp"
                      ? "bg-[#25D366] text-[#050505] font-semibold"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  <SiWhatsapp className="h-3.5 w-3.5" />
                  WhatsApp Chat
                </button>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#a1a1aa]"
                >
                  Name {channel === "email" ? "*" : ""}
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Jane Recruiter"
                  className={`cyber-input ${errors.name ? "border-red-500/70" : ""}`}
                />
                {errors.name ? (
                  <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#a1a1aa]"
                >
                  Email {channel === "email" ? "*" : "(optional)"}
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="jane@company.com"
                  className={`cyber-input ${errors.email ? "border-red-500/70" : ""}`}
                />
                {errors.email ? (
                  <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#a1a1aa]"
              >
                Subject {channel === "email" ? "*" : "(optional)"}
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={values.subject}
                onChange={(e) => handleChange("subject", e.target.value)}
                placeholder="Java Full-Stack Opportunity"
                className={`cyber-input ${errors.subject ? "border-red-500/70" : ""}`}
              />
              {errors.subject ? (
                <p className="mt-1.5 text-xs text-red-400">{errors.subject}</p>
              ) : null}
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#a1a1aa]"
              >
                Message {channel === "email" ? "*" : ""}
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={values.message}
                onChange={(e) => handleChange("message", e.target.value)}
                placeholder={
                  channel === "whatsapp"
                    ? "Write a quick message — it will open directly in WhatsApp..."
                    : "Tell me about the role, team, or project timeline..."
                }
                className={`cyber-input resize-none ${errors.message ? "border-red-500/70" : ""}`}
              />
              {errors.message ? (
                <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
              ) : null}
            </div>

            {/* Instant Fallback Options if Resend isn't configured */}
            {fallbackVisible ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fb7185]/35 bg-[#070609] p-3.5 text-xs">
                <span className="text-[#d4d4d8]">
                  Direct email server isn&apos;t active yet — send instantly via:
                </span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildWhatsAppUrl(values)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 font-semibold text-[#050505]"
                  >
                    <SiWhatsapp className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={buildMailtoUrl(values)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.15] bg-[#0f0c12] px-3 py-1.5 font-medium text-white"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Mail App
                  </a>
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-[11px] text-[#71717a]">
                {channel === "whatsapp"
                  ? `Opens live WhatsApp chat with ${profile.phone}`
                  : `Delivered to ${profile.email}`}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                {channel === "email" ? (
                  <a
                    href={buildWhatsAppUrl(values)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cyber-btn-outline px-4 py-2.5 text-xs"
                  >
                    <SiWhatsapp className="h-3.5 w-3.5 text-[#25D366]" />
                    WhatsApp Instead
                  </a>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className={
                    channel === "whatsapp"
                      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-[#050505] transition-all hover:brightness-110 active:scale-[0.98]"
                      : "cyber-btn-primary px-6"
                  }
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : channel === "whatsapp" ? (
                    <>
                      <SiWhatsapp className="h-4 w-4" />
                      Open WhatsApp Chat
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Email
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
