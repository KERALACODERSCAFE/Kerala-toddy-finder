import Link from "next/link";

export default function ShopNotFound() {
    return (
        <div className="max-w-7xl mx-auto py-32 px-8 text-center">
            <span className="material-symbols-outlined text-6xl text-stone-300 mb-4">storefront</span>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl text-primary font-semibold mb-3">
                Shop not found
            </h1>
            <p className="text-stone-500 mb-8">This shop does not exist or is not listed yet.</p>
            <Link
                href="/explore"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors"
            >
                <span className="material-symbols-outlined">map</span>
                Explore shops
            </Link>
        </div>
    );
}
