import nodemailer from "nodemailer";
import type { Transporter } from "@types/nodemailer";
import { RawEmailProps } from "shared/types/email.types.ts";

export const email = () => {
  let transporter: Transporter | null = null;

  const load = async () => {
    await loadTransporter();
  };

  const isEnabled = () => Deno.env.get("EMAIL_ENABLED") === "true";

  const loadTransporter = async () => {
    if (!isEnabled()) return;

    transporter = nodemailer.createTransport({
      host: Deno.env.get("EMAIL_SERVER"),
      port: parseInt(Deno.env.get("EMAIL_PORT") + ""),
      secure: true, // use TLS
      auth: {
        user: Deno.env.get("EMAIL_USER"),
        pass: Deno.env.get("EMAIL_PASSWORD"),
      },
      tls: {
        // do not fail on invalid certs
        rejectUnauthorized: false,
      },
    }) as unknown as Transporter;
    try {
      await transporter.verify();
      console.log("SMTP server is ready!");
    } catch (err) {
      console.error("SMTP verification failed:", err);
    }
  };

  const sendRaw = async ({ to, mail }: RawEmailProps) => {
    if (!isEnabled())
      return console.warn("Cannot send email because is disabled!");
    if (!transporter)
      return console.warn(`Cannot send email because there's no transporter!`);

    await transporter.sendMail({
      from: Deno.env.get("EMAIL_FROM"),
      to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
  };

  return {
    load,
    loadTransporter,
    sendRaw,
  };
};
