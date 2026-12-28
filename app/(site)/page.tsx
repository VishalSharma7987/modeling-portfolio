import Link from "next/link";
import { getContent, getFeaturedImages } from "@/lib/content";
import { ArrowRightIcon } from "@/components/icons";
import { FadeIn, Stagger, StaggerItem } from "@/components/FadeIn";
import Hero from "@/components/Hero";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getContent();
  const { profile } = content;
  const featuredImages = getFeaturedImages(content);

  return (
    <>
      <Hero profile={profile} />

      {/* Intro + quick stats */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center lg:px-10">
        <FadeIn>
          <p className="font-serif text-2xl leading-relaxed text-neutral-800 sm:text-3xl">
            {profile.bioShort}
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 divide-x divide-neutral-200 border-y border-neutral-200 py-6">
            <div>
              <p className="text-xs tracking-widest text-neutral-400 uppercase">Height</p>
              <p className="mt-2 font-serif text-lg text-neutral-900">{profile.stats[0]?.value}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest text-neutral-400 uppercase">Based In</p>
              <p className="mt-2 font-serif text-lg text-neutral-900">{profile.location}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest text-neutral-400 uppercase">Status</p>
              <p className="mt-2 font-serif text-lg text-neutral-900">{profile.status}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Featured work */}
      <section className="mx-auto max-w-6xl px-6 pb-24 lg:px-10">
        <FadeIn className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-3xl text-neutral-900 sm:text-4xl">Selected Work</h2>
          <Link
            href="/portfolio"
            className="group hidden items-center gap-2 text-xs tracking-widest text-neutral-600 uppercase hover:text-neutral-900 sm:flex"
          >
            View full portfolio{" "}
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </FadeIn>

        <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {featuredImages.slice(0, 6).map((img) => (
            <StaggerItem key={img.id}>
              <Link href="/portfolio" className="group block aspect-[3/4] overflow-hidden bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <Link
          href="/portfolio"
          className="mt-10 flex items-center justify-center gap-2 text-xs tracking-widest text-neutral-600 uppercase hover:text-neutral-900 sm:hidden"
        >
          View full portfolio <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </section>

      {/* CTA band */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-20 text-center">
        <FadeIn>
          <h2 className="font-serif text-3xl text-neutral-900 sm:text-4xl">Available for bookings</h2>
          <p className="mx-auto mt-4 max-w-md text-neutral-600">
            {profile.agency} — reach out directly for availability and test shoots.
          </p>
          <Link
            href="/contact"
            className="group relative mt-8 inline-block overflow-hidden bg-neutral-900 px-10 py-4 text-xs tracking-[0.2em] text-white uppercase"
          >
            <span className="relative z-10">Contact Me</span>
            <span className="absolute inset-0 -translate-x-full bg-neutral-700 transition-transform duration-300 ease-out group-hover:translate-x-0" />
          </Link>
        </FadeIn>
      </section>
    </>
  );
}
