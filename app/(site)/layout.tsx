import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Marquee from "@/components/Marquee";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return {
    title: `${profile.name} — ${profile.tagline}`,
    description: profile.bioShort,
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getContent();

  return (
    <div className="flex min-h-screen flex-col">
      <Nav name={profile.name} />
      <main className="flex-1">{children}</main>
      <Marquee />
      <Footer name={profile.name} location={profile.location} email={profile.email} instagramUrl={profile.instagramUrl} />
    </div>
  );
}
