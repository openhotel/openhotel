import React from "react";
import { Config } from "@shared/types/config.types.ts";

export type ConfigState = {
  config: Config | null;
  fetchConfig: () => Promise<Config>;
};

export const ConfigContext = React.createContext<ConfigState | null>(null);
