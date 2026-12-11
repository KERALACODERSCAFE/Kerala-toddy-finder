import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getReviews, getShop } from "@/lib/api/client";
import { ShopDetailPage } from "@/features/shops/components/ShopDetailPage";

type Props = { params: Promise<{ slug: string }> };

// generateMetadata and the page both need the shop; fetch it once per request.
const loadShop = cache(getShop);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const shop = await loadShop(slug);
    if (!shop) return { title: "Shop not found | Shaap" };
    return {
        title: `${shop.name} — ${shop.district.name} | Shaap`,
        description: shop.tagline || undefined,
    };
}

export default async function ShopDetailRoute({ params }: Props) {
    const { slug } = await params;
    const [shop, reviews] = await Promise.all([loadShop(slug), getReviews(slug).catch(() => null)]);
    if (!shop) notFound();

    return <ShopDetailPage shop={shop} reviews={reviews?.results ?? []} />;
}
