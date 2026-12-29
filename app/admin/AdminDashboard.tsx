"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteContent, Profile, PortfolioImage } from "@/lib/content";
import { categories, type CategoryId } from "@/lib/categories";
import ImageCropModal from "./ImageCropModal";
import { MediaLibrarySection, MediaPickerModal } from "./MediaLibrary";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-6 sm:p-8">
      <h2 className="font-serif text-xl text-neutral-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  textarea,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs tracking-widest text-neutral-500 uppercase">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          rows={rows}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
      )}
    </label>
  );
}

function SaveButton({ onClick, saving, saved }: { onClick: () => void; saving: boolean; saved: boolean }) {
  return (
    <div className="mt-6 flex items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        disabled={saving}
        className="rounded-md bg-neutral-900 px-6 py-2.5 text-xs tracking-[0.2em] text-white uppercase transition-colors hover:bg-neutral-700 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save"}
      </button>
      {saved && <span className="text-sm text-green-700">Saved ✓</span>}
    </div>
  );
}

async function patchProfile(fields: Partial<Profile>) {
  const res = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
  if (!res.ok) throw new Error("Failed to save");
  return res.json() as Promise<SiteContent>;
}

export default function AdminDashboard({ initial }: { initial: SiteContent }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [images, setImages] = useState<PortfolioImage[]>(initial.portfolioImages);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-neutral-50 pb-24">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 sm:px-10">
        <div>
          <p className="font-serif text-lg text-neutral-900">Dashboard</p>
          <p className="text-xs text-neutral-500">{profile.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <a href="/" target="_blank" rel="noreferrer" className="text-xs tracking-widest text-neutral-600 uppercase hover:text-neutral-900">
            View Site →
          </a>
          <button
            onClick={handleLogout}
            className="rounded-md border border-neutral-300 px-4 py-2 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900 hover:text-neutral-900"
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-8 px-6 py-10 sm:px-10">
        <ProfileSection profile={profile} setProfile={setProfile} />
        <BioSection profile={profile} setProfile={setProfile} />
        <StatsSection profile={profile} setProfile={setProfile} />
        <SpecialtiesSection profile={profile} setProfile={setProfile} />
        <PhotosSection profile={profile} setProfile={setProfile} />
        <PortfolioSection images={images} setImages={setImages} />
        <MediaLibrarySection />
      </div>
    </div>
  );
}

function ProfileSection({ profile, setProfile }: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const content = await patchProfile(draft);
    setProfile(content.profile);
    setDraft(content.profile);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Section title="Profile & Contact" description="Shown in the nav, hero, and contact page.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
        <Field label="Tagline" value={draft.tagline} onChange={(v) => setDraft({ ...draft, tagline: v })} />
        <Field label="Location" value={draft.location} onChange={(v) => setDraft({ ...draft, location: v })} />
        <Field label="Status" value={draft.status} onChange={(v) => setDraft({ ...draft, status: v })} />
        <Field label="Email" value={draft.email} onChange={(v) => setDraft({ ...draft, email: v })} />
        <Field label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} />
        <Field
          label="Instagram handle"
          value={draft.instagramHandle}
          onChange={(v) => setDraft({ ...draft, instagramHandle: v })}
        />
        <Field
          label="Instagram URL"
          value={draft.instagramUrl}
          onChange={(v) => setDraft({ ...draft, instagramUrl: v })}
        />
        <div className="sm:col-span-2">
          <Field label="Agency / Representation" value={draft.agency} onChange={(v) => setDraft({ ...draft, agency: v })} />
        </div>
      </div>
      <SaveButton onClick={save} saving={saving} saved={saved} />
    </Section>
  );
}

function BioSection({ profile, setProfile }: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [bioShort, setBioShort] = useState(profile.bioShort);
  const [bioLong, setBioLong] = useState(profile.bioLong);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const content = await patchProfile({ bioShort, bioLong });
    setProfile(content.profile);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Section title="Bio" description="Short bio shows on the homepage. Long bio is the About page, one paragraph per box.">
      <Field label="Short intro (homepage)" textarea rows={2} value={bioShort} onChange={setBioShort} />

      <div className="mt-5 space-y-3">
        <span className="block text-xs tracking-widest text-neutral-500 uppercase">About page paragraphs</span>
        {bioLong.map((para, i) => (
          <div key={i} className="flex gap-2">
            <textarea
              value={para}
              rows={3}
              onChange={(e) => {
                const next = [...bioLong];
                next[i] = e.target.value;
                setBioLong(next);
              }}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setBioLong(bioLong.filter((_, idx) => idx !== i))}
              className="shrink-0 self-start rounded-md border border-neutral-300 px-3 py-2 text-xs text-neutral-500 hover:border-red-400 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setBioLong([...bioLong, ""])}
          className="text-xs tracking-widest text-neutral-600 uppercase hover:text-neutral-900"
        >
          + Add paragraph
        </button>
      </div>

      <SaveButton onClick={save} saving={saving} saved={saved} />
    </Section>
  );
}

function StatsSection({ profile, setProfile }: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [stats, setStats] = useState(profile.stats);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const content = await patchProfile({ stats });
    setProfile(content.profile);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Section title="Statistics" description="Shown on the About page (height, measurements, etc).">
      <div className="space-y-2">
        {stats.map((stat, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={stat.label}
              placeholder="Label"
              onChange={(e) => {
                const next = [...stats];
                next[i] = { ...next[i], label: e.target.value };
                setStats(next);
              }}
              className="w-1/3 rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
            />
            <input
              value={stat.value}
              placeholder="Value"
              onChange={(e) => {
                const next = [...stats];
                next[i] = { ...next[i], value: e.target.value };
                setStats(next);
              }}
              className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setStats(stats.filter((_, idx) => idx !== i))}
              className="shrink-0 rounded-md border border-neutral-300 px-3 text-xs text-neutral-500 hover:border-red-400 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setStats([...stats, { label: "", value: "" }])}
          className="text-xs tracking-widest text-neutral-600 uppercase hover:text-neutral-900"
        >
          + Add stat
        </button>
      </div>
      <SaveButton onClick={save} saving={saving} saved={saved} />
    </Section>
  );
}

function SpecialtiesSection({ profile, setProfile }: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [specialties, setSpecialties] = useState(profile.specialties);
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const addTag = () => {
    const v = input.trim();
    if (v && !specialties.includes(v)) setSpecialties([...specialties, v]);
    setInput("");
  };

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const content = await patchProfile({ specialties });
    setProfile(content.profile);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Section title="Specialties" description="Tags shown on the About page and the hero's vertical label.">
      <div className="flex flex-wrap gap-2">
        {specialties.map((s) => (
          <span
            key={s}
            className="flex items-center gap-2 rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-700 uppercase"
          >
            {s}
            <button
              type="button"
              onClick={() => setSpecialties(specialties.filter((t) => t !== s))}
              className="text-neutral-400 hover:text-red-600"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder="Add a specialty and press Enter"
          className="w-full max-w-xs rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
        <button
          type="button"
          onClick={addTag}
          className="rounded-md border border-neutral-300 px-4 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900"
        >
          Add
        </button>
      </div>
      <SaveButton onClick={save} saving={saving} saved={saved} />
    </Section>
  );
}

function PhotosSection({ profile, setProfile }: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [uploading, setUploading] = useState<"hero" | "about" | null>(null);
  const [cropTarget, setCropTarget] = useState<{ file: File; which: "hero" | "about" } | null>(null);
  const [pickerFor, setPickerFor] = useState<"hero" | "about" | null>(null);
  const heroInput = useRef<HTMLInputElement>(null);
  const aboutInput = useRef<HTMLInputElement>(null);

  const upload = async (file: File, which: "hero" | "about") => {
    setUploading(which);
    const form = new FormData();
    form.append("file", file);
    form.append("which", which);
    const res = await fetch("/api/admin/profile-photo", { method: "POST", body: form });
    setUploading(null);
    if (!res.ok) {
      alert("Upload failed. Please try a JPG, PNG, or WEBP under 10MB.");
      return;
    }
    const { src } = await res.json();
    setProfile(which === "hero" ? { ...profile, heroImage: src } : { ...profile, aboutImage: src });
  };

  const selectFile = (file: File, which: "hero" | "about") => setCropTarget({ file, which });

  const applyFromLibrary = async (which: "hero" | "about", url: string) => {
    setPickerFor(null);
    const content = await patchProfile(which === "hero" ? { heroImage: url } : { aboutImage: url });
    setProfile(content.profile);
  };

  return (
    <Section title="Site Photos" description="The homepage hero photo and the About page portrait.">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs tracking-widest text-neutral-500 uppercase">Hero Photo</p>
          <div className="aspect-[4/5] w-full overflow-hidden rounded-md bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.heroImage} alt="Hero" className="h-full w-full object-cover" />
          </div>
          <input
            ref={heroInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) selectFile(f, "hero");
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => heroInput.current?.click()}
            disabled={uploading === "hero"}
            className="mt-3 w-full rounded-md border border-neutral-300 py-2 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900 disabled:opacity-60"
          >
            {uploading === "hero" ? "Uploading…" : "Replace Hero Photo"}
          </button>
          <button
            type="button"
            onClick={() => setPickerFor("hero")}
            className="mt-2 w-full rounded-md border border-neutral-200 py-2 text-xs tracking-widest text-neutral-500 uppercase hover:border-neutral-900 hover:text-neutral-900"
          >
            Choose from Library
          </button>
        </div>

        <div>
          <p className="mb-2 text-xs tracking-widest text-neutral-500 uppercase">About Photo</p>
          <div className="aspect-[4/5] w-full overflow-hidden rounded-md bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.aboutImage} alt="About" className="h-full w-full object-cover" />
          </div>
          <input
            ref={aboutInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) selectFile(f, "about");
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => aboutInput.current?.click()}
            disabled={uploading === "about"}
            className="mt-3 w-full rounded-md border border-neutral-300 py-2 text-xs tracking-widest text-neutral-700 uppercase hover:border-neutral-900 disabled:opacity-60"
          >
            {uploading === "about" ? "Uploading…" : "Replace About Photo"}
          </button>
          <button
            type="button"
            onClick={() => setPickerFor("about")}
            className="mt-2 w-full rounded-md border border-neutral-200 py-2 text-xs tracking-widest text-neutral-500 uppercase hover:border-neutral-900 hover:text-neutral-900"
          >
            Choose from Library
          </button>
        </div>
      </div>

      {pickerFor && (
        <MediaPickerModal
          title={pickerFor === "hero" ? "Choose Hero Photo" : "Choose About Photo"}
          onCancel={() => setPickerFor(null)}
          onSelect={(url) => applyFromLibrary(pickerFor, url)}
        />
      )}

      {cropTarget && (
        <ImageCropModal
          file={cropTarget.file}
          aspect={4 / 5}
          title={cropTarget.which === "hero" ? "Adjust Hero Photo" : "Adjust About Photo"}
          onCancel={() => setCropTarget(null)}
          onConfirm={(croppedFile) => {
            const which = cropTarget.which;
            setCropTarget(null);
            upload(croppedFile, which);
          }}
        />
      )}
    </Section>
  );
}

function PortfolioSection({
  images,
  setImages,
}: {
  images: PortfolioImage[];
  setImages: (imgs: PortfolioImage[]) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [newCategory, setNewCategory] = useState<CategoryId>("editorial");
  const [newAlt, setNewAlt] = useState("");
  const [newFeatured, setNewFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const addPhoto = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("category", newCategory);
    form.append("alt", newAlt);
    form.append("featured", String(newFeatured));
    const res = await fetch("/api/admin/portfolio", { method: "POST", body: form });
    setUploading(false);
    if (!res.ok) {
      alert("Upload failed. Please try a JPG, PNG, or WEBP under 10MB.");
      return;
    }
    const newImage = await res.json();
    setImages([...images, newImage]);
    setNewAlt("");
    setNewFeatured(false);
    if (fileInput.current) fileInput.current.value = "";
  };

  const addExistingPhoto = async (src: string) => {
    setShowPicker(false);
    setUploading(true);
    const res = await fetch("/api/admin/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ src, category: newCategory, alt: newAlt, featured: newFeatured }),
    });
    setUploading(false);
    if (!res.ok) {
      alert("Could not add this photo.");
      return;
    }
    const newImage = await res.json();
    setImages([...images, newImage]);
    setNewAlt("");
    setNewFeatured(false);
  };

  const updateImage = async (id: string, fields: Partial<PortfolioImage>) => {
    setImages(images.map((img) => (img.id === id ? { ...img, ...fields } : img)));
  };

  const saveImage = async (id: string) => {
    const img = images.find((i) => i.id === id);
    if (!img) return;
    setSavingId(id);
    await fetch("/api/admin/portfolio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(img),
    });
    setSavingId(null);
  };

  const deleteImage = async (id: string) => {
    if (!confirm("Delete this photo? This can't be undone.")) return;
    await fetch(`/api/admin/portfolio?id=${id}`, { method: "DELETE" });
    setImages(images.filter((img) => img.id !== id));
  };

  return (
    <Section title="Portfolio Photos" description="Add, edit, or remove the photos in your gallery.">
      <div className="rounded-md border border-dashed border-neutral-300 p-4">
        <p className="mb-3 text-xs tracking-widest text-neutral-500 uppercase">Add a new photo</p>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as CategoryId)}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            value={newAlt}
            onChange={(e) => setNewAlt(e.target.value)}
            placeholder="Description (optional)"
            className="min-w-[160px] flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input type="checkbox" checked={newFeatured} onChange={(e) => setNewFeatured(e.target.checked)} />
            Featured on homepage
          </label>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setCropFile(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="rounded-md bg-neutral-900 px-5 py-2 text-xs tracking-[0.2em] text-white uppercase hover:bg-neutral-700 disabled:opacity-60"
          >
            {uploading ? "Uploading…" : "Choose Photo"}
          </button>
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            disabled={uploading}
            className="rounded-md border border-neutral-300 px-5 py-2 text-xs tracking-[0.2em] text-neutral-700 uppercase hover:border-neutral-900 disabled:opacity-60"
          >
            Choose from Library
          </button>
        </div>
      </div>

      {showPicker && (
        <MediaPickerModal
          title="Choose Portfolio Photo"
          onCancel={() => setShowPicker(false)}
          onSelect={addExistingPhoto}
        />
      )}

      {cropFile && (
        <ImageCropModal
          file={cropFile}
          aspect={3 / 4}
          title="Adjust Portfolio Photo"
          onCancel={() => setCropFile(null)}
          onConfirm={(croppedFile) => {
            setCropFile(null);
            addPhoto(croppedFile);
          }}
        />
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img) => (
          <div key={img.id} className="rounded-md border border-neutral-200 p-3">
            <div className="aspect-[3/4] w-full overflow-hidden rounded bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} className="h-full w-full object-cover" />
            </div>
            <input
              value={img.alt}
              onChange={(e) => updateImage(img.id, { alt: e.target.value })}
              className="mt-2 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
              placeholder="Description"
            />
            <div className="mt-2 flex items-center gap-2">
              <select
                value={img.category}
                onChange={(e) => updateImage(img.id, { category: e.target.value as CategoryId })}
                className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-xs text-neutral-600 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={img.featured}
                  onChange={(e) => updateImage(img.id, { featured: e.target.checked })}
                />
                Featured
              </label>
            </div>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => saveImage(img.id)}
                disabled={savingId === img.id}
                className="flex-1 rounded-md bg-neutral-900 py-1.5 text-xs tracking-widest text-white uppercase hover:bg-neutral-700 disabled:opacity-60"
              >
                {savingId === img.id ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => deleteImage(img.id)}
                className="rounded-md border border-neutral-300 px-3 text-xs text-neutral-500 hover:border-red-400 hover:text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
