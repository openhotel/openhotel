import React from "react";

export type TokenState = {
  token: string;
  setToken: (token: string) => void;
};

export const TokenContext = React.createContext<TokenState | null>(null);
