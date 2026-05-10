import { useEffect, useState, useCallback } from 'react';
import { Asset, AssetFilters } from '../types';
import { getAssets, deleteAsset } from '../api/assets';
import { UploadPanel } from '../components/UploadPanel';
import { AssetGrid } from '../components/AssetGrid';
import { FilterBar } from '../components/FilterBar';
import { PreviewModal } from '../components/PreviewModal';

export function DashboardPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<AssetFilters>({});
  const [preview, setPreview] = useState<Asset | null>(null);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAssets(filters);
      setAssets(data);
    } catch {
      // handled by axios interceptor on 401
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleUploaded = (asset: Asset) => {
    setAssets((prev) => [asset, ...prev]);
  };

  const handleDelete = async (id: string) => {
    await deleteAsset(id);
    setAssets((prev) => prev.filter((a) => a._id !== id));
    if (preview?._id === id) setPreview(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <UploadPanel onUploaded={handleUploaded} />
          </div>
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-800">Your Assets</h1>
              <span className="text-sm text-gray-400">{assets.length} items</span>
            </div>
            <FilterBar filters={filters} onChange={setFilters} />
          </div>
        </div>

        <AssetGrid
          assets={assets}
          loading={loading}
          onPreview={setPreview}
          onDelete={handleDelete}
        />
      </div>

      {preview && <PreviewModal asset={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}
