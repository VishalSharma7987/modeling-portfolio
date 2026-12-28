const DEFAULT_ITEMS = ["Editorial", "Commercial", "Runway", "Beauty", "Available for Bookings"];

export default function Marquee({ items = DEFAULT_ITEMS }: { items?: string[] }) {
  const content = (
    <span className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 text-sm tracking-[0.3em] text-white uppercase sm:text-base">{item}</span>
          <span className="text-white/30">✦</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className="overflow-hidden border-y border-neutral-800 bg-neutral-900 py-4">
      <div className="flex w-max animate-marquee">
        {content}
        {content}
      </div>
    </div>
  );
}
