import React, { ReactNode, useState } from "react";
import { TokenContext } from "./token.context";

type ConfigProps = {
  children: ReactNode;
};

export const TokenProvider: React.FunctionComponent<ConfigProps> = ({
  children,
}) => {
  const [token, setToken] = useState<string>(null);

  return (
    <TokenContext.Provider value={{ token, setToken }} children={children} />
  );
};
