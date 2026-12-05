"use client";

import { Plus, Save, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import type { FaqItem, PolicyPage, SiteSettingsBundle } from "@/lib/types";

export function ContentAndPoliciesManager({
  settings,
  onSaveSection,
}: {
  settings: SiteSettingsBundle;
  onSaveSection: <K extends keyof SiteSettingsBundle>(
    section: K,
    value: SiteSettingsBundle[K]
  ) => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<
    "hero_banners" | "about_benefits" | "contact_footer" | "faqs" | "policies"
  >("hero_banners");

  const [hero, setHero] = useState(settings.hero);
  const [banners, setBanners] = useState(settings.banners);
  const [about, setAbout] = useState(settings.about);
  const [benefits, setBenefits] = useState(settings.benefits);
  const [contact, setContact] = useState(settings.contact);
  const [footer, setFooter] = useState(settings.footer);
  const [analytics, setAnalytics] = useState(settings.analytics);

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const [policies, setPolicies] = useState<PolicyPage[]>([]);
  const [activePolicySlug, setActivePolicySlug] = useState("privacy-policy");
  const [policyTitle, setPolicyTitle] = useState("");
  const [policySubtitle, setPolicySubtitle] = useState("");
  const [policyMeta, setPolicyMeta] = useState("");
  const [policyMarkdown, setPolicyMarkdown] = useState("");

  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/faqs")
      .then((r) => (r.ok ? r.json() : { faqs: [] }))
      .then((d) => setFaqs(d.faqs || []));

    fetch("/api/admin/policies")
      .then((r) => (r.ok ? r.json() : { policies: [] }))
      .then((d) => {
        const list: PolicyPage[] = d.policies || [];
        setPolicies(list);
        if (list[0]) {
          setActivePolicySlug(list[0].slug);
          setPolicyTitle(list[0].title);
          setPolicySubtitle(list[0].subtitle);
          setPolicyMeta(list[0].metaDescription);
          setPolicyMarkdown(list[0].contentMarkdown);
        }
      });
  }, []);

  async function uploadImageFile(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    return res.ok ? data.url : null;
  }

  function selectPolicy(slug: string) {
    setActivePolicySlug(slug);
    const found = policies.find((p) => p.slug === slug);
    if (found) {
      setPolicyTitle(found.title);
      setPolicySubtitle(found.subtitle);
      setPolicyMeta(found.metaDescription);
      setPolicyMarkdown(found.contentMarkdown);
    }
  }

  async function savePolicy() {
    setStatusMsg("");
    const res = await fetch(`/api/admin/policies/${activePolicySlug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: policyTitle,
        subtitle: policySubtitle,
        metaDescription: policyMeta,
        contentMarkdown: policyMarkdown,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPolicies((prev) =>
        prev.map((p) => (p.slug === activePolicySlug ? data.policy : p))
      );
      setStatusMsg(`Saved policy: ${policyTitle}`);
    } else {
      setStatusMsg("Error saving policy page.");
    }
  }

  async function saveFaq(item: FaqItem) {
    const res = await fetch(`/api/admin/faqs/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: item.question,
        answer: item.answer,
        sortOrder: item.sortOrder,
        isVisible: item.isVisible,
      }),
    });
    if (res.ok) setStatusMsg("FAQ updated.");
  }

  async function addFaq() {
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: newQuestion,
        answer: newAnswer,
        sortOrder: faqs.length + 1,
        isVisible: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setFaqs((prev) => [...prev, data.faq]);
      setNewQuestion("");
      setNewAnswer("");
      setStatusMsg("FAQ created.");
    }
  }

  async function removeFaq(id: number) {
    const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      setStatusMsg("FAQ deleted.");
    }
  }

  return (
    <div className="space-y-5 text-xs">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "hero_banners", label: "Hero & Banners" },
          { id: "about_benefits", label: "About & Benefits" },
          { id: "contact_footer", label: "Contact, Footer & Analytics" },
          { id: "faqs", label: "FAQs Manager" },
          { id: "policies", label: "Legal & Policy Pages" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setStatusMsg("");
              setSubTab(tab.id as typeof subTab);
            }}
            className={`rounded-xl px-4 py-2 font-bold transition ${
              subTab === tab.id
                ? "bg-[#073F30] text-[#FFF8ED]"
                : "border border-[#E6DAC6] bg-[#FFFFFF] text-[#073F30] hover:bg-[#FFF8ED]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <p className="rounded-xl border border-[#145B43]/30 bg-[#E8F3EE] px-4 py-2.5 font-semibold text-[#073F30]">
          {statusMsg}
        </p>
      )}

      {/* HERO & BANNERS */}
      {subTab === "hero_banners" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Hero Section Content
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Small Label
                </label>
                <input
                  type="text"
                  value={hero.label}
                  onChange={(e) => setHero({ ...hero, label: e.target.value })}
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Offer Badge Text
                </label>
                <input
                  type="text"
                  value={hero.badgeText}
                  onChange={(e) =>
                    setHero({ ...hero, badgeText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Main Hero Heading
                </label>
                <input
                  type="text"
                  value={hero.heading}
                  onChange={(e) =>
                    setHero({ ...hero, heading: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Subheading
                </label>
                <textarea
                  rows={2}
                  value={hero.subheading}
                  onChange={(e) =>
                    setHero({ ...hero, subheading: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Hero Product Image URL / Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hero.imageUrl}
                    onChange={(e) =>
                      setHero({ ...hero, imageUrl: e.target.value })
                    }
                    className="flex-1 rounded-xl border border-[#D6C9B4] px-3 py-2"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#073F30] px-3.5 py-2 font-bold text-[#FFF8ED]">
                    <Upload className="h-3.5 w-3.5 text-[#F47718]" />
                    Upload
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageFile(f);
                        if (url) setHero((h) => ({ ...h, imageUrl: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Bottom Promotional Ribbon
                </label>
                <input
                  type="text"
                  value={hero.ribbonText}
                  onChange={(e) =>
                    setHero({ ...hero, ribbonText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSaveSection("hero", hero);
                setStatusMsg("Hero section saved.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-5 py-2.5 font-extrabold text-[#FFFFFF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Hero Settings
            </button>
          </div>

          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Promotional Banners (4 Banners)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {banners.map((b, idx) => (
                <div
                  key={b.id}
                  className="space-y-2 rounded-2xl border border-[#E6DAC6] bg-[#FFF8ED]/50 p-4"
                >
                  <p className="font-bold text-[#F47718] uppercase">
                    Banner {idx + 1}
                  </p>
                  <input
                    type="text"
                    value={b.eyebrow}
                    onChange={(e) =>
                      setBanners((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, eyebrow: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Eyebrow badge"
                    className="w-full rounded-lg border border-[#D6C9B4] bg-[#FFFFFF] px-3 py-1.5"
                  />
                  <input
                    type="text"
                    value={b.title}
                    onChange={(e) =>
                      setBanners((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Title"
                    className="w-full rounded-lg border border-[#D6C9B4] bg-[#FFFFFF] px-3 py-1.5 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={b.subtitle}
                    onChange={(e) =>
                      setBanners((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, subtitle: e.target.value } : x
                        )
                      )
                    }
                    className="w-full rounded-lg border border-[#D6C9B4] bg-[#FFFFFF] px-3 py-1.5"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSaveSection("banners", banners);
                setStatusMsg("Promotional banners saved.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-5 py-2.5 font-extrabold text-[#FFFFFF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Promotional Banners
            </button>
          </div>
        </div>
      )}

      {/* ABOUT & BENEFITS */}
      {subTab === "about_benefits" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              About Stamina Boost
            </h3>
            <input
              type="text"
              value={about.heading}
              onChange={(e) => setAbout({ ...about, heading: e.target.value })}
              className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 font-semibold"
            />
            <textarea
              rows={3}
              value={about.body}
              onChange={(e) => setAbout({ ...about, body: e.target.value })}
              className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
            />
            <textarea
              rows={3}
              value={about.extendedBody}
              onChange={(e) =>
                setAbout({ ...about, extendedBody: e.target.value })
              }
              className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
            />
            <button
              type="button"
              onClick={async () => {
                await onSaveSection("about", about);
                setStatusMsg("About Us content saved.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-5 py-2.5 font-extrabold text-[#FFFFFF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save About Us
            </button>
          </div>

          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Why Choose Stamina Boost? (6 Benefits)
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {benefits.map((ben, idx) => (
                <div
                  key={ben.id}
                  className="space-y-2 rounded-xl border border-[#E6DAC6] bg-[#FFF8ED]/50 p-3.5"
                >
                  <input
                    type="text"
                    value={ben.title}
                    onChange={(e) =>
                      setBenefits((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                    className="w-full rounded-lg border border-[#D6C9B4] bg-[#FFFFFF] px-3 py-1.5 font-bold"
                  />
                  <textarea
                    rows={2}
                    value={ben.description}
                    onChange={(e) =>
                      setBenefits((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        )
                      )
                    }
                    className="w-full rounded-lg border border-[#D6C9B4] bg-[#FFFFFF] px-3 py-1.5"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSaveSection("benefits", benefits);
                setStatusMsg("Benefits section saved.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-5 py-2.5 font-extrabold text-[#FFFFFF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Benefits
            </button>
          </div>
        </div>
      )}

      {/* CONTACT, FOOTER & ANALYTICS */}
      {subTab === "contact_footer" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Contact &amp; Legal Business Details
            </h3>
            <p className="text-[#535C57]">
              Replace all <code>[INSERT ...]</code> placeholders with verified
              registered business, licence, and support details before going
              live.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  ["brandLegalName", "Registered Legal Entity Name"],
                  ["supportEmail", "Support Email"],
                  ["supportPhone", "Support Phone"],
                  ["supportHours", "Support Hours"],
                  ["gstNumber", "GSTIN (If Applicable)"],
                  ["grievanceOfficerName", "Grievance Officer Name"],
                  ["grievanceOfficerEmail", "Grievance Officer Email"],
                  ["grievanceOfficerPhone", "Grievance Officer Phone"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="mb-1 block font-bold text-[#073F30]">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={contact[field]}
                    onChange={(e) =>
                      setContact({ ...contact, [field]: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Registered Business Address
                </label>
                <input
                  type="text"
                  value={contact.registeredAddress}
                  onChange={(e) =>
                    setContact({ ...contact, registeredAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Verified Regulatory / Licence Details (FSSAI / AYUSH / etc.)
                </label>
                <input
                  type="text"
                  value={contact.licenceDetails}
                  onChange={(e) =>
                    setContact({ ...contact, licenceDetails: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold text-[#073F30]">
                  Manufacturer / Marketer Details
                </label>
                <input
                  type="text"
                  value={contact.manufacturerDetails}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      manufacturerDetails: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await onSaveSection("contact", contact);
                setStatusMsg("Contact & legal details saved.");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-5 py-2.5 font-extrabold text-[#FFFFFF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Contact Details
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#073F30]">
                Footer Settings
              </h3>
              <textarea
                rows={2}
                value={footer.description}
                onChange={(e) =>
                  setFooter({ ...footer, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
              <input
                type="text"
                value={footer.copyrightText}
                onChange={(e) =>
                  setFooter({ ...footer, copyrightText: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
              <textarea
                rows={2}
                value={footer.businessNotice}
                onChange={(e) =>
                  setFooter({ ...footer, businessNotice: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
              <button
                type="button"
                onClick={async () => {
                  await onSaveSection("footer", footer);
                  setStatusMsg("Footer saved.");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#073F30] px-4 py-2 font-bold text-[#FFF8ED]"
              >
                <Save className="h-3.5 w-3.5 text-[#F47718]" />
                Save Footer
              </button>
            </div>

            <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#073F30]">
                Analytics Placeholders (Consent-Aware)
              </h3>
              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Google Analytics 4 Measurement ID
                </label>
                <input
                  type="text"
                  value={analytics.gaMeasurementId}
                  onChange={(e) =>
                    setAnalytics({
                      ...analytics,
                      gaMeasurementId: e.target.value,
                    })
                  }
                  placeholder="G-XXXXXXXXXX"
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#073F30]">
                  Meta Pixel ID
                </label>
                <input
                  type="text"
                  value={analytics.metaPixelId}
                  onChange={(e) =>
                    setAnalytics({ ...analytics, metaPixelId: e.target.value })
                  }
                  placeholder="15-digit Pixel ID"
                  className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 font-mono"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-bold text-[#073F30]">
                <input
                  type="checkbox"
                  checked={analytics.consentBannerEnabled}
                  onChange={(e) =>
                    setAnalytics({
                      ...analytics,
                      consentBannerEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#F47718]"
                />
                Require Cookie Consent Banner before firing trackers
              </label>
              <div>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveSection("analytics", analytics);
                    setStatusMsg("Analytics settings saved.");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#073F30] px-4 py-2 font-bold text-[#FFF8ED]"
                >
                  <Save className="h-3.5 w-3.5 text-[#F47718]" />
                  Save Analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FAQS MANAGER */}
      {subTab === "faqs" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Add New FAQ
            </h3>
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="FAQ Question"
              className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
            />
            <textarea
              rows={2}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="FAQ Answer"
              className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
            />
            <button
              type="button"
              onClick={addFaq}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-4 py-2 font-extrabold text-[#FFFFFF]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </button>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={faq.id}
                className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#F47718]">
                    FAQ #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveFaq(faq)}
                      className="rounded-lg bg-[#073F30] px-3 py-1 font-bold text-[#FFF8ED]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFaq(faq.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 py-1 font-bold text-[#991B1B]"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((x) =>
                        x.id === faq.id ? { ...x, question: e.target.value } : x
                      )
                    )
                  }
                  className="w-full rounded-lg border border-[#D6C9B4] px-3 py-1.5 font-semibold"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((x) =>
                        x.id === faq.id ? { ...x, answer: e.target.value } : x
                      )
                    )
                  }
                  className="w-full rounded-lg border border-[#D6C9B4] px-3 py-1.5"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POLICIES MANAGER */}
      {subTab === "policies" && (
        <div className="rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              Edit Legal &amp; Policy Pages
            </h3>
            <select
              value={activePolicySlug}
              onChange={(e) => selectPolicy(e.target.value)}
              className="rounded-xl border border-[#D6C9B4] bg-[#FFF8ED] px-3.5 py-2 font-bold text-[#073F30]"
            >
              {policies.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Page Title
              </label>
              <input
                type="text"
                value={policyTitle}
                onChange={(e) => setPolicyTitle(e.target.value)}
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Subtitle
              </label>
              <input
                type="text"
                value={policySubtitle}
                onChange={(e) => setPolicySubtitle(e.target.value)}
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#073F30]">
              Policy Content (Markdown supported: ## headings, **bold**, - lists)
            </label>
            <textarea
              rows={14}
              value={policyMarkdown}
              onChange={(e) => setPolicyMarkdown(e.target.value)}
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/30 p-3.5 font-mono text-xs leading-relaxed"
            />
          </div>

          <button
            type="button"
            onClick={savePolicy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-6 py-2.5 font-extrabold text-[#FFFFFF]"
          >
            <Save className="h-4 w-4" />
            Save Policy Page
          </button>
        </div>
      )}
    </div>
  );
}
