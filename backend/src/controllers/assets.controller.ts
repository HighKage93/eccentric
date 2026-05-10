import { Response } from 'express';
import fs from 'fs';
import { AuthRequest } from '../types';
import {
  createAsset,
  listAssets,
  getAssetById,
  deleteAsset,
} from '../services/asset.service';

export async function uploadAsset(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }
    const tags: string[] = req.body.tags
      ? req.body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
      : [];

    const asset = await createAsset(req.file, tags, req.user!.userId);
    res.status(201).json(asset);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    res.status(500).json({ message });
  }
}

export async function getAssets(req: AuthRequest, res: Response): Promise<void> {
  try {
    const assets = await listAssets(req.query as Record<string, string>, req.user!.userId);
    res.json(assets);
  } catch {
    res.status(500).json({ message: 'Failed to retrieve assets' });
  }
}

export async function getAsset(req: AuthRequest, res: Response): Promise<void> {
  try {
    const asset = await getAssetById(req.params.id, req.user!.userId);
    if (!asset) { res.status(404).json({ message: 'Asset not found' }); return; }
    res.json(asset);
  } catch {
    res.status(500).json({ message: 'Failed to retrieve asset' });
  }
}

export async function downloadAsset(req: AuthRequest, res: Response): Promise<void> {
  try {
    const asset = await getAssetById(req.params.id, req.user!.userId);
    if (!asset) { res.status(404).json({ message: 'Asset not found' }); return; }

    if (!fs.existsSync(asset.pathOrUrl)) {
      res.status(404).json({ message: 'File not found on disk' });
      return;
    }

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(asset.originalName)}"`);
    res.setHeader('Content-Type', asset.mimeType);
    fs.createReadStream(asset.pathOrUrl).pipe(res);
  } catch {
    res.status(500).json({ message: 'Download failed' });
  }
}

export async function previewAsset(req: AuthRequest, res: Response): Promise<void> {
  try {
    const asset = await getAssetById(req.params.id, req.user!.userId);
    if (!asset) { res.status(404).json({ message: 'Asset not found' }); return; }

    if (!fs.existsSync(asset.pathOrUrl)) {
      res.status(404).json({ message: 'File not found on disk' });
      return;
    }

    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(asset.originalName)}"`);
    fs.createReadStream(asset.pathOrUrl).pipe(res);
  } catch {
    res.status(500).json({ message: 'Preview failed' });
  }
}

export async function removeAsset(req: AuthRequest, res: Response): Promise<void> {
  try {
    const asset = await deleteAsset(req.params.id, req.user!.userId);
    if (!asset) { res.status(404).json({ message: 'Asset not found' }); return; }
    res.json({ message: 'Asset deleted' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
}
