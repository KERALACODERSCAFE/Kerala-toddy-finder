import type { MenuItem, Photo, ShopList } from "./api/types";

export const FALLBACK_SHOP_IMAGE = "/kerala-hero.png";

export function coverImage(shop: Pick<ShopList, "cover_photo" | "name">): { src: string; alt: string } {
    return {
        src: shop.cover_photo?.image ?? FALLBACK_SHOP_IMAGE,
        alt: shop.cover_photo?.alt_text || shop.name,
    };
}

export function photoAlt(photo: Photo, fallback: string) {
    return photo.alt_text || fallback;
}

/** "4.67" -> "4.7"; returns null when the shop has no approved reviews. */
export function formatRating(shop: Pick<ShopList, "rating_avg" | "review_count">): string | null {
    return shop.review_count > 0 ? Number(shop.rating_avg).toFixed(1) : null;
}

/** "22:00:00" -> "10:00 PM" */
export function formatTime(value: string) {
    const [h, m] = value.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** "320.00" -> "₹320" */
export function formatPrice(value: string | null | undefined) {
    if (value == null) return null;
    const amount = Number(value);
    return `₹${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

const MENU_ORDER = ["toddy", "seafood", "meat", "sides", "other"];

/** Groups menu items by category, toddy first, in the order categories are defined in the API. */
export function groupMenu(items: MenuItem[]) {
    const sorted = [...items].sort(
        (a, b) => MENU_ORDER.indexOf(a.category ?? "other") - MENU_ORDER.indexOf(b.category ?? "other"),
    );
    const groups = new Map<string, MenuItem[]>();
    for (const item of sorted) {
        const list = groups.get(item.category_label) ?? [];
        list.push(item);
        groups.set(item.category_label, list);
    }
    return [...groups].map(([category, entries]) => ({ category, items: entries }));
}

export function coordinates(shop: Pick<ShopList, "latitude" | "longitude">): [number, number] | null {
    if (shop.latitude == null || shop.longitude == null) return null;
    return [Number(shop.latitude), Number(shop.longitude)];
}

export function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]!.toUpperCase())
        .join("");
}
