"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const defaultCategories = ["UI Kits", "Templates", "Graphics", "Fonts", "Audio", "Video", "3D Assets", "Developer Tools", "Other"];

const inputClass = "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";
const labelClass = "block text-sm font-medium text-foreground";

export type EditableProduct = {
  _id: string;
  name: string;
  category?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price?: number | null;
  fileType?: string | null;
  imageURL?: string | null;
  tags?: unknown;
};

type SellerProductFormProps = {
  product?: EditableProduct;
};

function initialTags(tags: unknown): string {
  return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === "string").join(", ") : "";
}

export function SellerProductForm({ product }: SellerProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(product);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const categories =
    product?.category && !defaultCategories.includes(product.category)
      ? [product.category, ...defaultCategories]
      : defaultCategories;

  async function submitProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    const form = event.currentTarget;
    const toastId = toast.loading(isEditing ? "Updating product..." : "Creating product...");
    try {
      const response = await fetch(
        isEditing && product ? `/api/seller/products/${encodeURIComponent(product._id)}` : "/api/seller/products",
        {
          method: isEditing ? "PATCH" : "POST",
          body: new FormData(form),
        }
      );
      const payload = (await response.json()) as { message?: string; product?: { name?: string } };
      if (!response.ok) throw new Error(payload.message || (isEditing ? "Product update failed." : "Product submission failed."));

      if (isEditing) {
        toast.success(`${payload.product?.name || "Product"} updated successfully.`, { id: toastId });
        router.push("/dashboard/seller/products");
        router.refresh();
        return;
      }

      form.reset();
      const successText = `${payload.product?.name || "Your product"} was added and is now available in Explore.`;
      setMessage({ kind: "success", text: successText });
      toast.success(successText, { id: toastId });
    } catch (error) {
      const text = error instanceof Error ? error.message : isEditing ? "Product update failed." : "Product submission failed.";
      setMessage({ kind: "error", text });
      toast.error(text, { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submitProduct} className="max-w-3xl space-y-6" encType="multipart/form-data">
      <div>
        <h2 className="text-xl font-semibold text-foreground">{isEditing ? "Edit Digital Product" : "Add Digital Product"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isEditing
            ? "Update the product details. Important changes return the product to pending review."
            : "Add the product details and upload the file buyers will receive."}
        </p>
      </div>

      <label className={labelClass}>
        Product Name
        <input name="name" required maxLength={120} defaultValue={product?.name ?? ""} placeholder="e.g. Modern UI Kit" className={inputClass} />
      </label>

      <label className={labelClass}>
        Category
        <select name="category" required defaultValue={product?.category ?? ""} className={inputClass}>
          <option value="" disabled>Select Category</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>

      <label className={labelClass}>
        Short Description
        <input name="shortDescription" required maxLength={180} defaultValue={product?.shortDescription ?? ""} placeholder="A quick summary of your product" className={inputClass} />
      </label>

      <label className={labelClass}>
        Full Description
        <textarea name="description" required rows={6} maxLength={10000} defaultValue={product?.description ?? ""} placeholder="Describe what is included and how it helps buyers." className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Price ($)
          <input name="price" required type="number" min="0" step="0.01" defaultValue={typeof product?.price === "number" ? product.price : undefined} placeholder="29" className={inputClass} />
        </label>
        <label className={labelClass}>
          File Type
          <input name="fileType" required maxLength={20} defaultValue={product?.fileType ?? ""} placeholder="ZIP" className={inputClass} />
        </label>
      </div>

      <label className={labelClass}>
        Thumbnail Image URL
        <input name="imageURL" type="url" defaultValue={product?.imageURL ?? ""} placeholder="https://example.com/thumbnail.jpg" className={inputClass} />
      </label>

      <label className={labelClass}>
        Tags
        <input name="tags" defaultValue={initialTags(product?.tags)} placeholder="ui-kit, nextjs" className={inputClass} />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">Separate tags with commas.</span>
      </label>

      <label className={labelClass}>
        Digital Product File (Private Storage)
        <input name="digitalFile" required={!isEditing} type="file" className="mt-2 block w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium file:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          {isEditing
            ? "Leave empty to keep the current file. The file is stored privately and is not exposed as a public download URL."
            : "The file is stored privately and is not exposed as a public download URL."}
        </span>
      </label>

      {message && (
        <p role="status" className={`rounded-lg border px-4 py-3 text-sm ${message.kind === "success" ? "border-primary/25 bg-primary/5 text-foreground" : "border-destructive/30 bg-destructive/5 text-destructive"}`}>
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">
          {pending ? (isEditing ? "Saving changes…" : "Adding product…") : isEditing ? "Save Changes" : "Add Digital Product"}
        </button>
        {isEditing ? (
          <button type="button" onClick={() => router.push("/dashboard/seller/products")} className="rounded-lg border border-border bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
