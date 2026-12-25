import adminService from "./admin.service.js";
const PRODUCT_STATUSES = ["approved", "pending", "rejected"];
const paramId = (req) => {
    const raw = req.params.id;
    const id = Array.isArray(raw) ? raw[0] : raw;
    return id?.trim() || "";
};
const adminIdentity = (req) => ({
    id: req.auth?.id || "unknown-admin",
    name: req.auth?.name || req.auth?.email || "DoomMart Admin",
});
const updateProductStatus = async (req, res) => {
    const id = paramId(req);
    if (!id) {
        res.status(400).json({ message: "Product id is required." });
        return;
    }
    const body = (req.body ?? {});
    const status = typeof body.status === "string" ? body.status.trim() : "";
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
    if (!PRODUCT_STATUSES.includes(status)) {
        res.status(400).json({ message: "A valid product status is required." });
        return;
    }
    if (status === "rejected" && !reason) {
        res.status(400).json({ message: "A rejection reason is required." });
        return;
    }
    const product = await adminService.updateProductStatus(id, status, reason || undefined, adminIdentity(req));
    if (!product) {
        res.status(404).json({ message: "Product not found." });
        return;
    }
    res.json({ message: `Product ${status}.`, product });
};
const archiveProduct = async (req, res) => {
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
const deleteProduct = async (req, res) => {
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
