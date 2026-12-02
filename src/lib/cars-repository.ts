import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { parsePriceNumber } from "@/lib/credit";

export interface CarColorDTO {
  id: string;
  name: string;
  hex: string;
  imageUrl: string | null;
}

export interface CarTrimDTO {
  id: string;
  name: string;
  price: number;
  priceText: string;
  oldPrice: number | null;
  highlights: string[];
  imageUrl: string | null;
}

export interface CarDTO {
  id: string;
  slug: string;
  name: string;
  category: "SUV" | "CARS-SEDAN" | "LCV";
  startingPrice: number;
  startingPriceText: string;
  heroDesktopImg: string | null;
  heroMobileImg: string | null;
  thumbnailImg: string | null;
  keySpecs: Array<{ label: string; value: string }>;
  specifications: {
    trims?: string[];
    trim_prices?: Record<string, string>;
    categories?: Array<{
      category: string;
      specs: Array<{
        name: string;
        values?: Record<string, string>;
        value?: string;
      }>;
    }>;
    highlights_list?: string[];
  };
  exterior: {
    title?: string;
    intro?: string;
    features?: Array<{ title: string; description: string; image?: { local_path?: string } | null }>;
  } | null;
  interior: {
    title?: string;
    intro?: string;
    features?: Array<{ title: string; description: string; image?: { local_path?: string } | null }>;
  } | null;
  gallery: Array<{ url: string; original_url?: string }>;
  colors: CarColorDTO[];
  trims: CarTrimDTO[];
  isPublished: boolean;
}

function toPublicPath(p: string | null | undefined): string | null {
  if (!p) return null;
  if (p.startsWith("assets/images/")) {
    return "/" + p.replace(/^assets\//, "");
  }
  return p.startsWith("/") ? p : "/" + p;
}

function normalizeDbCategory(cat: string): "SUV" | "CARS-SEDAN" | "LCV" {
  if (cat === "CARS_SEDAN" || cat === "CARS-SEDAN") return "CARS-SEDAN";
  if (cat === "LCV") return "LCV";
  return "SUV";
}

function loadJsonFallbackCars(): CarDTO[] {
  const filePath = path.resolve(process.cwd(), "data", "cars.json");
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const list = (raw.cars ?? []) as Array<Record<string, any>>;

  return list.map((c, idx) => {
    const colors: CarColorDTO[] = (c.colors ?? []).map((col: any, ci: number) => ({
      id: `${c.slug}-col-${ci}`,
      name: col.name,
      hex: col.hex || "#cccccc",
      imageUrl: toPublicPath(col.image?.local_path),
    }));

    const trims: CarTrimDTO[] = (c.trims ?? []).map((tr: any, ti: number) => ({
      id: `${c.slug}-trim-${ti}`,
      name: tr.name,
      price: parsePriceNumber(tr.price),
      priceText: tr.price || "",
      oldPrice: tr.old_price ? parsePriceNumber(tr.old_price) : null,
      highlights: tr.highlights ?? [],
      imageUrl: toPublicPath(tr.image?.local_path),
    }));

    const mapFeatureSection = (sec: any) => {
      if (!sec) return null;
      return {
        title: sec.title,
        intro: sec.intro,
        features: (sec.features ?? []).map((f: any) => ({
          title: f.title,
          description: f.description,
          image: f.image?.local_path ? { local_path: toPublicPath(f.image.local_path) ?? undefined } : null,
        })),
      };
    };

    return {
      id: `json-${idx}-${c.slug}`,
      slug: c.slug,
      name: c.name,
      category: normalizeDbCategory(c.category),
      startingPrice: parsePriceNumber(c.key_specs?.starting_price),
      startingPriceText: c.key_specs?.starting_price ?? "",
      heroDesktopImg: toPublicPath(c.hero?.desktop_image?.local_path),
      heroMobileImg: toPublicPath(c.hero?.mobile_image?.local_path),
      thumbnailImg:
        colors[0]?.imageUrl || toPublicPath(c.hero?.desktop_image?.local_path),
      keySpecs: c.key_specs?.items ?? [],
      specifications: c.specifications ?? {},
      exterior: mapFeatureSection(c.exterior),
      interior: mapFeatureSection(c.interior),
      gallery: (c.gallery ?? []).map((g: any) => ({
        url: toPublicPath(g.local_path) || "",
        original_url: g.original_url,
      })),
      colors,
      trims,
      isPublished: true,
    };
  });
}

export async function getAllCars(onlyPublished = true): Promise<CarDTO[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.car.findMany({
        where: onlyPublished ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
        include: {
          colors: { orderBy: { sortOrder: "asc" } },
          trims: { orderBy: { sortOrder: "asc" } },
        },
      });
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          category: normalizeDbCategory(r.category),
          startingPrice: Number(r.startingPrice),
          startingPriceText: r.startingPriceText,
          heroDesktopImg: r.heroDesktopImg,
          heroMobileImg: r.heroMobileImg,
          thumbnailImg: r.thumbnailImg,
          keySpecs: (r.keySpecs as Array<{ label: string; value: string }>) ?? [],
          specifications: (r.specifications as CarDTO["specifications"]) ?? {},
          exterior: r.exterior as CarDTO["exterior"],
          interior: r.interior as CarDTO["interior"],
          gallery: (r.gallery as CarDTO["gallery"]) ?? [],
          colors: r.colors.map((c) => ({
            id: c.id,
            name: c.name,
            hex: c.hex,
            imageUrl: c.imageUrl,
          })),
          trims: r.trims.map((t) => ({
            id: t.id,
            name: t.name,
            price: Number(t.price),
            priceText: t.priceText,
            oldPrice: t.oldPrice ? Number(t.oldPrice) : null,
            highlights: (t.highlights as string[]) ?? [],
            imageUrl: t.imageUrl,
          })),
          isPublished: r.isPublished,
        }));
      }
    } catch {
      // Fallback to local scraped JSON if DB is not yet seeded/reachable
    }
  }
  return loadJsonFallbackCars();
}

export async function getCarBySlug(slug: string): Promise<CarDTO | null> {
  const cars = await getAllCars(true);
  return cars.find((c) => c.slug === slug) ?? null;
}
