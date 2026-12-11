import type { Metadata } from "next";
import "./globals.css";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: `${APP_NAME} | Intelligence Platform`, template: `%s | ${APP_NAME}` },
  description: "Plataforma de consultas em fontes autorizadas e dados abertos."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
