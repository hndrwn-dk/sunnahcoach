import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sunnah Coach",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
