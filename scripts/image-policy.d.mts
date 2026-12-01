/** scripts/image-policy.mjs の型定義（TypeScript から import するため） */
export declare const PHOTO_DIR_URL: string;
export declare const THIRD_PARTY_OK: string[];
export declare function publicationIssues(entry: unknown): string[];
export declare function isPublishable(entry: unknown): boolean;
export declare function variantFile(id: string, width: number): string;
