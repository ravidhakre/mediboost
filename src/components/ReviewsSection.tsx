"use client";

import { CheckCircle2, MessageSquarePlus, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";
import type { CustomerReview } from "@/lib/types";

export function ReviewsSection({ reviews }: { reviews: CustomerReview[] }) {
  const [showForm, setShowForm] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [mobile, setMobile] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          mobile,
          customerName,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit review.");
      } else {
        setSuccess(data.message || "Your verified review has been submitted.");
        setOrderNumber("");
        setMobile("");
        setCustomerName("");
        setComment("");
      }
    } catch {
      setError("Network error while submitting review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-12 rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-luxury sm:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#F0E6D6] pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0DF] px-3 py-1 text-xs font-bold tracking-wider text-[#F47718] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Buyers Only
          </span>
          <h3 className="mt-3 font-serif text-2xl font-bold text-[#073F30] sm:text-3xl">
            Verified Customer Reviews
          </h3>
          <p className="mt-1.5 max-w-xl text-sm text-[#535C57]">
            We publish only genuine feedback linked to delivered Stamina Boost
            orders—never fabricated testimonials or artificial ratings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#073F30] bg-[#FFF8ED] px-4 py-2.5 text-sm font-semibold text-[#073F30] transition hover:bg-[#073F30] hover:text-[#FFF8ED]"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#F47718]" />
          {showForm ? "Close Review Form" : "Write a Verified Review"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED] p-5 sm:p-6"
        >
          <p className="text-xs font-medium text-[#145B43]">
            Order verification required: enter the Order ID and 10-digit mobile
            number of your delivered Stamina Boost order.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#073F30]">
                Order ID *
              </label>
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. SB-20261205-A1B2C3"
                className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#252A27]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#073F30]">
                Registered Mobile *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#252A27]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#073F30]">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Display name"
                className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#252A27]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-[#073F30]">
              Rating *
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="rounded-lg p-1 transition hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? "fill-[#F47718] text-[#F47718]"
                        : "text-[#D6C9B4]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold text-[#073F30]">
              Your Experience *
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share honest feedback about delivery, packaging, and your ordering experience..."
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#252A27]"
            />
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-[#FEE2E2] px-3.5 py-2 text-xs font-semibold text-[#991B1B]">
              {error}
            </p>
          )}
          {success && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#E8F3EE] px-3.5 py-2 text-xs font-semibold text-[#073F30]">
              <CheckCircle2 className="h-4 w-4 text-[#145B43]" />
              {success}
            </p>
          )}

          <div className="mt-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#F47718] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#DC640C] disabled:opacity-60"
            >
              {submitting ? "Verifying Order..." : "Submit Verified Review"}
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#D6C9B4] bg-[#FFF8ED]/70 px-6 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0DF] text-[#F47718]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h4 className="mt-4 font-serif text-lg font-bold text-[#073F30]">
            Ready for Genuine Verified Customer Reviews
          </h4>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#535C57]">
            No customer reviews have been published yet. Once customers receive
            their Stamina Boost Monthly Combo, verified buyer reviews will
            appear right here—with full transparency.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/50 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < rev.rating
                          ? "fill-[#F47718] text-[#F47718]"
                          : "text-[#D6C9B4]"
                      }`}
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#073F30]">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified Order
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#252A27]">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#E6DAC6] pt-3 text-xs text-[#535C57]">
                <span className="font-semibold text-[#073F30]">
                  {rev.customerName}
                </span>
                <span>{new Date(rev.createdAt).toLocaleDateString("en-IN")}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
