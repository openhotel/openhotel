import { SAFE_ALPHABET } from "shared/consts/alphabet.consts.ts";

export const getSetupCode = (groups = 3, groupLength = 3, separator = "-") => {
    const totalChars = groups * groupLength;
    const bytes = new Uint8Array(totalChars);
    crypto.getRandomValues(bytes);

    const chars = Array.from(bytes, (b) => SAFE_ALPHABET[b % SAFE_ALPHABET.length]);
    return Array.from({ length: groups }, (_, i) =>
      chars.slice(i * groupLength, (i + 1) * groupLength).join("")
    ).join(separator);
}