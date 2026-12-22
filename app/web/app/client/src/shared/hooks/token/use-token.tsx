import { useContext } from "react";
import { TokenContext, TokenState } from "./token.context";

export const useToken = (): TokenState => {
  const context = useContext(TokenContext);
  if (!context) {
    throw new Error("useToken must be used within an TokenProvider");
  }
  return context;
};
