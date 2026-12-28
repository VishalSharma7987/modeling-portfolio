"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Profile } from "@/lib/content";

const easing = [0.22, 1, 0.36, 1] as const;
const clip = "polygon(7% 0, 100% 0, 100% 100%, 0 100%)";

export default function Hero({ profile }: { profile: Profile }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 120]);

  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <section className="relative overflow-hidden bg-[var(--background)]">
      {/* vertical label along the left edge, desktop only */}
      <div
        className="pointer-events-none absolute top-1/2 left-5 z-20 hidden -translate-y-1/2 text-xs tracking-[0.4em] text-neutral-400 uppercase lg:block"
        style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
      >
        {profile.specialties.slice(0, 3).join(" — ")}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Text column */}
        <div className="order-2 col-span-12 flex flex-col justify-center gap-5 px-6 py-16 sm:px-10 lg:order-1 lg:col-span-5 lg:px-16 lg:py-0">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easing }}
            className="text-xs tracking-[0.3em] text-neutral-400 uppercase"
          >
            {profile.location}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: easing }}
            className="font-serif font-bold text-neutral-900"
            style={{ fontSize: "clamp(3.2rem, 7.5vw, 6rem)", lineHeight: 0.92 }}
          >
            <span className="block">{first}</span>
            {last && <span className="block">{last}</span>}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: easing }}
            className="text-lg tracking-wide text-neutral-500 sm:text-xl"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: easing }}
            className="mt-5 flex flex-wrap gap-4"
          >
            <Link
              href="/portfolio"
              className="group relative overflow-hidden bg-neutral-900 px-8 py-4 text-xs tracking-[0.2em] text-white uppercase"
            >
              <span className="relative z-10">View Portfolio</span>
              <span className="absolute inset-0 -translate-x-full bg-neutral-700 transition-transform duration-300 ease-out group-hover:translate-x-0" />
            </Link>
            <Link
              href="/contact"
              className="border border-neutral-300 px-8 py-4 text-xs tracking-[0.2em] text-neutral-900 uppercase transition-colors duration-300 hover:border-neutral-900"
            >
              Get In Touch
            </Link>
          </motion.div>
        </div>

        {/* Photo column: diagonal clip + offset accent panel */}
        <div className="relative order-1 col-span-12 h-[58vh] sm:h-[70vh] lg:order-2 lg:col-span-7 lg:h-screen">
          <div
            className="absolute -top-3 -right-3 -bottom-3 left-6 hidden bg-neutral-900 lg:block"
            style={{ clipPath: clip }}
          />
          <div className="relative h-full w-full overflow-hidden lg:[clip-path:polygon(7%_0,100%_0,100%_100%,0_100%)]">
            <motion.div style={{ y }} className="absolute inset-0">
              <motion.img
                src={profile.heroImage}
                alt={profile.name}
                initial={{ scale: 1.18, opacity: 0 }}
                animate={{ scale: 1.08, opacity: 1 }}
                transition={{ duration: 1.3, ease: easing }}
                className="h-full w-full object-cover object-[50%_12%]"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
