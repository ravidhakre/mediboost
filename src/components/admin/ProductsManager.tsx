"use client";

import { Plus, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { calculatePricing, formatINRPaisa, paisaToRupees } from "@/lib/pricing";
import type { Product } from "@/lib/types";

interface ProductDraft {
  id?: number;
  slug: string;
  name: string;
  subtitle: string;
  category: "combo" | "individual";
  shortDescription: string;
  description: string;
  quantityLabel: string;
  packDuration: string;
  ingredients: string;
  usageInstructions: string;
  imageUrl: string;
  mrp: number;
  discountPercent: number;
  stock: number;
  isVisible: boolean;
  isFeaturedCombo: boolean;
  sortOrder: number;
}

const EMPTY_DRAFT: ProductDraft = {
  slug: "",
  name: "",
  subtitle: "",
  category: "individual",
  shortDescription: "",
  description: "",
  quantityLabel: "",
  packDuration: "1 Month",
  ingredients: "",
  usageInstructions: "",
  imageUrl: "/images/combo-pack.jpg",
  mrp: 999,
  discountPercent: 70,
  stock: 100,
  isVisible: true,
  isFeaturedCombo: false,
  sortOrder: 10,
};

export function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function loadProducts() {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function startEdit(p: Product) {
    setFeedback("");
    setDraft({
      id: p.id,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      category: p.category,
      shortDescription: p.shortDescription,
      description: p.description,
      quantityLabel: p.quantityLabel,
      packDuration: p.packDuration,
      ingredients: p.ingredients,
      usageInstructions: p.usageInstructions,
      imageUrl: p.imageUrl,
      mrp: paisaToRupees(p.mrpPaisa),
      discountPercent: p.discountPercent,
      stock: p.stock,
      isVisible: p.isVisible,
      isFeaturedCombo: p.isFeaturedCombo,
      sortOrder: p.sortOrder,
    });
  }

  async function handleImageUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setDraft((prev) => (prev ? { ...prev, imageUrl: data.url } : null));
        setFeedback("Image uploaded successfully.");
      } else {
        setFeedback(data.error || "Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setFeedback("");
    try {
      const url = draft.id
        ? `/api/admin/products/${draft.id}`
        : "/api/admin/products";
      const method = draft.id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(`Error: ${data.error || "Failed to save product"}`);
      } else {
        setFeedback("Product saved successfully.");
        setDraft(null);
        loadProducts();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(`Error: ${data.error || "Could not delete product"}`);
    } else {
      setFeedback("Product deleted.");
      loadProducts();
    }
  }

  const previewCalc = draft
    ? calculatePricing(draft.mrp, draft.discountPercent, 1, true)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#073F30]">
            Product Catalog Management
          </h2>
          <p className="text-xs text-[#535C57]">
            Edit the Monthly Combo and individual Oil, Powder, and Capsules
            details, ingredients, usage, stock, and images.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFeedback("");
            setDraft({ ...EMPTY_DRAFT });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47718] px-4 py-2.5 text-xs font-extrabold text-[#FFFFFF] hover:bg-[#DC640C]"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {feedback && (
        <p className="rounded-xl border border-[#E6DAC6] bg-[#FFF0DF] px-4 py-2.5 text-xs font-semibold text-[#073F30]">
          {feedback}
        </p>
      )}

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex gap-4 rounded-2xl border border-[#E6DAC6] bg-[#FFFFFF] p-4 shadow-xs"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E6DAC6] bg-[#FFF8ED]">
              <Image
                src={p.imageUrl}
                alt={p.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-[#073F30] px-2 py-0.5 text-[10px] font-bold text-[#FFF8ED] uppercase">
                    {p.category}
                  </span>
                  {p.isFeaturedCombo && (
                    <span className="rounded bg-[#F47718] px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF] uppercase">
                      Active Combo
                    </span>
                  )}
                  {!p.isVisible && (
                    <span className="rounded bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                      Hidden
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-serif text-base font-bold text-[#073F30]">
                  {p.name}
                </h3>
                <p className="mt-0.5 text-[#535C57] tabular-nums">
                  MRP {formatINRPaisa(p.mrpPaisa)} &bull; {p.discountPercent}%
                  OFF &rarr;{" "}
                  <strong className="text-[#073F30]">
                    {formatINRPaisa(p.sellingPricePaisa, {
                      forceDecimals: true,
                    })}
                  </strong>{" "}
                  &bull; Stock: {p.stock}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="rounded-lg bg-[#FFF0DF] px-3 py-1.5 font-bold text-[#073F30] hover:bg-[#F47718] hover:text-[#FFFFFF]"
                >
                  Edit Product
                </button>
                {!p.isFeaturedCombo && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#991B1B]/25 px-2.5 py-1.5 font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Product Form */}
      {draft && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border-2 border-[#073F30]/20 bg-[#FFFFFF] p-6 text-xs shadow-luxury"
        >
          <div className="flex items-center justify-between border-b border-[#F0E6D6] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#073F30]">
              {draft.id ? `Edit: ${draft.name}` : "Create New Product"}
            </h3>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="font-bold text-[#535C57] hover:text-[#073F30]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={draft.slug}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "-"),
                  })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Category
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value as "combo" | "individual",
                  })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              >
                <option value="combo">Monthly Combo</option>
                <option value="individual">Individual Item</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Subtitle
              </label>
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) =>
                  setDraft({ ...draft, subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Quantity Label
              </label>
              <input
                type="text"
                value={draft.quantityLabel}
                onChange={(e) =>
                  setDraft({ ...draft, quantityLabel: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Pack Duration
              </label>
              <input
                type="text"
                value={draft.packDuration}
                onChange={(e) =>
                  setDraft({ ...draft, packDuration: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                MRP (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={draft.mrp}
                onChange={(e) =>
                  setDraft({ ...draft, mrp: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Discount (%) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="95"
                required
                value={draft.discountPercent}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    discountPercent: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Calculated Selling Price
              </label>
              <div className="rounded-xl border border-[#E6DAC6] bg-[#FFF8ED] px-3 py-2 font-extrabold text-[#073F30] tabular-nums">
                {previewCalc
                  ? formatINRPaisa(previewCalc.unitSellingPaisa, {
                      forceDecimals: true,
                    })
                  : "—"}
              </div>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Stock Units
              </label>
              <input
                type="number"
                min="0"
                value={draft.stock}
                onChange={(e) =>
                  setDraft({ ...draft, stock: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2 tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#073F30]">
                Product Image URL or Upload
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  required
                  value={draft.imageUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, imageUrl: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-[#D6C9B4] px-3 py-2"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#073F30] px-3.5 py-2 font-bold text-[#FFF8ED] hover:bg-[#145B43]">
                  <Upload className="h-3.5 w-3.5 text-[#F47718]" />
                  {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#073F30]">
                Ingredients (Verified Label Text)
              </label>
              <textarea
                rows={3}
                value={draft.ingredients}
                onChange={(e) =>
                  setDraft({ ...draft, ingredients: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-bold text-[#073F30]">
                Usage Instructions (Verified Manufacturer Guidance)
              </label>
              <textarea
                rows={2}
                value={draft.usageInstructions}
                onChange={(e) =>
                  setDraft({ ...draft, usageInstructions: e.target.value })
                }
                className="w-full rounded-xl border border-[#D6C9B4] px-3 py-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 font-bold text-[#073F30]">
              <input
                type="checkbox"
                checked={draft.isVisible}
                onChange={(e) =>
                  setDraft({ ...draft, isVisible: e.target.checked })
                }
                className="accent-[#F47718]"
              />
              Visible on Storefront
            </label>
            <label className="inline-flex items-center gap-2 font-bold text-[#073F30]">
              <input
                type="checkbox"
                checked={draft.isFeaturedCombo}
                onChange={(e) =>
                  setDraft({ ...draft, isFeaturedCombo: e.target.checked })
                }
                className="accent-[#F47718]"
              />
              Featured Monthly Combo
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-xl border border-[#E6DAC6] px-4 py-2 font-bold text-[#073F30]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#F47718] px-6 py-2 font-extrabold text-[#FFFFFF] hover:bg-[#DC640C]"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
