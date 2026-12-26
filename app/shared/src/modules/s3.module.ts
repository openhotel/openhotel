import { Buffer } from "node:buffer";
import { Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";
import { Client, CopySourceOptions, CopyDestinationOptions } from "@s3";
import { walk } from "@std/fs";
import { S3FileInfo, S3Mutable, type S3Props } from "@shared/types/s3.types.ts";
import { computeSha256 } from "@shared/utils/encryption.utils.ts";

// Accepts "http://localhost:9000", "https://s3.example.com" or "s3.example.com" (https by default)
const parseEndPoint = (endPoint: string) => {
  const url = new URL(
    endPoint.includes("://") ? endPoint : `https://${endPoint}`,
  );
  const useSSL = url.protocol === "https:";

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : useSSL ? 443 : 80,
    useSSL,
    origin: url.origin,
  };
};

export const getS3Module = (): S3Mutable => {
  let $bucket: any = null;
  let $origin: any = null;
  let client: any = null;
  let agent: HttpAgent | HttpsAgent | null = null;

  const load = ({
    bucket,
    accessKey,
    secretKey,
    endPoint,
    region,
  }: S3Props) => {
    $bucket = bucket;

    const { host, port, useSSL, origin } = parseEndPoint(endPoint);
    $origin = origin;

    agent?.destroy();
    agent = useSSL
      ? new HttpsAgent({ keepAlive: true })
      : new HttpAgent({ keepAlive: true });

    client = new Client({
      endPoint: host,
      port,
      useSSL,
      pathStyle: true,
      transportAgent: agent,
      accessKey,
      secretKey,
      region: region || "us-east-1",
    });
    console.log(`S3 loaded [${bucket.split("-")[1]}]!`);
  };

  const checkBucket = async (bucket: string) => {
    const bucketExists = await client.bucketExists(bucket);
    if (!bucketExists) await client.makeBucket(bucket);
  };

  const getFiles = <Type>(
    prefix: string = "",
    recursive: boolean = false,
  ): Promise<Type[]> =>
    new Promise<Type[]>((resolve, reject) => {
      const stream = client.listObjects($bucket, prefix, recursive);
      const data: Type[] = [];
      stream.on("data", (obj: Type) => {
        data.push(obj);
      });
      stream.on("end", () => {
        resolve(data);
      });
      stream.on("error", (err: any) => {
        reject(err);
      });
    });

  const removeFiles = async (...name: string[]) => {
    const objectsList = (await getFiles<any>("", true)).filter((file) =>
      name.includes(file.name),
    );
    await removeObjects(objectsList);
  };

  const statObject = async (name: string): Promise<boolean> => {
    try {
      await client.statObject($bucket, name);
      return true;
    } catch {
      return false;
    }
  };

  const getObject = async (name: string): Promise<Uint8Array> => {
    const dataStream = await client.getObject($bucket, name);
    let chunks = new Uint8Array();

    return new Promise((resolve, reject) => {
      dataStream.on("data", (chunk: ArrayLike<number>) => {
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

  const getObjectStream = async (
    name: string,
  ): Promise<ReadableStream<Uint8Array>> => {
    const dataStream = await client.getObject($bucket, name);

    return new ReadableStream({
      start(controller) {
        dataStream.on("data", (chunk: Uint8Array) => controller.enqueue(chunk));
        dataStream.on("end", () => controller.close());
        dataStream.on("error", (error: Error) => controller.error(error));
      },
      cancel() {
        dataStream.destroy?.();
      },
    });
  };

  const removeObjects = async (objects: S3FileInfo[]) => {
    await client.removeObjects($bucket, objects);
  };

  const syncPath = async (
    path: string,
    deleteLocalFiles: boolean = false,
  ): Promise<void> => {
    await checkBucket($bucket);

    const files = walk(path, {
      includeDirs: false,
    });

    for await (const entry of files) {
      if (!entry.isFile) continue;

      await client.fPutObject($bucket, entry.name, entry.path);
      if (deleteLocalFiles) await Deno.remove(entry.path);
    }
  };

  const addObject = async (name: string, buffer: Buffer | Uint8Array<ArrayBuffer>) => {
    await checkBucket($bucket);
    await client.putObject($bucket, name, Buffer.from(buffer));
  };

  const getPresignedUrlGetObject = async (
    path: string,
    seconds: number,
    params: Record<string, string>,
  ): Promise<string> => {
    return await client.presignedGetObject($bucket, path, seconds, params);
  };

  const getPublicUrlGetObject = (path: string) => {
    return `${$origin}/${$bucket}/${path}`;
  };

  const getObjectChecksum = async (name: string) => {
    const stat = await client.statObject($bucket, name);

    const checksum = stat.metaData?.["checksum"] ?? null;
    if (checksum) return checksum;

    return await computeAndSetObjectChecksum(name);
  };

  const computeAndSetObjectChecksum = async (
    objectName: string,
  ): Promise<string | null> => {
    try {
      // Download the object into memory to hash it
      const chunks: Uint8Array[] = [];
      const stream = await client.getObject($bucket, objectName);
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const fileBytes = new Uint8Array(
        chunks.reduce((sum, c) => sum + c.length, 0),
      );
      let pos = 0;
      for (const chunk of chunks) {
        fileBytes.set(chunk, pos);
        pos += chunk.length;
      }

      const checksum = await computeSha256(fileBytes);

      const sourceOptions = new CopySourceOptions({
        Bucket: $bucket,
        Object: objectName,
      });

      const destOptions = new CopyDestinationOptions({
        Bucket: $bucket,
        Object: objectName,
        UserMetadata: { checksum },
        MetadataDirective: "REPLACE",
      });

      await client.copyObject(sourceOptions, destOptions);

      return checksum;
    } catch (err) {
      console.error("Failed to compute/set checksum:", err);
      return null;
    }
  };

  const close = () => {
    agent?.destroy();
    agent = null;
    client = null;
  };

  const getClient = () => client;

  return {
    load,
    close,

    syncPath,

    getFiles,
    removeFiles,

    statObject,

    getObject,
    getObjectStream,
    addObject,
    removeObjects,

    getPresignedUrlGetObject,
    getPublicUrlGetObject,
    getObjectChecksum,

    getClient,
  };
};