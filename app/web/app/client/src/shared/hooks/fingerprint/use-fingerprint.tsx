import { useContext } from "react";
import { FingerprintContext, FingerprintState } from "./fingerprint.context";

export const useFingerprint = (): FingerprintState => {
  const context = useContext(FingerprintContext);
  if (!context) {
    throw new Error(
      "useFingerprint must be used within an FingerprintProvider",
    );
  }
  return context;
};
