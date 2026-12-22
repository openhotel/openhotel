export const captcha = () => {
  const load = async () => {};

  const isEnabled = () => Deno.env.get("CAPTCHA_ENABLED") === "true";
  const getUrl = () => Deno.env.get("CAPTCHA_URL");
  const getSiteKey = () => Deno.env.get("CAPTCHA_SITE_KEY");

  const checkToken = async (token: string | null) => {
    if (!token) return false;

    const url = Deno.env.get("CAPTCHA_URL");
    const secret = Deno.env.get("CAPTCHA_SECRET_KEY");

    if (!url || !secret)
      throw new Error("Captcha error! Url or/and secret missing!");

    try {
      const res = await fetch(`${url}/siteverify`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          secret,
          response: token,
        }),
      });
      const { success } = await res.json();

      return success;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return {
    load,
    isEnabled,
    getUrl,
    getSiteKey,
    checkToken,
  };
};
