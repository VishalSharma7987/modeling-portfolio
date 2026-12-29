"use client";

import { useEffect, useState } from "react";

export interface MediaItem {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
  inUse: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function MediaGrid({
  items,
  onSelect,
  onDelete,
  busyUrl,
}: {
  items: MediaItem[];
  onSelect?: (url: string) => void;
  onDelete: (url: string) => void;
  busyUrl: string | null;
}) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-neutral-500">No photos found.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.url} className="group relative overflow-hidden rounded-md border border-neutral-200">
          <button
            type="button"
            onClick={() => onSelect?.(item.url)}
            disabled={!onSelect}
            className="block aspect-[3/4] w-full overflow-hidden bg-neutral-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt={item.pathname} className="h-full w-full object-cover" />
          </button>

          {item.inUse && (
            <span className="absolute top-1.5 left-1.5 rounded bg-neutral-900/80 px-1.5 py-0.5 text-[10px] tracking-widest text-white uppercase">
              In use
            </span>
          )}

          <button
            type="button"
            onClick={() => onDelete(item.url)}
            disabled={busyUrl === item.url}
            title={item.inUse ? "Used on your site — remove it there first" : "Delete"}
            className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white hover:bg-red-600 disabled:opacity-60"
          >
            ×
          </button>

          <div className="bg-white px-2 py-1.5">
            <p className="truncate text-[11px] text-neutral-600">{item.pathname.split("/").pop()}</p>
            <p className="text-[10px] text-neutral-400">{formatSize(item.size)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function useMediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/media");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items as MediaItem[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    // Load the library once on mount; refresh() also re-sets this state
    // when called later (after a delete), which is the intended usage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  return { items, loading, refresh };
}

export function MediaLibrarySection() {
  const { items, loading, refresh } = useMediaLibrary();
  const [busyUrl, setBusyUrl] = useState<string | null>(null);

  const handleDelete = async (url: string) => {
    if (!confirm("Delete this photo from storage? This can't be undone.")) return;
    setBusyUrl(url);
    const res = await fetch(`/api/admin/media?url=${encodeURIComponent(url)}`, { method: "DELETE" });
    setBusyUrl(null);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Could not delete this photo.");
      return;
    }
    refresh();
  };

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl text-neutral-900">Media Library</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Every photo you&apos;ve ever uploaded. Delete old or unused ones to keep things tidy — photos marked
            &ldquo;In use&rdquo; are currently shown somewhere on your site.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="shrink-0 rounded-md border border-neutral-300 px-3 py-1.5 text-xs tracking-widest text-neutral-600 uppercase hover:border-neutral-900"
        >
          Refresh
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-neutral-500">Loading…</p>
        ) : (
          <MediaGrid items={items} onDelete={handleDelete} busyUrl={busyUrl} />
        )}
      </div>
    </section>
  );
}

export function MediaPickerModal({
  title = "Choose a Photo",
  onCancel,
  onSelect,
}: {
  title?: string;
  onCancel: () => void;
  onSelect: (url: string) => void;
}) {
  const { items, loading, refresh } = useMediaLibrary();
  const [busyUrl, setBusyUrl] = useState<string | null>(null);

  const handleDelete = async (url: string) => {
    if (!confirm("Delete this photo from storage? This can't be undone.")) return;
    setBusyUrl(url);
    const res = await fetch(`/api/admin/media?url=${encodeURIComponent(url)}`, { method: "DELETE" });
    setBusyUrl(null);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Could not delete this photo.");
      return;
    }
    refresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg text-neutral-900">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900"
          >
            Cancel
          </button>
        </div>
        <p className="mt-1 text-xs text-neutral-500">Click a photo to use it. You can also delete unused ones here.</p>

        <div className="mt-4">
          {loading ? (
            <p className="text-sm text-neutral-500">Loading…</p>
          ) : (
            <MediaGrid items={items} onSelect={onSelect} onDelete={handleDelete} busyUrl={busyUrl} />
          )}
        </div>
      </div>
    </div>
  );
}
