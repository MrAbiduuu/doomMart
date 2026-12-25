import { GridFSBucket, ObjectId } from "mongodb";
import { collection } from "../../src/config/database/db.js";
const productsCollection = () => collection.collection("products");
const privateFiles = () => new GridFSBucket(collection.db(), { bucketName: "privateProductFiles" });
const publicProjection = { digitalFileId: 0, digitalFileName: 0 };
function productFilter(id) {
    return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { slug: id };
}
function moderationEntry(status, reason, admin) {
    return {
        status,
        ...(reason ? { reason } : {}),
        adminId: admin.id,
        adminName: admin.name,
        at: new Date(),
    };
}
const updateProductStatus = async (id, status, reason, admin) => {
    const filter = productFilter(id);
    const update = {
        $set: {
            status,
            updatedAt: new Date(),
            ...(status === "rejected" ? { rejectionReason: reason } : {}),
        },
        $push: { moderationHistory: moderationEntry(status, reason, admin) },
    };
    if (status !== "rejected") {
        update.$unset = { rejectionReason: "" };
    }
    const result = await productsCollection().updateOne(filter, update);
    if (result.matchedCount === 0) {
        return null;
    }
    return productsCollection().findOne(filter, { projection: publicProjection });
};
const archiveProduct = async (id, admin) => {
    const filter = productFilter(id);
    const result = await productsCollection().updateOne(filter, {
        $set: { status: "archived", updatedAt: new Date() },
        $push: { moderationHistory: moderationEntry("archived", undefined, admin) },
    });
    if (result.matchedCount === 0) {
        return null;
    }
    return productsCollection().findOne(filter, { projection: publicProjection });
};
const deleteProduct = async (id) => {
    const product = await productsCollection().findOne(productFilter(id));
    if (!product) {
        return null;
    }
    const fileId = product.digitalFileId;
    if (fileId) {
        const objectId = typeof fileId === "string" ? (ObjectId.isValid(fileId) ? new ObjectId(fileId) : null) : fileId;
        if (objectId) {
            await privateFiles().delete(objectId).catch(() => undefined);
        }
    }
    await productsCollection().deleteOne({ _id: product._id });
    return product;
};
export default { updateProductStatus, archiveProduct, deleteProduct };
