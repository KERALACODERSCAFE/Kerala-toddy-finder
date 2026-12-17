import Image from "next/image";
import Link from "next/link";
import type { ShopList } from "@/lib/api/types";
import { coverImage, formatRating } from "@/lib/format";

function RatingLabel({ shop, size }: { shop: ShopList; size: "sm" | "xs" }) {
    const rating = formatRating(shop);
    if (!rating) return null;
    return (
        <span className={`text-white font-bold flex items-center gap-1 mb-1 ${size === "sm" ? "text-sm" : "text-xs"}`}>
            <span className={`material-symbols-outlined text-[#ffb148] ${size === "sm" ? "text-[16px]" : "text-[14px]"}`}>
                star
            </span>
            {rating} ({shop.review_count})
        </span>
    );
}

function FeaturedLarge({ shop }: { shop: ShopList }) {
    const cover = coverImage(shop);
    return (
        <Link
            href={`/shops/${shop.slug}`}
            className="relative rounded-3xl overflow-hidden min-h-[400px] lg:min-h-[500px] group block"
        >
            <Image
                src={cover.src}
                alt={cover.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 w-full">
                <RatingLabel shop={shop} size="sm" />
                <h3 className="text-white text-3xl font-bold mb-1">{shop.name}</h3>
                <p className="text-white/80 mb-3">{shop.district.name}</p>
                <p className="text-white/60 text-sm flex items-center justify-between">
                    <span className="line-clamp-1 pr-4">{shop.tagline}</span>
                    <span className="material-symbols-outlined group-hover:translate-x-2 transition-transform">
                        arrow_forward
                    </span>
                </p>
            </div>
        </Link>
    );
}

function FeaturedSmall({ shop }: { shop: ShopList }) {
    const cover = coverImage(shop);
    return (
        <Link
            href={`/shops/${shop.slug}`}
            className="relative rounded-3xl overflow-hidden min-h-[240px] group block bg-stone-800"
        >
            <Image
                src={cover.src}
                alt={cover.alt}
                fill
                sizes="(max-width: 768px) 100vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
                <RatingLabel shop={shop} size="xs" />
                <h4 className="text-white text-lg font-bold">{shop.name}</h4>
                <div className="flex items-center justify-between">
                    <span className="text-white/60 text-[10px] font-bold uppercase tracking-wider">
                        {shop.district.name}
                    </span>
                    <span className="material-symbols-outlined text-white text-lg group-hover:translate-x-1 transition-transform">
                        arrow_forward
                    </span>
                </div>
            </div>
        </Link>
    );
}

export function FeaturedBest({ shops }: { shops: ShopList[] }) {
    const [first, ...rest] = shops;
    return (
        <section className="py-24 px-8 max-w-7xl mx-auto">
            <div className="mb-10">
                <h2 className="font-[family-name:var(--font-heading)] text-5xl font-semibold text-on-surface mb-3">
                    Featured <span className="text-primary">Best.</span>
                </h2>
                <p className="text-stone-500 font-medium">The highest-rated shops, as reviewed by visitors.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {first && <FeaturedLarge shop={first} />}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rest.slice(0, 3).map((shop) => (
                        <FeaturedSmall key={shop.slug} shop={shop} />
                    ))}

                    <Link
                        href="/explore"
                        className="bg-[#005a30] rounded-3xl p-8 flex flex-col justify-center items-center text-center hover:bg-[#004a28] transition-colors group min-h-[240px]"
                    >
                        <h4 className="text-white text-xl font-bold mb-2">Find your place.</h4>
                        <p className="text-white/80 text-sm leading-relaxed mb-6">Browse every shop on the map.</p>
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                            <span className="material-symbols-outlined text-[#005a30]">arrow_forward</span>
                        </div>
                    </Link>
                </div>
            </div>
        </section>
    );
}
