import "~/styles/globals.css";
import "~/styles/noir.css";

import { type Metadata } from "next";
import { Inter, Oswald } from "next/font/google";

import { Providers } from "~/components/providers";
import Footer from "~/components/Footer";
import PublicTheme from "~/components/PublicTheme";

export const metadata: Metadata = {
  title: "Ball der HTL Braunau 2027 – Prison Break",
  description: "Ball der HTL Braunau 2027 – Prison Break – Raus in die Freiheit. Karten, Zeitplan, Lageplan und alle Informationen zum Ball am 15. Jänner 2027.",
  icons: {
    icon: [
      { url: "/icons/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
};

// Inter is still used by the backend
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  weight: ["300", "400", "500", "600", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" className={`${inter.variable} ${oswald.variable}`}>
      <body>
        <Providers>
          <PublicTheme>
            {children}
            <Footer />
          </PublicTheme>
        </Providers>
      </body>
    </html>
  );
}
