import { useEffect, useState } from 'react';
import { X, Download, Loader2 } from 'lucide-react';
import { Asset } from '../types';
import { getPreviewUrl, getDownloadUrl } from '../api/assets';

interface Props {
  asset: Asset;
  onClose: () => void;
}

export function PreviewModal({ asset, onClose }: Props) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const token = localStorage.getItem('dam_token') ?? '';
  const isImage = asset.mimeType.startsWith('image/');
  const isVideo = asset.mimeType.startsWith('video/');
  const isPdf = asset.mimeType === 'application/pdf';
  const canPreview = isImage || isVideo || isPdf;

  useEffect(() => {
    if (!canPreview) { setLoading(false); return; }

    let objectUrl: string;
    fetch(getPreviewUrl(asset._id), { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error('fetch failed');
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [asset._id, token, canPreview]);

  const handleDownload = async () => {
    const res = await fetch(getDownloadUrl(asset._id), { headers: { Authorization: `Bearer ${token}` } });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = asset.originalName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 truncate">{asset.originalName}</p>
            <p className="text-xs text-gray-400">{asset.mimeType} · {(asset.sizeBytes / 1024).toFixed(1)} KB</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 ml-4">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Download size={15} /> Download
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={22} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto flex items-center justify-center p-4 bg-gray-50 min-h-0">
          {loading && (
            <div className="flex flex-col items-center gap-3 text-gray-400">
              <Loader2 size={32} className="animate-spin" />
              <p className="text-sm">Loading preview...</p>
            </div>
          )}

          {!loading && error && (
            <div className="text-center text-gray-500 py-16">
              <p className="text-4xl mb-3">⚠️</p>
              <p className="font-medium">Preview failed to load</p>
              <button onClick={handleDownload} className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
                Download instead
              </button>
            </div>
          )}

          {!loading && !error && blobUrl && isImage && (
            <img
              src={blobUrl}
              alt={asset.originalName}
              className="max-w-full max-h-full object-contain rounded-lg"
              style={{ maxHeight: 'calc(90vh - 120px)' }}
            />
          )}

          {!loading && !error && blobUrl && isVideo && (
            <video
              src={blobUrl}
              controls
              className="max-w-full rounded-lg"
              style={{ maxHeight: 'calc(90vh - 120px)' }}
            />
          )}

          {!loading && !error && blobUrl && isPdf && (
            <iframe
              src={blobUrl}
              title={asset.originalName}
              className="w-full rounded-lg border border-gray-200"
              style={{ height: 'calc(90vh - 120px)' }}
            />
          )}

          {!loading && !canPreview && (
            <div className="text-center text-gray-500 py-16">
              <p className="text-4xl mb-3">📄</p>
              <p className="font-medium">{asset.originalName}</p>
              <p className="text-sm text-gray-400 mt-1">Preview not available for this file type</p>
              <button onClick={handleDownload} className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
                Download to view
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
