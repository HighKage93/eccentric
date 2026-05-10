"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAsset = createAsset;
exports.listAssets = listAssets;
exports.getAssetById = getAssetById;
exports.deleteAsset = deleteAsset;
const Asset_1 = require("../models/Asset");
const mongoose_1 = __importDefault(require("mongoose"));
const fs_1 = __importDefault(require("fs"));
async function createAsset(file, tags, userId) {
    const asset = new Asset_1.Asset({
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        tags,
        pathOrUrl: file.path,
        uploadedBy: new mongoose_1.default.Types.ObjectId(userId),
    });
    return asset.save();
}
async function listAssets(filters, userId) {
    const query = { uploadedBy: new mongoose_1.default.Types.ObjectId(userId) };
    if (filters.type) {
        const typeMap = {
            image: '^image/',
            video: '^video/',
            pdf: '^application/pdf$',
        };
        const pattern = typeMap[filters.type];
        if (pattern)
            query.mimeType = { $regex: pattern };
    }
    if (filters.tag) {
        query.tags = { $in: [filters.tag] };
    }
    if (filters.fromDate || filters.toDate) {
        const dateRange = {};
        if (filters.fromDate)
            dateRange.$gte = new Date(filters.fromDate);
        if (filters.toDate)
            dateRange.$lte = new Date(filters.toDate);
        query.uploadDate = dateRange;
    }
    if (filters.q) {
        query.originalName = { $regex: filters.q, $options: 'i' };
    }
    return Asset_1.Asset.find(query).sort({ uploadDate: -1 }).lean();
}
async function getAssetById(id, userId) {
    return Asset_1.Asset.findOne({ _id: id, uploadedBy: new mongoose_1.default.Types.ObjectId(userId) });
}
async function deleteAsset(id, userId) {
    const asset = await Asset_1.Asset.findOneAndDelete({ _id: id, uploadedBy: new mongoose_1.default.Types.ObjectId(userId) });
    if (asset && fs_1.default.existsSync(asset.pathOrUrl)) {
        fs_1.default.unlinkSync(asset.pathOrUrl);
    }
    return asset;
}
//# sourceMappingURL=asset.service.js.map