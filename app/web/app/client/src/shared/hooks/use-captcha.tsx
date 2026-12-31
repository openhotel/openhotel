import { useCallback } from "react";

export const useCaptcha = () => {
  const init = useCallback(async (site: string, key: string) => {
    if (!window.Cap) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@cap.js/widget@0.1.63";

        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Cap"));

        document.head.appendChild(script);
      });
    }

    window.__cap = new window.Cap({
      apiEndpoint: `${site}/${key}/`,
    });
  }, []);

  const solve = useCallback(async () => {
    if (!window.__cap) {
      throw new Error("Cap not initialized");
    }

    const { token } = await window.__cap.solve();
    return token;
  }, []);

  return { init, solve };
};
