"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile,
          email,
          orderNumber,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your inputs.");
      } else {
        setSuccess(
          `${data.message} (Reference: ${data.referenceId})`
        );
        setName("");
        setMobile("");
        setEmail("");
        setOrderNumber("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-luxury sm:p-8"
    >
      <h2 className="font-serif text-2xl font-bold text-[#073F30]">
        Send a Message to Customer Support
      </h2>
      <p className="text-xs text-[#535C57]">
        Include your Order ID if you are inquiring about an existing order,
        cancellation, or delivery status.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#073F30]">
            Your Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#073F30]">
            Mobile Number (India) *
          </label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            value={mobile}
            onChange={(e) =>
              setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#073F30]">
            Email Address (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#073F30]">
            Order ID (Optional)
          </label>
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="e.g. SB-20261205-A1B2C3"
            className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#073F30]">
          Subject *
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Order status, product query, cancellation, or refund"
          className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-[#073F30]">
          Message *
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our team assist you?"
          className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-3.5 py-2.5 text-sm"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-[#FEE2E2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
          {error}
        </p>
      )}
      {success && (
        <p className="flex items-center gap-2 rounded-xl bg-[#E8F3EE] px-4 py-3 text-xs font-bold text-[#073F30]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#145B43]" />
          <span>{success}</span>
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-[#F47718] px-6 py-3.5 text-sm font-extrabold text-[#FFFFFF] shadow-orange-glow hover:bg-[#DC640C] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sending..." : "Submit Support Request"}
      </button>
    </form>
  );
}
