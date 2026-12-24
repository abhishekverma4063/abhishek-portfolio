import { NextResponse } from "next/server";
import { Resend } from "resend";
import { profile } from "@/data/portfolio";
import { contactSchema } from "@/lib/contact-schema";
import {
  buildContactEmailHtml,
  buildContactEmailText,
} from "@/lib/email-template";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error: "Please fix the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 422 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Email service is not configured yet. Add RESEND_API_KEY in your .env.local or Vercel environment variables, or reach out directly at " +
          profile.email +
          ".",
      },
      { status: 503 }
    );
  }

  const resend = new Resend(apiKey);
  const fromAddress =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    `${profile.brandName} Portfolio <onboarding@resend.dev>`;
  const toAddress = process.env.CONTACT_TO_EMAIL?.trim() || profile.email;

  try {
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [toAddress],
      replyTo: parsed.data.email,
      subject: `[Portfolio] ${parsed.data.subject}`,
      html: buildContactEmailHtml(parsed.data),
      text: buildContactEmailText(parsed.data),
    });

    if (error) {
      console.error("[/api/contact] Resend error:", error);
      return NextResponse.json(
        {
          error:
            "Unable to deliver your message right now. Please email " +
            profile.email +
            " directly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        id: data?.id ?? null,
        message: "Message sent! Abhishek will reply to your email shortly.",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[/api/contact] Unexpected error:", err);
    return NextResponse.json(
      {
        error:
          "Unexpected server error while sending email. Please try again or email " +
          profile.email +
          ".",
      },
      { status: 500 }
    );
  }
}
