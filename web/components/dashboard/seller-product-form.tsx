"use client";

import { useState } from "react";

const categories = ["UI Kits", "Templates", "Graphics", "Fonts", "Audio", "Video", "3D Assets", "Developer Tools", "Other"];

const inputClass = "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";
const labelClass = "block text-sm font-medium text-foreground";

export function SellerProductForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submitProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    const form = event.currentTarget;
    try {
      const response = await fetch("/api/seller/products", {
        method: "POST",
        body: new FormData(form),
      });
      const payload = (await response.json()) as { message?: string; product?: { name?: string } };
      if (!response.ok) throw new Error(payload.message || "Product submission failed.");

      form.reset();
      setMessage({ kind: "success", text: `${payload.product?.name || "Your product"} was added and is now available in Explore.` });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Product submission failed." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submitProduct} className="max-w-3xl space-y-6" encType="multipart/form-data">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Add Digital Product</h2>
        <p className="mt-1 text-sm text-muted-foreground">Add the product details and upload the file buyers will receive.</p>
      </div>

      <label className={labelClass}>
        Product Name
        <input name="name" required maxLength={120} placeholder="e.g. Modern UI Kit" className={inputClass} />
      </label>

      <label className={labelClass}>
        Category
        <select name="category" required defaultValue="" className={inputClass}>
          <option value="" disabled>Select Category</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>

      <label className={labelClass}>
        Short Description
        <input name="shortDescription" required maxLength={180} placeholder="A quick summary of your product" className={inputClass} />
      </label>

      <label className={labelClass}>
        Full Description
        <textarea name="description" required rows={6} maxLength={10000} placeholder="Describe what is included and how it helps buyers." className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Price ($)
          <input name="price" required type="number" min="0" step="0.01" placeholder="29" className={inputClass} />
        </label>
        <label className={labelClass}>
          File Type
          <input name="fileType" required maxLength={20} placeholder="ZIP" className={inputClass} />
        </label>
      </div>

      <label className={labelClass}>
        Thumbnail Image URL
        <input name="imageURL" type="url" placeholder="https://example.com/thumbnail.jpg" className={inputClass} />
      </label>

      <label className={labelClass}>
        Tags
        <input name="tags" placeholder="ui-kit, nextjs" className={inputClass} />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">Separate tags with commas.</span>
      </label>

      <label className={labelClass}>
        Digital Product File (Private Storage)
        <input name="digitalFile" required type="file" className="mt-2 block w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium file:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">The file is stored privately and is not exposed as a public download URL.</span>
      </label>

      {message && (
        <p role="status" className={`rounded-lg border px-4 py-3 text-sm ${message.kind === "success" ? "border-primary/25 bg-primary/5 text-foreground" : "border-destructive/30 bg-destructive/5 text-destructive"}`}>
          {message.text}
        </p>
      )}

      <button type="submit" disabled={pending} className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">
        {pending ? "Adding product…" : "Add Digital Product"}
      </button>
    </form>
  );
}
