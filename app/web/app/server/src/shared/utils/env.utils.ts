export const setEnvVariable = async <T extends string>(
  key: string,
  value: T,
  envPath = "./.env",
): Promise<void> => {
  const content = await Deno.readTextFile(envPath).catch((error) => {
    if (error instanceof Deno.errors.NotFound) return "";
    throw error;
  });

  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`^${escapedKey}=.*$`, "m");

  // Escape characters inside double quotes
  const escapedValue = value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\$/g, "\\$")
    .replace(/`/g, "\\`");

  const line = `${key}="${escapedValue}"`;

  const updated = regex.test(content)
    ? content.replace(regex, line)
    : `${content}${content && !content.endsWith("\n") ? "\n" : ""}${line}\n`;

  await Deno.writeTextFile(envPath, updated);
  Deno.env.set(key, value);
};