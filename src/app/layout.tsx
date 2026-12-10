import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Your Name — a little corner of the internet", template: "%s · Your Name" },
  description: "Student, builder, and occasional overthinker. A few things I've made, and a room full of things I love.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
