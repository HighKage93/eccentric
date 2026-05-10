import { Asset } from '../models/Asset';
import { AssetFilters } from '../types';
import mongoose from 'mongoose';
import fs from 'fs';

export async function createAsset(
  file: Express.Multer.File,
  tags: string[],
  userId: string
) {
  const asset = new Asset({
    originalName: file.originalname,
    storedName: file.filename,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    tags,
    pathOrUrl: file.path,
    uploadedBy: new mongoose.Types.ObjectId(userId),
  });
  return asset.save();
}

export async function listAssets(filters: AssetFilters, userId: string) {
  const query: Record<string, unknown> = { uploadedBy: new mongoose.Types.ObjectId(userId) };

  if (filters.type) {
    const typeMap: Record<string, string> = {
      image: '^image/',
      video: '^video/',
      pdf: '^application/pdf$',
    };
    const pattern = typeMap[filters.type];
    if (pattern) query.mimeType = { $regex: pattern };
  }

  if (filters.tag) {
    // Case-insensitive partial match against any element in the tags array
    query.tags = { $elemMatch: { $regex: filters.tag.trim(), $options: 'i' } };
  }

  if (filters.fromDate || filters.toDate) {
    const dateRange: Record<string, Date> = {};
    // Parse as local time (no trailing Z) so the date picker value maps to the user's timezone.
    // toDate gets extended to end of day so documents uploaded any time on that day are included.
    if (filters.fromDate) dateRange.$gte = new Date(`${filters.fromDate}T00:00:00`);
    if (filters.toDate) dateRange.$lte = new Date(`${filters.toDate}T23:59:59.999`);
    query.uploadDate = dateRange;
  }

  if (filters.q) {
    query.originalName = { $regex: filters.q, $options: 'i' };
  }

  return Asset.find(query).sort({ uploadDate: -1 }).lean();
}

export async function getAssetById(id: string, userId: string) {
  return Asset.findOne({ _id: id, uploadedBy: new mongoose.Types.ObjectId(userId) });
}

export async function deleteAsset(id: string, userId: string) {
  const asset = await Asset.findOneAndDelete({ _id: id, uploadedBy: new mongoose.Types.ObjectId(userId) });
  if (asset && fs.existsSync(asset.pathOrUrl)) {
    fs.unlinkSync(asset.pathOrUrl);
  }
  return asset;
}
