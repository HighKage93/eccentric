import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { UploadPanel } from '../src/components/UploadPanel';

vi.mock('../src/api/assets', () => ({
  uploadAsset: vi.fn(),
}));

describe('UploadPanel', () => {
  it('renders upload dropzone', () => {
    render(<UploadPanel onUploaded={vi.fn()} />);
    expect(screen.getByText(/drag & drop/i)).toBeInTheDocument();
  });

  it('shows file info when file is selected', () => {
    render(<UploadPanel onUploaded={vi.fn()} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['content'], 'photo.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText('photo.png')).toBeInTheDocument();
  });

  it('shows upload button when file is selected', () => {
    render(<UploadPanel onUploaded={vi.fn()} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['x'], 'test.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByRole('button', { name: /upload/i })).toBeInTheDocument();
  });
});
