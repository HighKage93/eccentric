import { useRef, useState, DragEvent } from 'react';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadAsset } from '../api/assets';
import { Asset } from '../types';
import { ProgressBar } from './ProgressBar';

interface Props {
  onUploaded: (asset: Asset) => void;
}

const ACCEPTED = '.jpg,.jpeg,.png,.gif,.webp,.svg,.pdf,.mp4,.mov,.avi,.webm';

const FILE_TYPE_BADGES = [
  { label: 'JPG', color: 'bg-blue-50 text-blue-600' },
  { label: 'PNG', color: 'bg-blue-50 text-blue-600' },
  { label: 'GIF', color: 'bg-blue-50 text-blue-600' },
  { label: 'WEBP', color: 'bg-blue-50 text-blue-600' },
  { label: 'SVG', color: 'bg-blue-50 text-blue-600' },
  { label: 'PDF', color: 'bg-red-50 text-red-600' },
  { label: 'MP4', color: 'bg-purple-50 text-purple-600' },
  { label: 'MOV', color: 'bg-purple-50 text-purple-600' },
  { label: 'AVI', color: 'bg-purple-50 text-purple-600' },
  { label: 'WEBM', color: 'bg-purple-50 text-purple-600' },
];

export function UploadPanel({ onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [tags, setTags] = useState('');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [dragging, setDragging] = useState(false);

  const pickFile = (f: File) => {
    setFile(f);
    setStatus('idle');
    setErrorMsg('');
    setProgress(0);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) pickFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    setProgress(0);
    try {
      const asset = await uploadAsset(file, tags, setProgress);
      setStatus('success');
      setFile(null);
      setTags('');
      setProgress(0);
      onUploaded(asset);
    } catch (err: unknown) {
      setStatus('error');
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Upload failed';
      setErrorMsg(msg);
    }
  };

  const clearFile = () => {
    setFile(null);
    setStatus('idle');
    setProgress(0);
    setErrorMsg('');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Upload Asset</h2>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-300'
        } ${file ? 'cursor-default' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && pickFile(e.target.files[0])}
        />

        {file ? (
          <div className="flex items-center justify-between gap-3">
            <div className="text-left min-w-0">
              <p className="font-medium text-gray-700 truncate">{file.name}</p>
              <p className="text-sm text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); clearFile(); }} className="text-gray-400 hover:text-red-500 flex-shrink-0">
              <X size={20} />
            </button>
          </div>
        ) : (
          <>
            <Upload className="mx-auto mb-3 text-gray-300" size={40} />
            <p className="text-gray-500 text-sm">Drag & drop or <span className="text-primary-600 font-medium">browse</span></p>
            <p className="text-xs text-gray-400 mt-1 mb-3">Max 100MB per file</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {FILE_TYPE_BADGES.map(({ label, color }) => (
                <span key={label} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${color}`}>
                  {label}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {file && (
        <div className="mt-4 space-y-3">
          <input
            type="text"
            placeholder="Tags (comma-separated, e.g. logo, brand, 2024)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />

          {status === 'uploading' && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar progress={progress} />
            </div>
          )}

          {status === 'error' && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
              <AlertCircle size={16} /> {errorMsg}
            </div>
          )}

          {status === 'success' && (
            <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 px-3 py-2 rounded-lg">
              <CheckCircle size={16} /> Uploaded successfully!
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={status === 'uploading'}
            className="w-full py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {status === 'uploading' ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      )}
    </div>
  );
}
