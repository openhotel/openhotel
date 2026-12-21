import nodemailer from "nodemailer";
import type { Transporter } from "@types/nodemailer";

export const email = () => {
  let transporter: Transporter | null = null;

  const loadTransporter = async () => {
    if (Deno.env.get("EMAIL_ENABLED") !== "true") return;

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

  const send = ({ to, mail }: { to: string; mail: { subject: string, text: string, html: string } }) => {
    if (!transporter) return;

    transporter.sendMail({
      from: Deno.env.get("EMAIL_FROM"),
      to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
  };

  return {
    loadTransporter,
  };
};
