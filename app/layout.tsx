import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk, Instrument_Serif, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/providers/convex-provider";
import { Toaster } from "sonner";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument-serif",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TrialIQ — Clinical Trial Matching Engine",
  description:
    "AI-powered clinical trial eligibility matching. Match patients to suitable trials using intelligent criteria analysis.",
  keywords: ["clinical trials", "patient matching", "healthcare AI", "eligibility"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${nunitoSans.variable} font-sans antialiased grain`}
      >
        <ConvexClientProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "oklch(1 0 0)",
                border: "1px solid oklch(0.9 0.006 248)",
                color: "oklch(0.145 0.022 258)",
                boxShadow: "0 4px 24px oklch(0 0 0 / 0.08)",
              },
            }}
          />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
