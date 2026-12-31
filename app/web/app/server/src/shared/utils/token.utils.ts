import { getRandomString } from "@shared/utils/random.utils.ts";
import * as bcrypt from "@da/bcrypt";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";

export const getToken = (
  prefix: AuthTokenPrefix,
): { token: string; hashedToken: string } => {
  const rawToken = getRandomString(64);
  const token = `${prefix}_${rawToken}`;
  const hashedToken = bcrypt.hashSync(token, bcrypt.genSaltSync(8));

  return {
    token,
    hashedToken,
  };
};

export const checkToken = (hashedToken: string, token: string): boolean => {
  return bcrypt.compareSync(token, hashedToken);
};
