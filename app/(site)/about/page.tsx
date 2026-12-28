import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { FadeIn, Stagger, StaggerItem } from "@/components/FadeIn";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return { title: `About — ${profile.name}` };
}

export default async function AboutPage() {
  const { profile } = await getContent();

  return (
    <div className="mx-auto max-w-6xl px-6 pt-36 pb-24 lg:px-10">
      <div className="grid gap-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.aboutImage} alt={profile.name} className="h-full w-full object-cover" />
          </div>
        </FadeIn>

        <div>
          <FadeIn delay={0.05}>
            <p className="mb-3 text-xs tracking-[0.3em] text-neutral-400 uppercase">About</p>
            <h1 className="font-serif text-4xl text-neutral-900 sm:text-5xl">{profile.name}</h1>
            <p className="mt-2 text-lg text-neutral-600">{profile.tagline}</p>

            <div className="mt-8 space-y-5 text-neutral-700">
              {profile.bioLong.map((para, i) => (
                <p key={i} className="leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            <p className="mt-6 text-sm tracking-wide text-neutral-500">{profile.agency}</p>
          </FadeIn>

          {/* Specialties */}
          <FadeIn delay={0.1} className="mt-10">
            <p className="mb-3 text-xs tracking-widest text-neutral-400 uppercase">Specialties</p>
            <Stagger className="flex flex-wrap gap-2">
              {profile.specialties.map((s) => (
                <StaggerItem key={s}>
                  <span className="inline-block rounded-full border border-neutral-300 px-4 py-1.5 text-xs tracking-wide text-neutral-700 uppercase transition-colors hover:border-neutral-900 hover:text-neutral-900">
                    {s}
                  </span>
                </StaggerItem>
              ))}
            </Stagger>
          </FadeIn>

          {/* Stats */}
          <FadeIn delay={0.15} className="mt-10">
            <p className="mb-3 text-xs tracking-widest text-neutral-400 uppercase">Statistics</p>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-t border-neutral-200 pt-6 sm:grid-cols-4">
              {profile.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-neutral-400 uppercase">{stat.label}</dt>
                  <dd className="mt-1 font-serif text-lg text-neutral-900">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
