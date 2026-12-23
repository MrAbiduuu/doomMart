import type { Request, Response } from "express";
import adminService from "./admin.service.ts";
import type { AdminIdentity, AdminProductStatus } from "./admin.model.ts";

const PRODUCT_STATUSES: AdminProductStatus[] = ["approved", "pending", "rejected"];

const paramId = (req: Request): string => {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  return id?.trim() || "";
};

const adminIdentity = (req: Request): AdminIdentity => ({
  id: req.header("x-admin-id")?.trim() || "unknown-admin",
  name: req.header("x-admin-name")?.trim() || "DoomMart Admin",
});

const updateProductStatus = async (req: Request, res: Response) => {
  const id = paramId(req);
  if (!id) {
    res.status(400).json({ message: "Product id is required." });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const status = typeof body.status === "string" ? body.status.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

  if (!PRODUCT_STATUSES.includes(status as AdminProductStatus)) {
    res.status(400).json({ message: "A valid product status is required." });
    return;
  }
  if (status === "rejected" && !reason) {
    res.status(400).json({ message: "A rejection reason is required." });
    return;
  }

  const product = await adminService.updateProductStatus(
    id,
    status as AdminProductStatus,
    reason || undefined,
    adminIdentity(req)
  );
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.json({ message: `Product ${status}.`, product });
};

const archiveProduct = async (req: Request, res: Response) => {
  const id = paramId(req);
  if (!id) {
    res.status(400).json({ message: "Product id is required." });
    return;
  }

  const product = await adminService.archiveProduct(id, adminIdentity(req));
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.json({ message: "Product archived.", product });
};

const deleteProduct = async (req: Request, res: Response) => {
  const id = paramId(req);
  if (!id) {
    res.status(400).json({ message: "Product id is required." });
    return;
  }

  const product = await adminService.deleteProduct(id);
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.json({ message: `Deleted "${product.name}".` });
};

export default { updateProductStatus, archiveProduct, deleteProduct };
