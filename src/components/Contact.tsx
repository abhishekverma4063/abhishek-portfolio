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

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export function Contact({ profile }: { profile: LiveProfile }) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const { showToast } = useToast();

  function handleChange(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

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
        showToast(
          data.error || "Failed to send message. Please try again.",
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
      showToast(
        `Network error. You can email me directly at ${profile.email}.`,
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
          description="Have a full-time role, freelance project, or technical question? Send a message directly to my inbox."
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
                  <SiWhatsapp className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Form Column */}
          <motion.form
            noValidate
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="cyber-card p-6 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#a1a1aa]"
                >
                  Name *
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
                  Email *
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
                Subject *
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
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={values.message}
                onChange={(e) => handleChange("message", e.target.value)}
                placeholder="Tell me about the role, team, or project timeline..."
                className={`cyber-input resize-none ${errors.message ? "border-red-500/70" : ""}`}
              />
              {errors.message ? (
                <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-[11px] text-[#71717a]">
                Delivered directly via Resend to {profile.email}
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="cyber-btn-primary px-6"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
