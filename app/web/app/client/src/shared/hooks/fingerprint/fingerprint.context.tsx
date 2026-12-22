import React from "react";

export type FingerprintState = {
  fingerprint: string;
};

export const FingerprintContext = React.createContext<FingerprintState | null>(
  null,
);
