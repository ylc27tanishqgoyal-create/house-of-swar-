import type { Metadata } from "next";
import "./globals.css";
import { BackgroundAudioProvider } from "@/components/audio/BackgroundAudio";

export const metadata: Metadata = {
  title: "House of Swar - Collectible Archives of India's Musical Heritage",
  description:
    "House of Swar is a cultural institution dedicated to preserving and reimagining India's musical heritage through limited-edition collectible archives.",
  keywords: [
    "Indian classical music",
    "heritage",
    "archives",
    "collectibles",
    "cultural institution",
    "Swar",
  ],
  openGraph: {
    title: "House of Swar",
    description: "A cultural house dedicated to India's musical heritage.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="min-h-full" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Heritage typefaces — loaded directly to avoid Tailwind v4 PostCSS @import conflict */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Tangerine:wght@400;700&family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IM+Fell+English:ital@0;1&family=Source+Sans+3:ital,wght@0,300;0,400;1,300;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full overflow-x-hidden bg-[#0A131D] text-[#f5e6c8]">
        <BackgroundAudioProvider>{children}</BackgroundAudioProvider>
      </body>
    </html>
  );
}
