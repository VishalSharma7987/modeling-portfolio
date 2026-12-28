"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, type CategoryId } from "@/lib/categories";
import type { PortfolioImage } from "@/lib/content";
import { ArrowRightIcon, CloseIcon } from "./icons";

const easing = [0.22, 1, 0.36, 1] as const;

export default function Gallery({ images }: { images: PortfolioImage[] }) {
  const [active, setActive] = useState<CategoryId | "all">("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(
    () => (active === "all" ? images : images.filter((img) => img.category === active)),
    [active, images]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? i : (i + 1) % filtered.length));
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, filtered.length]);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-3">
        <button
          onClick={() => setActive("all")}
          className={`rounded-full border px-5 py-2 text-xs tracking-widest uppercase transition-all duration-300 hover:scale-[1.04] ${
            active === "all"
              ? "border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActive(cat.id)}
            className={`rounded-full border px-5 py-2 text-xs tracking-widest uppercase transition-all duration-300 hover:scale-[1.04] ${
              active === cat.id
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.4, ease: easing }}
          className="columns-1 gap-4 sm:columns-2 lg:columns-3"
        >
          {filtered.map((img, i) => (
            <motion.button
              key={img.id}
              onClick={() => setLightboxIndex(i)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.06, ease: easing }}
              className="group mb-4 block w-full cursor-pointer overflow-hidden rounded-sm bg-neutral-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </motion.button>
          ))}
        </motion.div>
      </AnimatePresence>

      {filtered.length === 0 && (
        <p className="py-20 text-center text-neutral-500">No images in this category yet.</p>
      )}

      <AnimatePresence>
        {lightboxIndex !== null && filtered[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-10"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              aria-label="Close"
              className="absolute top-6 right-6 text-white/80 transition-colors hover:text-white"
              onClick={() => setLightboxIndex(null)}
            >
              <CloseIcon className="h-7 w-7" />
            </button>

            <button
              aria-label="Previous"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length));
              }}
              className="absolute left-4 text-white/70 transition-colors hover:text-white sm:left-8"
            >
              <ArrowRightIcon className="h-8 w-8 rotate-180" />
            </button>

            <AnimatePresence mode="wait">
              <motion.img
                key={filtered[lightboxIndex].src}
                src={filtered[lightboxIndex].src}
                alt={filtered[lightboxIndex].alt}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: easing }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85vh] max-w-full object-contain"
              />
            </AnimatePresence>

            <button
              aria-label="Next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((i) => (i === null ? i : (i + 1) % filtered.length));
              }}
              className="absolute right-4 text-white/70 transition-colors hover:text-white sm:right-8"
            >
              <ArrowRightIcon className="h-8 w-8" />
            </button>

            <p className="absolute bottom-6 text-xs tracking-widest text-white/60 uppercase">
              {lightboxIndex + 1} / {filtered.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
