import { getSetupCode } from "shared/utils/setup.utils.ts";
import * as bcrypt from "@da/bcrypt";
import { getRandomString } from "@shared/utils/random.utils.ts";

export const setup = () => {
  let $code: string | null = getSetupCode();
  let hashedToken: string;

  let setupMode: boolean = true;

  const load = async () => {
    //TODO check if {setupMode} is true/false
    if (setupMode) {
      console.log(`Setup Code ### ${$code} ### Do not share it!`);
    }
  };

  const generateToken = (code: string) => {
    if (code !== $code) throw new Error();
    const token = getRandomString(16);
    hashedToken = bcrypt.hashSync(token, bcrypt.genSaltSync(8));
    $code = null;
    return token;
  };

  const checkToken = (token: string) => {
    return bcrypt.compareSync(token, hashedToken);
  };

  return {
    load,
    get setupMode() {
      return setupMode;
    },
    generateToken,
    checkToken,
  };
};
