import { getS3Module } from "@shared/modules/s3.module.ts";

export const assets = () => {
  const s3 = getS3Module();

  const isEnabled = () => Deno.env.get("S3_ASSETS_ENABLED") === "true";

  const load = async () => {
    if (!isEnabled()) return;

    //TODO
    loadModule();
  };

  const loadModule = () => {
    s3.load({
      accessKey: Deno.env.get("S3_ASSETS_ACCESS_KEY")!,
      secretKey: Deno.env.get("S3_ASSETS_SECRET_KEY")!,
      bucket: Deno.env.get("S3_ASSETS_BUCKET")!,
      endPoint: Deno.env.get("S3_ASSETS_END_POINT")!,
      region: Deno.env.get("S3_ASSETS_REGION")!,
    });
  };

  const checkPublicReadAccess = async (): Promise<boolean> => {
    const testObject = `.s3-access-test-${crypto.randomUUID()}`;

    try {
      s3.close();
      loadModule();

      await s3.addObject(
        testObject,
        new TextEncoder().encode("public-read-test"),
      );

      const response = await fetch(s3.getPublicUrlGetObject(testObject));

      if (!response.ok) return false;

      await s3.removeFiles(testObject);

      return true;
    } catch {
      return false;
    }
  };

  return {
    load,
    checkPublicReadAccess,

    isEnabled,
  };
};
