import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { TOKEN_REGEX } from "shared/consts/token.consts.ts";
import * as bcrypt from "@da/bcrypt";
import { getRandomString } from "@shared/utils/random.utils.ts";
import { System } from "./main.ts";

export const tokens = () => {
  const createToken = (prefix: AuthTokenPrefix) => {
    const rawToken = getRandomString(64);
    const token = `${prefix}_${rawToken}`;
    const hashedToken = bcrypt.hashSync(rawToken, bcrypt.genSaltSync(8));

    return {
      token,
      hashedToken,
    };
  };

  const $checkToken = (hashedToken: string, token: string): boolean => {
    return bcrypt.compareSync(token, hashedToken);
  };

  const checkToken = (
    prefix?: string | null | undefined,
    token?: string | null | undefined,
    fingerprint?: string | null | undefined,
  ) => {
    if (!prefix || !token) return false;

    const tokenData = token.match(TOKEN_REGEX) as
      [null, AuthTokenPrefix, string] | null;
    if (!tokenData || prefix !== tokenData[1]) return false;

    switch (tokenData[1]) {
      case AuthTokenPrefix.SETUP:
        const { hashedToken, fingerprint: setupFingerprint } = System.setup;
        return (
          hashedToken &&
          fingerprint &&
          setupFingerprint &&
          fingerprint === setupFingerprint &&
          $checkToken(hashedToken, tokenData[2])
        );
      default:
        return false;
    }
  };

  return {
    createToken,
    checkToken,
  };
};
