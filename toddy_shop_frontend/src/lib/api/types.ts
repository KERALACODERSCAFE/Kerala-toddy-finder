/**
 * Types for the Toddy Shop Finder API.
 *
 * These mirror the component schemas in toddy_shop_backend/openapi.yaml,
 * which is the source of truth. Update both together when the API changes.
 */

export interface DistrictRef {
    slug: string;
    name: string;
}

export interface District extends DistrictRef {
    shop_count: number;
}

export interface Amenity {
    code: string;
    label: string;
}

export interface Photo {
    image: string;
    alt_text?: string;
    is_cover?: boolean;
}

export interface ShopList {
    slug: string;
    name: string;
    tagline?: string;
    district: DistrictRef;
    address: string;
    /** Decimal string, e.g. "9.591600". */
    latitude?: string | null;
    longitude?: string | null;
    amenities: Amenity[];
    is_hygiene_verified?: boolean;
    /** Decimal string, e.g. "4.67". "0.00" when there are no approved reviews. */
    rating_avg: string;
    review_count: number;
    is_open_now: boolean;
    cover_photo: Photo | null;
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OpeningHours {
    weekday: Weekday;
    weekday_label: string;
    /** "HH:MM:SS" in Asia/Kolkata time. */
    opens_at: string;
    closes_at: string;
}

export type MenuCategory = "toddy" | "seafood" | "meat" | "sides" | "other";

export interface MenuItem {
    category?: MenuCategory;
    category_label: string;
    name: string;
    description?: string;
    /** Decimal string in rupees, or null when the shop does not publish a price. */
    price?: string | null;
    is_available?: boolean;
}

export interface ShopDetail extends ShopList {
    description?: string;
    phone?: string;
    established_year?: number | null;
    photos: Photo[];
    opening_hours: OpeningHours[];
    menu: MenuItem[];
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
    id: number;
    reviewer_name: string;
    rating: number;
    body: string;
    status: ReviewStatus;
    created_at: string;
}

export interface ReviewRequest {
    reviewer_name: string;
    rating: number;
    body: string;
}

export interface Paginated<T> {
    count: number;
    next?: string | null;
    previous?: string | null;
    results: T[];
}

/** DRF validation errors: field name (or "detail") to messages. */
export type FieldErrors = Record<string, string[] | string>;
