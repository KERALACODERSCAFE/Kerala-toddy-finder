import { HeroSection } from "@/features/home/components/HeroSection";
import { DistrictExplorer } from "@/features/home/components/DistrictExplorer";
import { FeaturedBest } from "@/features/home/components/FeaturedBest";
import { InteractiveMapSection } from "@/features/home/components/InteractiveMapSection";
import { getDistricts, getShops } from "@/lib/api/client";

export default async function Home() {
    // The home page still renders if the API is unavailable; sections just show less.
    const [districts, featured] = await Promise.all([
        getDistricts().catch(() => []),
        getShops({ ordering: "-rating_avg", page_size: 4 })
            .then((page) => page.results)
            .catch(() => []),
    ]);

    return (
        <>
            <HeroSection />
            <DistrictExplorer districts={districts} />
            <FeaturedBest shops={featured} />
            <InteractiveMapSection />
        </>
    );
}
