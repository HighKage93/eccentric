import client from './client';
import { Asset, AssetFilters } from '../types';

export async function uploadAsset(
  file: File,
  tags: string,
  onProgress?: (pct: number) => void
): Promise<Asset> {
  const form = new FormData();
  form.append('file', file);
  if (tags) form.append('tags', tags);

  const res = await client.post<Asset>('/assets/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
  return res.data;
}

export async function getAssets(filters?: AssetFilters): Promise<Asset[]> {
  const res = await client.get<Asset[]>('/assets', { params: filters });
  return res.data;
}

export async function getAsset(id: string): Promise<Asset> {
  const res = await client.get<Asset>(`/assets/${id}`);
  return res.data;
}

export async function deleteAsset(id: string): Promise<void> {
  await client.delete(`/assets/${id}`);
}

export function getPreviewUrl(id: string): string {
  return `/api/assets/${id}/preview`;
}

export function getDownloadUrl(id: string): string {
  return `/api/assets/${id}/download`;
}
