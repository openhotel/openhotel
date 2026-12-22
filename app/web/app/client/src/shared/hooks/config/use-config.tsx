import { useContext } from "react";
import { ConfigContext, ConfigState } from "./config.context";

export const useConfig = (): ConfigState => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within an ConfigProvider");
  }
  return context;
};
