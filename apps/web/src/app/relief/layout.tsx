import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Relief | GHOSTSignal",
  description: "A marble relief study for the XQ Architect.",
  robots: { index: false, follow: false },
};

export default function ReliefLayout({ children }: { children: React.ReactNode }) {
  return children;
}
