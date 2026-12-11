import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { OpeningHours as Hours, Review, ShopDetail } from "@/lib/api/types";
import { ReviewForm } from "./ReviewForm";
import { coverImage, formatPrice, formatRating, formatTime, groupMenu, initials } from "@/lib/format";

const AMENITY_ICONS: Record<string, string> = {
    parking: "local_parking",
    wifi: "wifi",
    ac_room: "ac_unit",
    outdoor_seating: "deck",
    family_room: "family_restroom",
    restrooms: "wc",
    upi: "payments",
    card: "credit_card",
    backwater_view: "sailing",
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// ─── Back Button ─────────────────────────────────────────────────────────────
function BackButton() {
    return (
        <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-primary font-bold hover:opacity-70 transition-opacity mb-6"
        >
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Explore
        </Link>
    );
}

// ─── Hero Banner ─────────────────────────────────────────────────────────────
function ShopHero({ shop }: { shop: ShopDetail }) {
    const cover = coverImage(shop);
    return (
        <div className="relative w-full h-72 md:h-96 rounded-3xl overflow-hidden mb-8">
            <Image src={cover.src} alt={cover.alt} fill preload className="object-cover" sizes="100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8">
                {shop.is_hygiene_verified && (
                    <span
                        className={cn(
                            "inline-flex items-center gap-1 px-3 py-1 rounded-full",
                            "text-white text-[11px] font-bold uppercase tracking-wider mb-3",
                            "bg-green-600",
                        )}
                    >
                        <span
                            className="material-symbols-outlined text-[12px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                            verified
                        </span>
                        Hygiene Verified
                    </span>
                )}
                <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl text-white font-semibold">
                    {shop.name}
                </h1>
                {shop.tagline && <p className="text-white/80 mt-1 text-sm">{shop.tagline}</p>}
            </div>
        </div>
    );
}

// ─── Info Bar ─────────────────────────────────────────────────────────────────
function ShopInfoBar({ shop }: { shop: ShopDetail }) {
    const rating = formatRating(shop);
    return (
        <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b border-tertiary-fixed">
            <div className="flex items-center gap-2">
                {rating ? (
                    <>
                        <span className="text-secondary font-bold text-2xl">{rating} ★</span>
                        <span className="text-stone-500 text-sm">
                            ({shop.review_count} review{shop.review_count === 1 ? "" : "s"})
                        </span>
                    </>
                ) : (
                    <span className="text-stone-500 text-sm">No reviews yet</span>
                )}
            </div>

            <span
                className={cn(
                    "leaf-chip px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
                    shop.is_open_now ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700",
                )}
            >
                {shop.is_open_now ? "Open Now" : "Closed"}
            </span>

            <span className="flex items-center gap-1 text-stone-600 text-sm">
                <span className="material-symbols-outlined text-[16px] text-primary">location_on</span>
                {shop.address}, {shop.district.name}
            </span>

            {shop.established_year && (
                <span className="flex items-center gap-1 text-stone-600 text-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">history</span>
                    Est. {shop.established_year}
                </span>
            )}

            {shop.phone && (
                <a
                    href={`tel:${shop.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-1 text-primary font-bold text-sm hover:opacity-70 transition-opacity"
                >
                    <span className="material-symbols-outlined text-[16px]">call</span>
                    {shop.phone}
                </a>
            )}
        </div>
    );
}

// ─── About ────────────────────────────────────────────────────────────────────
function About({ shop }: { shop: ShopDetail }) {
    if (!shop.description) return null;
    return (
        <section className="mb-10">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl text-primary font-semibold mb-4">About</h2>
            <p className="text-stone-600 leading-relaxed whitespace-pre-line">{shop.description}</p>
        </section>
    );
}

// ─── Amenities ────────────────────────────────────────────────────────────────
function Amenities({ shop }: { shop: ShopDetail }) {
    if (shop.amenities.length === 0) return null;
    return (
        <div className="bg-surface-container-low rounded-2xl p-6 mb-6">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-primary font-semibold mb-4">
                Amenities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {shop.amenities.map((a) => (
                    <div key={a.code} className="flex items-center gap-2 text-stone-700 text-sm">
                        <span className="material-symbols-outlined text-[18px] text-primary">
                            {AMENITY_ICONS[a.code] ?? "check_circle"}
                        </span>
                        {a.label}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Opening Hours ────────────────────────────────────────────────────────────
function hoursFor(hours: Hours[], weekday: number) {
    const windows = hours.filter((h) => h.weekday === weekday);
    if (windows.length === 0) return null;
    return windows.map((w) => `${formatTime(w.opens_at)} – ${formatTime(w.closes_at)}`).join(", ");
}

function OpeningHours({ shop }: { shop: ShopDetail }) {
    if (shop.opening_hours.length === 0) return null;
    return (
        <div className="bg-surface-container-low rounded-2xl p-6 mb-6">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-primary font-semibold mb-4">
                Opening Hours
            </h2>
            <div className="space-y-2">
                {WEEKDAYS.map((day, index) => {
                    const time = hoursFor(shop.opening_hours, index);
                    return (
                        <div key={day} className="flex justify-between gap-4 text-sm">
                            <span className="text-stone-600">{day}</span>
                            <span className={cn("font-bold text-right", time ? "text-primary" : "text-red-600")}>
                                {time ?? "Closed"}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
function Menu({ shop }: { shop: ShopDetail }) {
    if (shop.menu.length === 0) return null;
    return (
        <section className="mb-10">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl text-primary font-semibold mb-6">Menu</h2>
            <div className="space-y-6">
                {groupMenu(shop.menu).map((section) => (
                    <div key={section.category}>
                        <h3 className="text-[11px] font-bold tracking-[3px] uppercase text-stone-500 mb-3">
                            {section.category}
                        </h3>
                        <div className="space-y-3">
                            {section.items.map((item) => (
                                <div
                                    key={item.name}
                                    className={cn(
                                        "flex justify-between items-start bg-white border border-tertiary-fixed rounded-xl px-5 py-4 hover:border-secondary/40 transition-colors",
                                        item.is_available === false && "opacity-50",
                                    )}
                                >
                                    <div>
                                        <p className="font-bold text-primary">{item.name}</p>
                                        {item.description && (
                                            <p className="text-stone-500 text-sm mt-0.5">{item.description}</p>
                                        )}
                                        {item.is_available === false && (
                                            <p className="text-red-600 text-xs font-bold mt-1">Not available today</p>
                                        )}
                                    </div>
                                    {formatPrice(item.price) && (
                                        <span className="font-bold text-secondary ml-6 shrink-0">
                                            {formatPrice(item.price)}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ─── Reviews ─────────────────────────────────────────────────────────────────
const reviewDate = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function Reviews({ slug, reviews }: { slug: string; reviews: Review[] }) {
    return (
        <section id="reviews">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl text-primary font-semibold mb-6">
                Community Reviews
            </h2>
            {reviews.length === 0 && (
                <p className="text-stone-500 text-sm mb-6">No reviews yet. Be the first to share your visit.</p>
            )}
            <div className="space-y-4">
                {reviews.map((review) => (
                    <div key={review.id} className="bg-white border border-tertiary-fixed rounded-2xl p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0">
                                {initials(review.reviewer_name)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <span className="font-bold text-primary">{review.reviewer_name}</span>
                                    <span className="text-stone-400 text-xs">
                                        {reviewDate.format(new Date(review.created_at))}
                                    </span>
                                </div>
                                <div
                                    className="text-secondary font-bold text-sm my-1"
                                    aria-label={`${review.rating} out of 5`}
                                >
                                    {"★".repeat(review.rating)}
                                    {"☆".repeat(5 - review.rating)}
                                </div>
                                <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-line">
                                    {review.body}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <ReviewForm slug={slug} />
        </section>
    );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export function ShopDetailPage({ shop, reviews }: { shop: ShopDetail; reviews: Review[] }) {
    return (
        <div className="max-w-7xl mx-auto pt-28 pb-10 px-6 md:px-8">
            <BackButton />
            <ShopHero shop={shop} />
            <ShopInfoBar shop={shop} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <About shop={shop} />
                    <Menu shop={shop} />
                    <Reviews slug={shop.slug} reviews={reviews} />
                </div>

                <div>
                    <Amenities shop={shop} />
                    <OpeningHours shop={shop} />
                </div>
            </div>
        </div>
    );
}
