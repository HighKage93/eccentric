export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Asset {
  _id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  uploadDate: string;
  tags: string[];
  pathOrUrl: string;
  uploadedBy: string;
}

export interface AssetFilters {
  type?: string;
  fromDate?: string;
  toDate?: string;
  tag?: string;
  q?: string;
}
