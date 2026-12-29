import fs from "node:fs";
import path from "node:path";
import { head, put } from "@vercel/blob";
import type { CategoryId } from "./categories";

const CONTENT_BLOB_PATH = "data/content.json";
const localFilePath = path.join(process.cwd(), "data", "content.json");

function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export interface Stat {
  label: string;
  value: string;
}

export interface Profile {
  name: string;
  tagline: string;
  location: string;
  status: string;
  email: string;
  phone: string;
  instagramHandle: string;
  instagramUrl: string;
  agency: string;
  heroImage: string;
  aboutImage: string;
  bioShort: string;
  bioLong: string[];
  stats: Stat[];
  specialties: string[];
}

export interface PortfolioImage {
  id: string;
  src: string;
  alt: string;
  category: CategoryId;
  featured: boolean;
}

export interface SiteContent {
  profile: Profile;
  portfolioImages: PortfolioImage[];
}

async function readLocalContent(): Promise<SiteContent> {
  const raw = fs.readFileSync(localFilePath, "utf-8");
  return JSON.parse(raw) as SiteContent;
}

export async function getContent(): Promise<SiteContent> {
  if (!blobEnabled()) return readLocalContent();

  try {
    const info = await head(CONTENT_BLOB_PATH);
    const res = await fetch(info.url, { cache: "no-store" });
    return (await res.json()) as SiteContent;
  } catch {
    // Blob doesn't exist yet — seed it from the local default content.
    const seed = await readLocalContent();
    await saveContent(seed);
    return seed;
  }
}

export async function saveContent(content: SiteContent): Promise<void> {
  if (!blobEnabled()) {
    fs.writeFileSync(localFilePath, JSON.stringify(content, null, 2), "utf-8");
    return;
  }

  await put(CONTENT_BLOB_PATH, JSON.stringify(content, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

export function getFeaturedImages(content: SiteContent): PortfolioImage[] {
  return content.portfolioImages.filter((img) => img.featured);
}
