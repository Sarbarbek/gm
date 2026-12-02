#!/usr/bin/env python3
"""
Safe, polite, and structured scraper for https://chevrolet.uz/.
Extracts all car models, specifications, trims, colors, exterior/interior features,
and downloads real images locally for use in a new web application.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup, Tag
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

BASE_URL = "https://chevrolet.uz"
ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
CARS_DATA_DIR = DATA_DIR / "cars"
IMAGES_DIR = ROOT_DIR / "assets" / "images"

REQUEST_DELAY_SEC = 0.4
IMAGE_DELAY_SEC = 0.08
TIMEOUT_SEC = 20

# Known car routes on chevrolet.uz (augmented dynamically from homepage)
KNOWN_CAR_PATHS: dict[str, str] = {
    "/tracker": "SUV",
    "/captiva": "SUV",
    "/equinox-phev-activ": "SUV",
    "/traverse_z71": "SUV",
    "/tahoe": "SUV",
    "/2025/tahoe": "SUV",
    "/2026/suburban": "SUV",
    "/onix": "CARS-SEDAN",
    "/new/cobalt": "CARS-SEDAN",
    "/labo": "LCV",
    "/damas": "LCV",
    "/damas-max-move": "LCV",
}


def create_session() -> requests.Session:
    """Create a requests session with retry/backoff and polite headers."""
    session = requests.Session()
    retry = Retry(
        total=3,
        backoff_factor=1.0,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET", "HEAD"],
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    session.headers.update(
        {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/131.0.0.0 Safari/537.36"
            ),
            "Accept-Language": "uz-UZ,uz;q=0.9,ru;q=0.8,en;q=0.7",
        }
    )
    return session


def clean_text(text: str | None) -> str:
    if not text:
        return ""
    return " ".join(text.split()).strip()


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "item"


def normalize_url(url: str | None) -> str | None:
    if not url:
        return None
    url = url.strip()
    if url.startswith("data:") or url.startswith("javascript:"):
        return None
    full = urljoin(BASE_URL + "/", url)
    parsed = urlparse(full)
    if parsed.scheme not in ("http", "https"):
        return None
    return full


def is_valid_car_image(url: str | None) -> bool:
    if not url:
        return False
    lower = url.lower()
    if lower.endswith(".svg"):
        return False
    skip_patterns = [
        "/assets/icons/",
        "favicon",
        "logo",
        "backplate",
        "2026-equinoxlt-trim-walk-backplate",
    ]
    return not any(p in lower for p in skip_patterns)


def download_image(
    session: requests.Session,
    url: str | None,
    dest_dir: Path,
    filename_hint: str,
) -> dict[str, str] | None:
    """Safely download an image into dest_dir and return original_url + relative local_path."""
    norm_url = normalize_url(url)
    if not norm_url or not is_valid_car_image(norm_url):
        return None

    parsed = urlparse(norm_url)
    if parsed.netloc and not parsed.netloc.endswith("chevrolet.uz"):
        return None

    ext = Path(parsed.path).suffix.lower()
    if ext not in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}:
        ext = ".jpg"

    safe_name = slugify(filename_hint)
    url_hash = hashlib.md5(norm_url.encode("utf-8")).hexdigest()[:6]
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / f"{safe_name}-{url_hash}{ext}"

    if not dest_path.exists() or dest_path.stat().st_size == 0:
        try:
            time.sleep(IMAGE_DELAY_SEC)
            resp = session.get(norm_url, timeout=TIMEOUT_SEC, stream=True)
            resp.raise_for_status()
            content_type = resp.headers.get("Content-Type", "").lower()
            if "image" not in content_type and "octet-stream" not in content_type:
                return None
            tmp_path = dest_path.with_suffix(dest_path.suffix + ".part")
            with open(tmp_path, "wb") as f:
                for chunk in resp.iter_content(chunk_size=16384):
                    if chunk:
                        f.write(chunk)
            if tmp_path.stat().st_size == 0:
                tmp_path.unlink(missing_ok=True)
                return None
            os.replace(tmp_path, dest_path)
        except Exception as exc:
            print(f"  [WARN] Failed image {norm_url}: {exc}")
            return None

    rel_path = dest_path.relative_to(ROOT_DIR).as_posix()
    return {
        "original_url": norm_url,
        "local_path": rel_path,
    }


def get_img_src(img: Tag | None) -> str | None:
    if not img:
        return None
    for attr in ("src", "data-src", "data-lazy", "data-original"):
        val = img.get(attr)
        if val and isinstance(val, str) and val.strip():
            return val.strip()
    return None


def discover_cars(session: requests.Session) -> list[dict[str, str]]:
    """Discover all car pages from homepage mega-menu and fallback map."""
    resp = session.get(BASE_URL + "/", timeout=TIMEOUT_SEC)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, "html.parser")

    discovered: dict[str, dict[str, str]] = {}

    NON_CAR_PATHS = {"/dealer", "/test-drive", "/warranty", "/faq", "/search", "/brochure", "/abroad"}

    mega = soup.find(id="mega-vehicles")
    if mega:
        for a in mega.find_all("a", href=True):
            href = normalize_url(a["href"])
            if not href or not href.startswith(BASE_URL):
                continue
            path = urlparse(href).path.rstrip("/")
            if not path or path in NON_CAR_PATHS:
                continue
            if path not in discovered:
                discovered[path] = {
                    "url": href,
                    "path": path,
                    "category": KNOWN_CAR_PATHS.get(path, "OTHER"),
                }

    # Ensure all known car paths (including /tahoe RST) are included
    for path, category in KNOWN_CAR_PATHS.items():
        if path not in discovered:
            discovered[path] = {
                "url": BASE_URL + path,
                "path": path,
                "category": category,
            }

    return list(discovered.values())


def parse_key_specs(soup: BeautifulSoup) -> dict[str, Any]:
    """Parse hero key specs from section.infotext."""
    specs: list[dict[str, str]] = []
    starting_price = ""
    info_sec = soup.select_one("section.infotext")
    if info_sec:
        h3s = info_sec.find_all("h3")
        ps = info_sec.find_all("p")
        if h3s and len(h3s) == len(ps):
            for h3, p in zip(h3s, ps):
                val = clean_text(h3.get_text())
                lbl = clean_text(p.get_text())
                if val or lbl:
                    specs.append({"label": lbl, "value": val})
                    if "narx" in lbl.lower() and not starting_price:
                        starting_price = val
        else:
            for item in info_sec.find_all("div", recursive=True):
                h3 = item.find("h3")
                p = item.find("p")
                if h3 and p and item.find_all("h3") == [h3]:
                    val = clean_text(h3.get_text())
                    lbl = clean_text(p.get_text())
                    entry = {"label": lbl, "value": val}
                    if entry not in specs:
                        specs.append(entry)
                        if "narx" in lbl.lower() and not starting_price:
                            starting_price = val
    return {
        "starting_price": starting_price,
        "items": specs,
    }


def parse_hero(
    soup: BeautifulSoup, session: requests.Session, car_img_dir: Path
) -> dict[str, Any]:
    """Parse hero title, subtitle, and desktop/mobile hero images."""
    desktop_img_tag = soup.select_one("section.section_desktop img")
    mobile_img_tag = soup.select_one("section.section_mobile img")

    desktop_img = download_image(
        session, get_img_src(desktop_img_tag), car_img_dir / "hero", "hero-desktop"
    )
    mobile_img = download_image(
        session, get_img_src(mobile_img_tag), car_img_dir / "hero", "hero-mobile"
    )

    h1s = [clean_text(h.get_text()) for h in soup.find_all("h1") if clean_text(h.get_text())]
    # Filter out generic contact form heading
    model_headings = [
        h for h in h1s if "batafsil ma'lumot" not in h.lower()
    ]

    return {
        "heading": model_headings[0] if model_headings else "",
        "banner_heading": model_headings[1] if len(model_headings) > 1 else "",
        "desktop_image": desktop_img,
        "mobile_image": mobile_img,
    }


def parse_colors(
    soup: BeautifulSoup, session: requests.Session, car_img_dir: Path
) -> list[dict[str, Any]]:
    """Parse color options and download each color's car image."""
    colors: list[dict[str, Any]] = []
    seen_urls: set[str] = set()
    for btn in soup.select("button.color-option"):
        name = clean_text(btn.get("data-name"))
        hex_color = clean_text(btn.get("data-color"))
        img_url = btn.get("data-img")
        if img_url and img_url in seen_urls:
            continue
        if img_url:
            seen_urls.add(img_url)
        img_info = download_image(
            session, img_url, car_img_dir / "colors", name or f"color-{len(colors)+1}"
        )
        colors.append(
            {
                "name": name,
                "hex": hex_color,
                "image": img_info,
            }
        )
    return colors


def parse_trims(
    soup: BeautifulSoup, session: requests.Session, car_img_dir: Path
) -> list[dict[str, Any]]:
    """Parse Komplektatsiyalar (trims/modifications) slider cards."""
    trims: list[dict[str, Any]] = []
    comp_sec = soup.select_one("section.compare__slider")
    if not comp_sec:
        return trims

    seen_names: set[str] = set()
    for idx, slide in enumerate(comp_sec.select(".swiper-slide"), start=1):
        title_el = slide.find(["h2", "h3"])
        name = clean_text(title_el.get_text()) if title_el else ""
        if not name or name in seen_names:
            continue
        seen_names.add(name)

        # Collect prices
        price_texts: list[str] = []
        for p in slide.find_all(["p", "span", "div"]):
            txt = clean_text(p.get_text())
            if "so‘m" in txt or "so'm" in txt:
                if len(txt) < 40 and txt not in price_texts:
                    price_texts.append(txt)

        old_price = price_texts[0] if len(price_texts) >= 2 else None
        current_price = price_texts[-1] if price_texts else ""

        # Collect highlights
        highlights: list[str] = []
        for li in slide.find_all("li"):
            li_txt = clean_text(li.get_text())
            if li_txt and li_txt not in highlights:
                highlights.append(li_txt)

        # Find trim image (skip backplate)
        trim_img = None
        for img in slide.find_all("img"):
            src = get_img_src(img)
            if src and is_valid_car_image(src):
                trim_img = download_image(
                    session, src, car_img_dir / "trims", f"{idx}-{name}"
                )
                if trim_img:
                    break

        trims.append(
            {
                "name": name,
                "price": current_price,
                "old_price": old_price,
                "highlights": highlights,
                "image": trim_img,
            }
        )
    return trims


def parse_feature_section(
    soup: BeautifulSoup,
    section_id: str,
    session: requests.Session,
    car_img_dir: Path,
) -> dict[str, Any] | None:
    """Parse exterior or interior feature sections with their images."""
    sec = soup.find(id=section_id)
    if not sec:
        return None

    h2 = sec.find("h2")
    title = clean_text(h2.get_text()) if h2 else section_id.capitalize()

    # Collect intro paragraph(s) directly under section before feature cards
    intro_paragraphs: list[str] = []
    for p in sec.find_all("p", recursive=False):
        t = clean_text(p.get_text())
        if t:
            intro_paragraphs.append(t)

    # Collect feature blocks (each usually has h3 + p and/or img)
    features: list[dict[str, Any]] = []
    used_imgs: set[str] = set()

    for idx, h3 in enumerate(sec.find_all("h3"), start=1):
        feat_title = clean_text(h3.get_text())
        parent = h3.parent
        desc_parts: list[str] = []
        if parent:
            for p in parent.find_all("p"):
                pt = clean_text(p.get_text())
                if pt:
                    desc_parts.append(pt)
        img_info = None
        # Look in parent or grandparent for an image
        search_container = parent
        for _ in range(2):
            if not search_container:
                break
            imgs = search_container.find_all("img")
            if len(imgs) == 1:
                src = get_img_src(imgs[0])
                if src and src not in used_imgs:
                    used_imgs.add(src)
                    img_info = download_image(
                        session, src, car_img_dir / section_id, f"{section_id}-{idx}-{feat_title[:25]}"
                    )
                    break
            search_container = search_container.parent

        features.append(
            {
                "title": feat_title,
                "description": " ".join(desc_parts),
                "image": img_info,
            }
        )

    # Any remaining images in this section
    extra_images: list[dict[str, str]] = []
    for idx, img in enumerate(sec.find_all("img"), start=1):
        src = get_img_src(img)
        if src and src not in used_imgs and is_valid_car_image(src):
            used_imgs.add(src)
            info = download_image(
                session, src, car_img_dir / section_id, f"{section_id}-extra-{idx}"
            )
            if info:
                extra_images.append(info)

    return {
        "title": title,
        "intro": " ".join(intro_paragraphs),
        "features": features,
        "images": extra_images,
    }


def parse_specifications_tables(soup: BeautifulSoup) -> dict[str, Any]:
    """Parse specification table(s) into structured categories and trim comparisons."""
    tables = soup.find_all("table")
    if not tables:
        return {"trims": [], "trim_prices": {}, "categories": [], "highlights_list": []}

    highlights_list: list[str] = []
    main_table: Tag | None = None

    for tbl in tables:
        rows = tbl.find_all("tr")
        # Check if it's a simple 1-column/2-column highlight list (like Suburban table 0)
        first_cells = [clean_text(c.get_text()) for c in rows[0].find_all(["th", "td"])] if rows else []
        if len(rows) <= 20 and len(first_cells) <= 2 and not any("narx" in clean_text(r.get_text()).lower() for r in rows[:3]):
            for r in rows:
                txt = clean_text(r.get_text())
                if txt:
                    highlights_list.append(txt)
        else:
            main_table = tbl

    if not main_table:
        return {
            "trims": [],
            "trim_prices": {},
            "categories": [],
            "highlights_list": highlights_list,
        }

    rows = main_table.find_all("tr")
    trim_names: list[str] = []
    trim_prices: dict[str, str] = {}
    categories: list[dict[str, Any]] = []
    current_category: dict[str, Any] | None = None

    for idx, row in enumerate(rows):
        cells = [clean_text(c.get_text()) for c in row.find_all(["th", "td"])]
        if not any(cells):
            continue

        # Header row with trim names
        if idx == 0 and len(cells) >= 2 and cells[0] == "":
            trim_names = [c for c in cells[1:] if c]
            continue

        # Starting price row
        if len(cells) >= 2 and "narx" in cells[0].lower():
            for t_idx, t_name in enumerate(trim_names):
                if t_idx + 1 < len(cells):
                    trim_prices[t_name] = cells[t_idx + 1]
            continue

        # Category header row (e.g. "XAVFSIZLIK ⌄" or single non-empty cell)
        non_empty = [c for c in cells if c]
        if len(cells) == 1 or (len(non_empty) == 1 and cells[0] == non_empty[0]):
            cat_name = cells[0].replace("⌄", "").strip()
            current_category = {"category": cat_name, "specs": []}
            categories.append(current_category)
            continue

        # Regular spec row
        if current_category is None:
            current_category = {"category": "UMUMIY", "specs": []}
            categories.append(current_category)

        spec_name = cells[0]
        if trim_names and len(cells) >= 2:
            values = {}
            for t_idx, t_name in enumerate(trim_names):
                if t_idx + 1 < len(cells):
                    values[t_name] = cells[t_idx + 1]
            current_category["specs"].append({"name": spec_name, "values": values})
        else:
            current_category["specs"].append(
                {"name": spec_name, "value": " | ".join(cells[1:])}
            )

    return {
        "trims": trim_names,
        "trim_prices": trim_prices,
        "categories": categories,
        "highlights_list": highlights_list,
    }


def parse_gallery(
    soup: BeautifulSoup, session: requests.Session, car_img_dir: Path
) -> list[dict[str, str]]:
    """Parse gallery section images."""
    gallery_images: list[dict[str, str]] = []
    seen: set[str] = set()
    gal_sec = soup.select_one("section.cards-slider--gallery")
    if not gal_sec:
        return gallery_images

    for idx, img in enumerate(gal_sec.find_all("img"), start=1):
        src = get_img_src(img)
        if not src or src in seen or not is_valid_car_image(src):
            continue
        seen.add(src)
        info = download_image(
            session, src, car_img_dir / "gallery", f"gallery-{idx:02d}"
        )
        if info:
            gallery_images.append(info)
    return gallery_images


def scrape_car(
    session: requests.Session, car_entry: dict[str, str]
) -> dict[str, Any]:
    """Scrape a single car page and download its images."""
    url = car_entry["url"]
    path = car_entry["path"]
    car_slug = slugify(path)
    car_img_dir = IMAGES_DIR / car_slug

    print(f"Scraping [{car_entry['category']}] {url} -> slug='{car_slug}' ...")
    time.sleep(REQUEST_DELAY_SEC)
    resp = session.get(url, timeout=TIMEOUT_SEC)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, "html.parser")

    page_title = clean_text(soup.title.string) if soup.title and soup.title.string else ""
    meta_desc_tag = soup.find("meta", attrs={"name": "description"})
    meta_description = clean_text(meta_desc_tag.get("content")) if meta_desc_tag else ""

    hero = parse_hero(soup, session, car_img_dir)
    key_specs = parse_key_specs(soup)
    colors = parse_colors(soup, session, car_img_dir)
    trims = parse_trims(soup, session, car_img_dir)
    exterior = parse_feature_section(soup, "exterior", session, car_img_dir)
    interior = parse_feature_section(soup, "interior", session, car_img_dir)
    specifications = parse_specifications_tables(soup)
    gallery = parse_gallery(soup, session, car_img_dir)

    # Check for brochure PDF link
    brochure_url = None
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if ".pdf" in href.lower() or "brochure" in href.lower():
            brochure_url = normalize_url(href)
            if brochure_url and brochure_url.lower().endswith(".pdf"):
                break

    car_name = hero["heading"] or page_title.split("–")[0].strip() or car_slug

    car_data = {
        "slug": car_slug,
        "name": car_name,
        "category": car_entry["category"],
        "source_url": url,
        "page_title": page_title,
        "meta_description": meta_description,
        "key_specs": key_specs,
        "hero": hero,
        "colors": colors,
        "trims": trims,
        "specifications": specifications,
        "exterior": exterior,
        "interior": interior,
        "gallery": gallery,
        "brochure_url": brochure_url,
        "scraped_at": datetime.now(timezone.utc).isoformat(),
    }

    CARS_DATA_DIR.mkdir(parents=True, exist_ok=True)
    car_json_path = CARS_DATA_DIR / f"{car_slug}.json"
    car_json_path.write_text(
        json.dumps(car_data, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"  Saved {car_json_path.name}: {len(colors)} colors, "
        f"{len(trims)} trims, {len(specifications['categories'])} spec categories, "
        f"{len(gallery)} gallery imgs"
    )
    return car_data


def main() -> None:
    session = create_session()
    car_entries = discover_cars(session)
    print(f"Discovered {len(car_entries)} car pages.")

    all_cars: list[dict[str, Any]] = []
    errors: list[dict[str, str]] = []

    for entry in car_entries:
        try:
            car_data = scrape_car(session, entry)
            all_cars.append(car_data)
        except Exception as exc:
            print(f"  [ERROR] Failed {entry['url']}: {exc}")
            errors.append({"url": entry["url"], "error": str(exc)})

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # Save master cars.json
    master_payload = {
        "source": BASE_URL,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_cars": len(all_cars),
        "errors": errors,
        "cars": all_cars,
    }
    (DATA_DIR / "cars.json").write_text(
        json.dumps(master_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # Save lightweight catalog summary for fast website listing
    summary_list = []
    for c in all_cars:
        thumb = None
        if c["colors"] and c["colors"][0].get("image"):
            thumb = c["colors"][0]["image"]
        elif c["hero"].get("desktop_image"):
            thumb = c["hero"]["desktop_image"]

        summary_list.append(
            {
                "slug": c["slug"],
                "name": c["name"],
                "category": c["category"],
                "source_url": c["source_url"],
                "starting_price": c["key_specs"].get("starting_price", ""),
                "key_specs": c["key_specs"].get("items", []),
                "thumbnail": thumb,
                "colors_count": len(c["colors"]),
                "trims_count": len(c["trims"]),
            }
        )

    (DATA_DIR / "cars_summary.json").write_text(
        json.dumps(
            {
                "source": BASE_URL,
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "total_cars": len(summary_list),
                "cars": summary_list,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print("\n=== DONE ===")
    print(f"Successfully scraped: {len(all_cars)} cars | Errors: {len(errors)}")
    print(f"Master JSON: {DATA_DIR / 'cars.json'}")
    print(f"Summary JSON: {DATA_DIR / 'cars_summary.json'}")


if __name__ == "__main__":
    main()
