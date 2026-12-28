import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import { FadeIn } from "@/components/FadeIn";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return { title: `Portfolio — ${profile.name}` };
}

export default async function PortfolioPage() {
  const { portfolioImages } = await getContent();

  return (
    <div className="mx-auto max-w-6xl px-6 pt-36 pb-24 lg:px-10">
      <FadeIn className="mb-14 max-w-2xl">
        <p className="mb-3 text-xs tracking-[0.3em] text-neutral-400 uppercase">Portfolio</p>
        <h1 className="font-serif text-4xl text-neutral-900 sm:text-5xl">Selected Work</h1>
        <p className="mt-4 text-neutral-600">
          A collection of editorial, commercial, runway, and beauty work. Filter by category, or click
          any image to view it full-screen.
        </p>
      </FadeIn>

      <Gallery images={portfolioImages} />
    </div>
  );
}
