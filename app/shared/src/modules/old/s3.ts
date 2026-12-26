import { Client } from "@s3";
import { walk } from "@std/fs";
import { Buffer } from "node:buffer";
import { __old_S3Mutable, __old_S3ObjectInfo, __old_S3Props } from "@shared/types/s3.types.ts";

export const getS3 = ({
  endpoint,
  bucket,
  secretKey,
  accessKey,
  region,
  port,
  useSSL = true,
}: __old_S3Props): __old_S3Mutable => {
  const client = new Client({
    endPoint: endpoint,
    port,
    useSSL,
    accessKey,
    secretKey,
    region,
  });

  const checkBucket = async (bucket: string) => {
    const bucketExists = await client.bucketExists(bucket);
    if (!bucketExists) client.makeBucket(bucket);
  };

  const getFiles = (): Promise<__old_S3ObjectInfo[]> =>
    new Promise<__old_S3ObjectInfo[]>((resolve, reject) => {
      const stream = client.listObjects(bucket);
      const data: __old_S3ObjectInfo[] = [];
      stream.on("data", (obj: __old_S3ObjectInfo) => {
        data.push(obj);
      });
      stream.on("end", () => {
        resolve(data);
      });
      stream.on("error", (err) => {
        reject(err);
      });
    });

  const removeFiles = async (...name: string[]) => {
    const objectsList = (await getFiles()).filter((file) =>
      name.includes(file.name),
    );
    await removeObjects(objectsList);
  };

  const getObject = async (name: string): Promise<Uint8Array> => {
    const dataStream = await client.getObject(bucket, name);
    let chunks = new Uint8Array();

    return new Promise((resolve, reject) => {
      dataStream.on("data", (chunk) => {
        const currentChunks = chunks;
        chunks = new Uint8Array(currentChunks.length + chunk.length);
        chunks.set(currentChunks, 0);
        chunks.set(chunk, currentChunks.length);
      });

      dataStream.on("end", () => {
        resolve(chunks);
      });

      dataStream.on("error", reject);
    });
  };

  const getPresignedUrl = (name: string, ttl: number): Promise<string> =>
    client.presignedGetObject(bucket, name, ttl);

  const removeObjects = async (objects: __old_S3ObjectInfo[]) => {
    await client.removeObjects(bucket, objects);
  };

  const syncPath = async (
    path: string,
    deleteLocalFiles: boolean = false,
  ): Promise<void> => {
    await checkBucket(bucket);

    const files = walk(path, {
      includeDirs: false,
    });

    for await (const entry of files) {
      if (!entry.isFile) continue;

      await client.fPutObject(bucket, entry.name, entry.path);
      if (deleteLocalFiles) await Deno.remove(entry.path);
    }
  };

  const addObject = async (name: string, buffer: Uint8Array) => {
    await checkBucket(bucket);
    await client.putObject(bucket, name, Buffer.from(buffer));
  };

  return {
    syncPath,

    getFiles,
    removeFiles,

    getObject,
    getPresignedUrl,
    addObject,
    removeObjects,
  };
};
