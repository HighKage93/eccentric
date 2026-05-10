import React, { useState, useEffect } from 'react';
import { Eye, Download, Trash2, Tag, FileImage, FileVideo, FileText, File } from 'lucide-react';
import { Asset } from '../types';
import { getPreviewUrl, getDownloadUrl } from '../api/assets';

interface Props {
  asset: Asset;
  onPreview: (asset: Asset) => void;
  onDelete: (id: string) => void;
}

function AssetIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith('image/')) return <FileImage size={32} className="text-blue-400" />;
  if (mimeType.startsWith('video/')) return <FileVideo size={32} className="text-purple-400" />;
  if (mimeType === 'application/pdf') return <FileText size={32} className="text-red-400" />;
  return <File size={32} className="text-gray-400" />;
}

export function AssetCard({ asset, onPreview, onDelete }: Props) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const isImage = asset.mimeType.startsWith('image/');
  const token = localStorage.getItem('dam_token') ?? '';

  useEffect(() => {
    if (!isImage) return;
    let objectUrl: string;
    fetch(getPreviewUrl(asset._id), { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.blob())
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setThumbUrl(objectUrl);
      })
      .catch(() => setThumbUrl(null));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [asset._id, token, isImage]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await fetch(getDownloadUrl(asset._id), { headers: { Authorization: `Bearer ${token}` } });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = asset.originalName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete "${asset.originalName}"?`)) onDelete(asset._id);
  };

  return (
    <div
      onClick={() => onPreview(asset)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group overflow-hidden"
    >
      <div className="aspect-video bg-gray-50 flex items-center justify-center overflow-hidden relative">
        {isImage && thumbUrl ? (
          <img
            src={thumbUrl}
            alt={asset.originalName}
            className="w-full h-full object-cover"
          />
        ) : (
          <AssetIcon mimeType={asset.mimeType} />
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
      </div>

      <div className="p-3">
        <p className="font-medium text-gray-800 text-sm truncate" title={asset.originalName}>
          {asset.originalName}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          {(asset.sizeBytes / 1024).toFixed(1)} KB · {new Date(asset.uploadDate).toLocaleDateString()}
        </p>

        {asset.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {asset.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="flex items-center gap-0.5 text-xs bg-primary-50 text-primary-700 px-1.5 py-0.5 rounded-full">
                <Tag size={9} /> {tag}
              </span>
            ))}
            {asset.tags.length > 3 && (
              <span className="text-xs text-gray-400">+{asset.tags.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
          <button
            onClick={(e) => { e.stopPropagation(); onPreview(asset); }}
            className="flex-1 flex items-center justify-center gap-1 text-xs text-gray-500 hover:text-primary-600 py-1 rounded-lg hover:bg-primary-50 transition-colors"
          >
            <Eye size={13} /> Preview
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-1 text-xs text-gray-500 hover:text-primary-600 py-1 rounded-lg hover:bg-primary-50 transition-colors"
          >
            <Download size={13} /> Download
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center justify-center px-2 text-xs text-gray-400 hover:text-red-500 py-1 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
