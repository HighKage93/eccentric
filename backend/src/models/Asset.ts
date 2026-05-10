import mongoose, { Document, Schema } from 'mongoose';

export interface IAsset extends Document {
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  uploadDate: Date;
  tags: string[];
  pathOrUrl: string;
  uploadedBy: mongoose.Types.ObjectId;
}

const AssetSchema = new Schema<IAsset>({
  originalName: { type: String, required: true },
  storedName: { type: String, required: true },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  uploadDate: { type: Date, default: Date.now },
  tags: { type: [String], default: [] },
  pathOrUrl: { type: String, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
});

AssetSchema.index({ mimeType: 1, uploadDate: -1 });
AssetSchema.index({ tags: 1 });
AssetSchema.index({ originalName: 'text' });

export const Asset = mongoose.model<IAsset>('Asset', AssetSchema);
