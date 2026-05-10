import mongoose, { Document } from 'mongoose';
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
export declare const Asset: mongoose.Model<IAsset, {}, {}, {}, mongoose.Document<unknown, {}, IAsset, {}, {}> & IAsset & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Asset.d.ts.map