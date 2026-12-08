import type {
    District,
    FieldErrors,
    Paginated,
    Review,
    ReviewRequest,
    ShopDetail,
    ShopList,
} from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
    constructor(
        public status: number,
        public body: unknown,
    ) {
        super(`API request failed with status ${status}`);
    }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${API_URL}/api/v1${path}`, {
        cache: "no-store",
        ...init,
        headers: { Accept: "application/json", ...init?.headers },
    });
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
        throw new ApiError(res.status, body);
    }
    return body as T;
}

function query(params: Record<string, string | number | boolean | undefined>) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") search.set(key, String(value));
    }
    const qs = search.toString();
    return qs ? `?${qs}` : "";
}

export function getDistricts() {
    return request<District[]>("/districts/");
}

export interface ShopQuery {
    district?: string;
    search?: string;
    hygiene_verified?: boolean;
    ordering?: "-rating_avg" | "rating_avg" | "name" | "-name" | "-review_count";
    page?: number;
    page_size?: number;
}

export function getShops(params: ShopQuery = {}) {
    return request<Paginated<ShopList>>(`/shops/${query({ ...params })}`);
}

/** Returns null when the shop does not exist or is not published. */
export async function getShop(slug: string) {
    try {
        return await request<ShopDetail>(`/shops/${encodeURIComponent(slug)}/`);
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
    }
}

export function getReviews(slug: string, page = 1) {
    return request<Paginated<Review>>(`/shops/${encodeURIComponent(slug)}/reviews/${query({ page })}`);
}

export type SubmitReviewResult = { ok: true; review: Review } | { ok: false; status: number; errors: FieldErrors };

/** Submits a review for moderation. Never throws for 4xx responses. */
export async function submitReview(slug: string, review: ReviewRequest): Promise<SubmitReviewResult> {
    try {
        const created = await request<Review>(`/shops/${encodeURIComponent(slug)}/reviews/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(review),
        });
        return { ok: true, review: created };
    } catch (err) {
        if (err instanceof ApiError && err.status < 500) {
            return { ok: false, status: err.status, errors: (err.body as FieldErrors) ?? {} };
        }
        throw err;
    }
}
