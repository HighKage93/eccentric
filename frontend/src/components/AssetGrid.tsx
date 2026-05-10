import { Asset } from '../types';
import { AssetCard } from './AssetCard';
import { FolderOpen } from 'lucide-react';

interface Props {
  assets: Asset[];
  loading: boolean;
  onPreview: (asset: Asset) => void;
  onDelete: (id: string) => void;
}

export function AssetGrid({ assets, loading, onPreview, onDelete }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 animate-pulse">
            <div className="aspect-video bg-gray-100 rounded-t-2xl" />
            <div className="p-3 space-y-2">
              <div className="h-3 bg-gray-100 rounded w-3/4" />
              <div className="h-2 bg-gray-100 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <FolderOpen size={48} className="mx-auto mb-3 text-gray-200" />
        <p className="font-medium">No assets found</p>
        <p className="text-sm mt-1">Upload your first asset or adjust your filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {assets.map((asset) => (
        <AssetCard key={asset._id} asset={asset} onPreview={onPreview} onDelete={onDelete} />
      ))}
    </div>
  );
}
