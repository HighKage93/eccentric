import { Search, X } from 'lucide-react';
import { AssetFilters } from '../types';

interface Props {
  filters: AssetFilters;
  onChange: (f: AssetFilters) => void;
}

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'image', label: 'Images' },
  { value: 'pdf', label: 'PDFs' },
  { value: 'video', label: 'Videos' },
];

export function FilterBar({ filters, onChange }: Props) {
  const update = (patch: Partial<AssetFilters>) => onChange({ ...filters, ...patch });

  const clear = () => onChange({ q: '', type: '', fromDate: '', toDate: '', tag: '' });

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[180px] relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.q ?? ''}
            onChange={(e) => update({ q: e.target.value })}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>

        <select
          value={filters.type ?? ''}
          onChange={(e) => update({ type: e.target.value })}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Tag filter"
          value={filters.tag ?? ''}
          onChange={(e) => update({ tag: e.target.value })}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 w-28"
        />

        <div className="flex gap-2 items-center">
          <input
            type="date"
            value={filters.fromDate ?? ''}
            onChange={(e) => update({ fromDate: e.target.value })}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
          <span className="text-gray-400 text-sm">to</span>
          <input
            type="date"
            value={filters.toDate ?? ''}
            onChange={(e) => update({ toDate: e.target.value })}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>

        {hasFilters && (
          <button onClick={clear} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors">
            <X size={15} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
