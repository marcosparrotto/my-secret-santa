import type { Metadata } from "next";

const title = "Revelar amigo secreto";
const description = "Abra seu presente para descobrir quem você tirou!";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "My Secret Santa", locale: "pt_BR" },
};

export default function RevealLayout({ children }: { children: React.ReactNode }) {
  return children;
}
