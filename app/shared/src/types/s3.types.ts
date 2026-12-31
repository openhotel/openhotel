export type __old_S3Props = {
  endpoint: string;
  bucket: string;
  secretKey: string;
  accessKey: string;
  region: string;
  port?: number;
  useSSL?: boolean;
};

export type __old_S3Mutable = {
  syncPath: (path: string, deleteLocalFiles?: boolean) => Promise<void>;

  getFiles: () => Promise<__old_S3ObjectInfo[]>;
  removeFiles: (...files: string[]) => Promise<void>;

  getObject: (name: string) => Promise<Uint8Array>;
  getPresignedUrl: (name: string, ttl: number) => Promise<string>;
  addObject: (name: string, buffer: Uint8Array) => Promise<void>;
  removeObjects: (objects: __old_S3ObjectInfo[]) => Promise<void>;
};

export type __old_S3ObjectInfo = {
  name: string;
  lastModified: Date;
  etag: string;
  size: number;
};

export type S3Props = {
  bucket: string;
  accessKey: string;
  secretKey: string;
  endPoint: string;
  region: string;
};

export type S3Mutable = {
  load: (props: S3Props) => void;

  syncPath: (path: string, deleteLocalFiles?: boolean) => Promise<void>;

  getFiles: <Type extends S3FileInfo | S3FolderInfo>(
    prefix?: string,
    recursive?: boolean,
  ) => Promise<Type[]>;
  removeFiles: (...files: string[]) => Promise<void>;

  statObject: (name: string) => Promise<boolean>;

  getObject: (name: string) => Promise<Uint8Array>;
  getObjectStream: (name: string) => Promise<ReadableStream<Uint8Array>>;
  addObject: (
    name: string,
    buffer: Buffer | Uint8Array<ArrayBuffer>,
  ) => Promise<void>;
  removeObjects: (objects: S3FileInfo[]) => Promise<void>;

  getPresignedUrlGetObject: (
    path: string,
    seconds: number,
    params: Record<string, string>,
  ) => Promise<string>;
  getPublicUrlGetObject: (path: string) => string;

  getObjectChecksum: (name: string) => Promise<string | null>;

  getClient: () => any;

  close: () => void;
};

export type S3FolderInfo = {
  prefix: string;
  size: number;
};

export type S3FileInfo = {
  name: string;
  lastModified: Date;
  etag: string;
  size: number;
};
