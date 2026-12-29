"use client";

import { useEffect, useRef, useState } from "react";

const VIEW_W = 320;
const OUTPUT_SCALE = 2.5;

export default function ImageCropModal({
  file,
  aspect,
  title = "Adjust Photo",
  onCancel,
  onConfirm,
}: {
  file: File;
  aspect: number;
  title?: string;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [working, setWorking] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; startOffset: { x: number; y: number } } | null>(null);

  const viewH = Math.round(VIEW_W / aspect);

  useEffect(() => {
    // Object URLs are an external browser resource: this effect must create
    // and revoke one on every run (including React Strict Mode's extra
    // mount/cleanup/mount cycle), so the setState here is intentional.
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const effDims = () => {
    if (!natural) return { w: VIEW_W, h: viewH };
    return rotation % 180 !== 0 ? { w: natural.h, h: natural.w } : { w: natural.w, h: natural.h };
  };

  const baseScale = () => {
    const eff = effDims();
    return Math.max(VIEW_W / eff.w, viewH / eff.h);
  };

  const totalScale = baseScale() * zoom;

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, startOffset: offset };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({ x: dragRef.current.startOffset.x + dx, y: dragRef.current.startOffset.y + dy });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const rotate = (dir: 1 | -1) => {
    setRotation((r) => (r + dir * 90 + 360) % 360);
    setOffset({ x: 0, y: 0 });
  };

  const confirm = () => {
    if (!natural || !imgUrl) return;
    setWorking(true);

    const img = new window.Image();
    img.onload = () => {
      const outW = Math.round(VIEW_W * OUTPUT_SCALE);
      const outH = Math.round(viewH * OUTPUT_SCALE);
      const k = OUTPUT_SCALE;

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setWorking(false);
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.translate(offset.x * k, offset.y * k);
      ctx.rotate((rotation * Math.PI) / 180);
      const s = totalScale * k;
      ctx.scale(s, s);
      ctx.drawImage(img, -natural.w / 2, -natural.h / 2);
      ctx.restore();

      canvas.toBlob(
        (blob) => {
          setWorking(false);
          if (!blob) return;
          const base = file.name.replace(/\.[^.]+$/, "") || "photo";
          onConfirm(new File([blob], `${base}-cropped.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.92,
      );
    };
    img.src = imgUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-5">
        <h3 className="font-serif text-lg text-neutral-900">{title}</h3>
        <p className="mt-1 text-xs text-neutral-500">Drag the photo to reposition it. Zoom or rotate if needed.</p>

        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="relative mx-auto mt-4 touch-none overflow-hidden rounded-md bg-neutral-200"
          style={{ width: VIEW_W, height: viewH, cursor: "grab" }}
        >
          {imgUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imgUrl}
              alt=""
              draggable={false}
              onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              className="absolute top-1/2 left-1/2 max-w-none touch-none select-none"
              style={{
                width: natural ? natural.w : undefined,
                height: natural ? natural.h : undefined,
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${totalScale})`,
                transformOrigin: "center center",
              }}
            />
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-neutral-500">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1"
          />
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => rotate(-1)}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900"
          >
            Rotate ↺
          </button>
          <button
            type="button"
            onClick={() => rotate(1)}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900"
          >
            Rotate ↻
          </button>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-neutral-300 px-4 py-2 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={working || !natural}
            className="rounded-md bg-neutral-900 px-5 py-2 text-xs tracking-[0.2em] text-white uppercase hover:bg-neutral-700 disabled:opacity-60"
          >
            {working ? "Processing…" : "Use Photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
