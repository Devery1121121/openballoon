import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenBalloon — high-altitude balloon mission planner",
  description:
    "Design, simulate and plan weather balloon missions: lift, burst altitude, flight prediction and safety checklists.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
