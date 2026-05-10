import { Request } from 'express';
export interface AuthPayload {
    userId: string;
    email: string;
}
export interface AuthRequest extends Request {
    user?: AuthPayload;
}
export interface AssetFilters {
    type?: string;
    fromDate?: string;
    toDate?: string;
    tag?: string;
    q?: string;
}
//# sourceMappingURL=index.d.ts.map