"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadAsset = uploadAsset;
exports.getAssets = getAssets;
exports.getAsset = getAsset;
exports.downloadAsset = downloadAsset;
exports.previewAsset = previewAsset;
exports.removeAsset = removeAsset;
const fs_1 = __importDefault(require("fs"));
const asset_service_1 = require("../services/asset.service");
async function uploadAsset(req, res) {
    try {
        if (!req.file) {
            res.status(400).json({ message: 'No file uploaded' });
            return;
        }
        const tags = req.body.tags
            ? req.body.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : [];
        const asset = await (0, asset_service_1.createAsset)(req.file, tags, req.user.userId);
        res.status(201).json(asset);
    }
    catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        res.status(500).json({ message });
    }
}
async function getAssets(req, res) {
    try {
        const assets = await (0, asset_service_1.listAssets)(req.query, req.user.userId);
        res.json(assets);
    }
    catch {
        res.status(500).json({ message: 'Failed to retrieve assets' });
    }
}
async function getAsset(req, res) {
    try {
        const asset = await (0, asset_service_1.getAssetById)(req.params.id, req.user.userId);
        if (!asset) {
            res.status(404).json({ message: 'Asset not found' });
            return;
        }
        res.json(asset);
    }
    catch {
        res.status(500).json({ message: 'Failed to retrieve asset' });
    }
}
async function downloadAsset(req, res) {
    try {
        const asset = await (0, asset_service_1.getAssetById)(req.params.id, req.user.userId);
        if (!asset) {
            res.status(404).json({ message: 'Asset not found' });
            return;
        }
        if (!fs_1.default.existsSync(asset.pathOrUrl)) {
            res.status(404).json({ message: 'File not found on disk' });
            return;
        }
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(asset.originalName)}"`);
        res.setHeader('Content-Type', asset.mimeType);
        fs_1.default.createReadStream(asset.pathOrUrl).pipe(res);
    }
    catch {
        res.status(500).json({ message: 'Download failed' });
    }
}
async function previewAsset(req, res) {
    try {
        const asset = await (0, asset_service_1.getAssetById)(req.params.id, req.user.userId);
        if (!asset) {
            res.status(404).json({ message: 'Asset not found' });
            return;
        }
        if (!fs_1.default.existsSync(asset.pathOrUrl)) {
            res.status(404).json({ message: 'File not found on disk' });
            return;
        }
        res.setHeader('Content-Type', asset.mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(asset.originalName)}"`);
        fs_1.default.createReadStream(asset.pathOrUrl).pipe(res);
    }
    catch {
        res.status(500).json({ message: 'Preview failed' });
    }
}
async function removeAsset(req, res) {
    try {
        const asset = await (0, asset_service_1.deleteAsset)(req.params.id, req.user.userId);
        if (!asset) {
            res.status(404).json({ message: 'Asset not found' });
            return;
        }
        res.json({ message: 'Asset deleted' });
    }
    catch {
        res.status(500).json({ message: 'Delete failed' });
    }
}
//# sourceMappingURL=assets.controller.js.map