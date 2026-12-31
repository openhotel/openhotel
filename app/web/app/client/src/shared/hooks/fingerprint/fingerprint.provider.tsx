import React, { ReactNode, useEffect, useState } from "react";
import { FingerprintContext } from "./fingerprint.context";
import { getFingerprint, setOption } from "@thumbmarkjs/thumbmarkjs";

type ConfigProps = {
  children: ReactNode;
};

export const FingerprintProvider: React.FunctionComponent<ConfigProps> = ({
  children,
}) => {
  const [fingerprint, setFingerprint] = useState<string>(null);

  useEffect(() => {
    setOption("exclude", [
      //prevents browser version change
      "system.browser.version",
      "system.useragent",
      //prevents updates on webgl
      "webgl",
      //prevents screen changes
      "screen",
      //prevent audio changes
      "audio",
      //prevents plugin installs/uninstalls
      "plugins",
    ]);
    getFingerprint().then(setFingerprint).catch(console.error);
  }, [setFingerprint]);

  return (
    <FingerprintContext.Provider
      value={{ fingerprint }}
      children={fingerprint ? children : null}
    />
  );
};
