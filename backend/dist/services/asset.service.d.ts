import { AssetFilters } from '../types';
import mongoose from 'mongoose';
export declare function createAsset(file: Express.Multer.File, tags: string[], userId: string): Promise<mongoose.Document<unknown, {}, import("../models/Asset").IAsset, {}, {}> & import("../models/Asset").IAsset & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function listAssets(filters: AssetFilters, userId: string): Promise<(mongoose.FlattenMaps<import("../models/Asset").IAsset> & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function getAssetById(id: string, userId: string): Promise<(mongoose.Document<unknown, {}, import("../models/Asset").IAsset, {}, {}> & import("../models/Asset").IAsset & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function deleteAsset(id: string, userId: string): Promise<(mongoose.Document<unknown, {}, import("../models/Asset").IAsset, {}, {}> & import("../models/Asset").IAsset & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}) | null>;
//# sourceMappingURL=asset.service.d.ts.map