import { Response } from 'express';
import { AuthRequest } from '../types';
export declare function uploadAsset(req: AuthRequest, res: Response): Promise<void>;
export declare function getAssets(req: AuthRequest, res: Response): Promise<void>;
export declare function getAsset(req: AuthRequest, res: Response): Promise<void>;
export declare function downloadAsset(req: AuthRequest, res: Response): Promise<void>;
export declare function previewAsset(req: AuthRequest, res: Response): Promise<void>;
export declare function removeAsset(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=assets.controller.d.ts.map