import type { Metadata } from "next";
import ExploreClient from "@/features/explore/ExploreClient";
import { getDistricts, getShops } from "@/lib/api/client";

export const metadata: Metadata = {
    title: "Explore Shops | Toddy Finder",
    description: "Find toddy shops near you on an interactive map.",
};

type Props = { searchParams: Promise<{ district?: string | string[] }> };

export default async function ExplorePage({ searchParams }: Props) {
    const { district } = await searchParams;
    // The map shows every published shop at once (the API caps a page at 100).
    const [shops, districts] = await Promise.all([
        getShops({ page_size: 100 })
            .then((page) => page.results)
            .catch(() => []),
        getDistricts().catch(() => []),
    ]);

    return (
        <main className="relative h-screen w-full overflow-hidden">
            <ExploreClient
                shops={shops}
                districts={districts}
                initialDistrict={typeof district === "string" ? district : undefined}
            />
        </main>
    );
}
