export declare function registerUser(name: string, email: string, password: string): Promise<{
    token: string;
    user: {
        id: any;
        name: string;
        email: string;
    };
}>;
export declare function loginUser(email: string, password: string): Promise<{
    token: string;
    user: {
        id: any;
        name: string;
        email: string;
    };
}>;
//# sourceMappingURL=auth.service.d.ts.map