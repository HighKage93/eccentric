import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { AssetCard } from '../src/components/AssetCard';
import { Asset } from '../src/types';

vi.mock('../src/api/assets', () => ({
  getPreviewUrl: (id: string) => `/api/assets/${id}/preview`,
  getDownloadUrl: (id: string) => `/api/assets/${id}/download`,
}));

const mockAsset: Asset = {
  _id: 'abc123',
  originalName: 'logo.png',
  storedName: 'uuid.png',
  mimeType: 'image/png',
  sizeBytes: 12345,
  uploadDate: '2024-01-15T00:00:00Z',
  tags: ['brand', 'logo'],
  pathOrUrl: '/uploads/uuid.png',
  uploadedBy: 'user1',
};

describe('AssetCard', () => {
  it('renders asset name and tags', () => {
    render(<AssetCard asset={mockAsset} onPreview={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('logo.png')).toBeInTheDocument();
    expect(screen.getByText('brand')).toBeInTheDocument();
    expect(screen.getByText('logo')).toBeInTheDocument();
  });

  it('renders preview and download buttons', () => {
    render(<AssetCard asset={mockAsset} onPreview={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Download')).toBeInTheDocument();
  });

  it('calls onPreview when card is clicked', () => {
    const onPreview = vi.fn();
    render(<AssetCard asset={mockAsset} onPreview={onPreview} onDelete={vi.fn()} />);
    screen.getByText('logo.png').click();
    expect(onPreview).toHaveBeenCalledWith(mockAsset);
  });
});
