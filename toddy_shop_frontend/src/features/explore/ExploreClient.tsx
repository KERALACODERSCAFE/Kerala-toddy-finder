"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
    BadgeCheck,
    Car,
    Clock,
    CreditCard,
    MapPin,
    Sailboat,
    Search,
    ShowerHead,
    SlidersHorizontal,
    Smartphone,
    Sparkles,
    Star,
    Trees,
    Users,
    Wifi,
    Wind,
    X,
} from "lucide-react";
import { getReviews } from "@/lib/api/client";
import type { District, Review, ShopList } from "@/lib/api/types";
import { coordinates, coverImage, formatRating } from "@/lib/format";
import type { MapShop } from "./MapView";

const MapView = dynamic(() => import("@/features/explore/MapView"), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full bg-[#fcf9f8] flex items-center justify-center dark:bg-slate-900">
            <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-[#003e1c] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium tracking-wide animate-pulse">
                    Loading Toddy Shop Map...
                </p>
            </div>
        </div>
    ),
});

const AMENITY_ICONS: Record<string, React.ReactNode> = {
    parking: <Car className="w-4 h-4" />,
    wifi: <Wifi className="w-4 h-4" />,
    ac_room: <Wind className="w-4 h-4" />,
    outdoor_seating: <Trees className="w-4 h-4" />,
    family_room: <Users className="w-4 h-4" />,
    restrooms: <ShowerHead className="w-4 h-4" />,
    upi: <Smartphone className="w-4 h-4" />,
    card: <CreditCard className="w-4 h-4" />,
    backwater_view: <Sailboat className="w-4 h-4" />,
};

const RATING_FILTERS = [4.0, 4.5];

type Tab = "overview" | "reviews" | "recommended";

function matchesQuery(shop: ShopList, query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [shop.name, shop.address, shop.district.name].some((field) => field.toLowerCase().includes(q));
}

export default function ExploreClient({
    shops,
    districts,
    initialDistrict,
}: {
    shops: ShopList[];
    districts: District[];
    initialDistrict?: string;
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [activeCenter, setActiveCenter] = useState<[number, number] | null>(null);
    const [activeShopId, setActiveShopId] = useState<string | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchMessage, setSearchMessage] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>("overview");

    const [selectedRating, setSelectedRating] = useState<number | null>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(initialDistrict ?? null);
    const [hygieneOnly, setHygieneOnly] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const districtsWithShops = districts.filter((d) => d.shop_count > 0);
    const selectedDistrictName = districts.find((d) => d.slug === selectedDistrict)?.name;

    const filteredShops = shops.filter(
        (shop) =>
            matchesQuery(shop, searchQuery) &&
            (selectedRating === null || Number(shop.rating_avg) >= selectedRating) &&
            (selectedDistrict === null || shop.district.slug === selectedDistrict) &&
            (!hygieneOnly || shop.is_hygiene_verified),
    );

    const mapShops: MapShop[] = filteredShops.flatMap((shop) => {
        const position = coordinates(shop);
        return position ? [{ shop, position }] : [];
    });

    const suggestions = searchQuery
        ? shops.filter(
              (shop) => matchesQuery(shop, searchQuery) && shop.name.toLowerCase() !== searchQuery.toLowerCase(),
          )
        : [];

    const selectedShop = shops.find((s) => s.slug === activeShopId);

    const handleSelectShop = (shop: ShopList) => {
        setSearchQuery(shop.name);
        setActiveCenter(coordinates(shop));
        setActiveShopId(shop.slug);
        setShowSuggestions(false);
        setSearchMessage(null);
        setActiveTab("overview");
    };

    // Enter: open the first matching shop, otherwise move the map to the place typed.
    const handleSearchSubmit = async (queryText: string) => {
        if (!queryText.trim()) return;

        const matchedShop = shops.find((shop) => matchesQuery(shop, queryText));
        if (matchedShop) {
            handleSelectShop(matchedShop);
            return;
        }

        try {
            setIsSearching(true);
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
                    `${queryText}, Kerala`,
                )}&format=json&limit=1`,
            );
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
                setActiveCenter([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
                setSearchMessage(`No listed shop matches "${queryText}". Showing the area on the map.`);
            } else {
                setSearchMessage(`Nothing found for "${queryText}".`);
            }
        } catch {
            setSearchMessage("Location search is unavailable right now.");
        } finally {
            setIsSearching(false);
            setShowSuggestions(false);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery("");
        setActiveShopId(null);
        setActiveCenter(null);
        setShowSuggestions(false);
        setSearchMessage(null);
    };

    return (
        <div className="absolute inset-0 z-0">
            {/* MAP */}
            <MapView
                shops={mapShops}
                activeCenter={activeCenter}
                activeShopId={activeShopId}
                onMarkerClick={(slug) => {
                    const shop = shops.find((s) => s.slug === slug);
                    if (shop) handleSelectShop(shop);
                }}
                onLocateMe={(coords: [number, number]) => {
                    setActiveCenter(coords);
                    setActiveShopId(null);
                }}
            />

            {/* FLOATING CONTROLS */}
            <div className="absolute max-w-[1440px] mx-auto inset-x-0 top-0 bottom-0 z-[1000] pointer-events-none p-4 flex flex-col gap-4 items-start justify-between">
                {/* SEARCH BAR */}
                <div className="absolute top-[96px] left-0 right-0 z-[1000] pointer-events-none">
                    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex justify-start">
                        <div className="bg-white/95 text-[#111111] rounded-lg p-[8px_8px] h-[56px] w-full sm:w-[500px] pointer-events-auto flex flex-row items-center shadow-lg">
                            <Search
                                className={`w-5 h-5 text-[#003e1c] shrink-0 ${isSearching ? "animate-pulse" : ""}`}
                            />

                            <input
                                type="text"
                                aria-label="Search shops or places"
                                placeholder={isSearching ? "Finding location..." : "Search shops, places or districts..."}
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(true);
                                    setSearchMessage(null);
                                    setActiveShopId(null);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        handleSearchSubmit(searchQuery);
                                    }
                                }}
                                className="bg-transparent border-none outline-none flex-1 text-sm px-3 text-[#111111] placeholder-slate-400 w-full"
                            />

                            {searchQuery && (
                                <button
                                    onClick={handleClearSearch}
                                    aria-label="Clear search"
                                    className="p-1 mr-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`p-2.5 rounded-xl transition-all duration-200 shrink-0 flex items-center justify-center cursor-pointer ${
                                    showFilters
                                        ? "bg-amber-600 text-white shadow-lg shadow-amber-600/20"
                                        : "bg-[#003e1c] hover:bg-[#002e14] text-white"
                                }`}
                                title="Filters"
                                aria-label="Filters"
                            >
                                <SlidersHorizontal className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* SUGGESTIONS */}
                    {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute left-0 right-0 mt-2 z-[2000] pointer-events-none">
                            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex justify-start">
                                <div className="w-full sm:w-[500px] pointer-events-auto">
                                    <div className="bg-white/95 rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-64 overflow-y-auto">
                                        {suggestions.map((shop) => (
                                            <button
                                                key={shop.slug}
                                                onClick={() => handleSelectShop(shop)}
                                                className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between border-b border-slate-50 last:border-0"
                                            >
                                                <div className="flex items-start gap-2.5">
                                                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-sm text-slate-800">{shop.name}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">
                                                            {shop.address}, {shop.district.name}
                                                        </p>
                                                    </div>
                                                </div>
                                                {formatRating(shop) && (
                                                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-0.5 shrink-0">
                                                        ★ {formatRating(shop)}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {searchMessage && !showSuggestions && (
                        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 mt-2">
                            <p className="w-full sm:w-[500px] pointer-events-auto bg-white/95 rounded-lg shadow px-4 py-2 text-xs text-slate-600">
                                {searchMessage}
                            </p>
                        </div>
                    )}
                </div>

                {/* FILTER PANEL */}
                <div className="absolute top-[160px] left-4 flex-col gap-3 w-full md:w-[320px] pointer-events-auto shrink-0 z-[1001] hidden md:flex">
                    {(selectedRating || selectedDistrict || hygieneOnly) && (
                        <div className="flex flex-wrap gap-2">
                            {selectedRating && (
                                <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                                    ★ {selectedRating}+ Rating
                                    <button onClick={() => setSelectedRating(null)} aria-label="Remove rating filter">
                                        <X className="w-3.5 h-3.5 hover:text-red-500" />
                                    </button>
                                </span>
                            )}
                            {selectedDistrict && (
                                <span className="text-xs font-semibold bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full border border-amber-100 flex items-center gap-1">
                                    {selectedDistrictName ?? selectedDistrict}
                                    <button onClick={() => setSelectedDistrict(null)} aria-label="Remove district filter">
                                        <X className="w-3.5 h-3.5 hover:text-red-500" />
                                    </button>
                                </span>
                            )}
                            {hygieneOnly && (
                                <span className="text-xs font-semibold bg-green-50 text-green-800 px-2.5 py-1 rounded-full border border-green-100 flex items-center gap-1">
                                    Hygiene verified
                                    <button onClick={() => setHygieneOnly(false)} aria-label="Remove hygiene filter">
                                        <X className="w-3.5 h-3.5 hover:text-red-500" />
                                    </button>
                                </span>
                            )}
                        </div>
                    )}

                    {showFilters && (
                        <div className="p-4 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                                    <Sparkles className="w-4 h-4 text-amber-600" />
                                    Filter Options
                                </h3>
                                <button
                                    onClick={() => setShowFilters(false)}
                                    aria-label="Close filters"
                                    className="text-slate-400 hover:text-slate-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-500">Minimum Rating</span>
                                <div className="flex gap-2">
                                    {RATING_FILTERS.map((rating) => (
                                        <button
                                            key={rating}
                                            onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                                            className={`flex-1 text-xs py-1.5 rounded-lg border transition-all font-bold ${
                                                selectedRating === rating
                                                    ? "bg-[#003e1c] border-[#003e1c] text-white"
                                                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                                            }`}
                                        >
                                            ★ {rating.toFixed(1)}+
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-500">District</span>
                                <div className="flex flex-wrap gap-2">
                                    {districtsWithShops.map((district) => (
                                        <button
                                            key={district.slug}
                                            onClick={() =>
                                                setSelectedDistrict(
                                                    selectedDistrict === district.slug ? null : district.slug,
                                                )
                                            }
                                            className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-semibold ${
                                                selectedDistrict === district.slug
                                                    ? "bg-[#003e1c] border-[#003e1c] text-white"
                                                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                                            }`}
                                        >
                                            {district.name} ({district.shop_count})
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={hygieneOnly}
                                    onChange={(e) => setHygieneOnly(e.target.checked)}
                                    className="accent-[#003e1c]"
                                />
                                Hygiene verified only
                            </label>
                        </div>
                    )}
                </div>

                {/* BOTTOM DETAIL CARD */}
                {selectedShop && (
                    <ShopPanel
                        key={selectedShop.slug}
                        shop={selectedShop}
                        allShops={shops}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                        onClose={() => setActiveShopId(null)}
                        onSelectShop={handleSelectShop}
                    />
                )}
            </div>
        </div>
    );
}

function ShopPanel({
    shop,
    allShops,
    activeTab,
    onTabChange,
    onClose,
    onSelectShop,
}: {
    shop: ShopList;
    allShops: ShopList[];
    activeTab: Tab;
    onTabChange: (tab: Tab) => void;
    onClose: () => void;
    onSelectShop: (shop: ShopList) => void;
}) {
    const cover = coverImage(shop);
    const rating = formatRating(shop);

    const recommended = useMemo(() => {
        const others = allShops.filter((s) => s.slug !== shop.slug);
        const sameDistrict = others.filter((s) => s.district.slug === shop.district.slug);
        return (sameDistrict.length > 0 ? sameDistrict : others).slice(0, 2);
    }, [allShops, shop]);

    return (
        <div className="absolute left-0 right-0 top-[170px] bottom-4 z-[1002] pointer-events-none px-3 md:fixed md:top-auto md:bottom-4 md:px-4">
            <div className="mx-auto w-full max-w-[1440px] h-full md:h-auto pointer-events-auto overflow-y-auto md:overflow-visible rounded-[18px]">
                <div className=" grid grid-cols-1 gap-3 md:max-h-[380px] md:overflow-y-auto xl:grid-cols-[0.75fr_1fr] xl:max-h-none xl:overflow-visible ">
                    {/* LEFT CARD */}
                    <div className=" bg-white rounded-[18px] sm:rounded-[22px] shadow-2xl border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-[48%_52%] md:min-h-[230px] xl:h-[270px]">
                        {/* IMAGE */}
                        <div className=" relative h-[180px] sm:h-[220px] md:h-full bg-slate-100 overflow-hidden">
                            <Image
                                src={cover.src}
                                alt={cover.alt}
                                fill
                                sizes="(max-width: 768px) 100vw, 400px"
                                className="object-cover"
                            />
                            <div className="absolute top-3 left-3 bg-black/55 text-white px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1">
                                <Star className="w-3 h-3 fill-white text-white" />
                                {rating ? (
                                    <>
                                        <span>{rating}</span>
                                        <span className="text-white/75">({shop.review_count})</span>
                                    </>
                                ) : (
                                    <span>New</span>
                                )}
                            </div>
                        </div>

                        {/* LEFT CONTENT */}
                        <div className="p-4 sm:p-5 flex flex-col justify-between gap-3">
                            <div>
                                <div className="min-w-0">
                                    <h2 className="text-[26px] sm:text-[30px] md:text-[28px] font-semibold text-black leading-none truncate">
                                        {shop.name}
                                    </h2>
                                    <p className="text-[#006A4E] leading-[1.25] font-semibold text-[15px] mt-2">
                                        {shop.district.name}
                                    </p>
                                </div>

                                <div className="flex items-start gap-1.5 mt-3">
                                    <MapPin className="w-3.5 h-3.5 text-[#006A4E] shrink-0 mt-0.5" />
                                    <p className="text-[12px] text-[#666666] leading-snug line-clamp-1">{shop.address}</p>
                                </div>

                                <div className="flex flex-wrap gap-2 mt-3">
                                    <span
                                        className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${
                                            shop.is_open_now ? "text-green-800 bg-green-50" : "text-red-700 bg-red-50"
                                        }`}
                                    >
                                        {shop.is_open_now ? "Open now" : "Closed now"}
                                    </span>
                                    {shop.is_hygiene_verified && (
                                        <span className="text-[10px] font-medium text-[#002F23] bg-[#F5FFFC] px-2.5 py-1 rounded-full">
                                            Hygiene verified
                                        </span>
                                    )}
                                </div>

                                {shop.tagline && (
                                    <p className="text-[12px] text-[#666666] mt-3 leading-normal line-clamp-3">
                                        {shop.tagline}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <Link
                                    href={`/shops/${shop.slug}`}
                                    className="h-9 rounded-[8px] border-[1px] border-[#006A4E] text-[#006A4E] hover:bg-[#F5FFFC] transition-colors text-[11px] font-semibold flex items-center justify-center"
                                >
                                    View Details
                                </Link>
                                <Link
                                    href={`/shops/${shop.slug}#write-review`}
                                    className="h-9 rounded-[8px] border-[1px] border-[#006A4E] text-[#006A4E] hover:bg-[#F5FFFC] transition-colors text-[11px] font-semibold flex items-center justify-center"
                                >
                                    Write a review
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT CARD */}
                    <div className=" bg-white rounded-[18px] sm:rounded-[22px] shadow-2xl border border-slate-100 overflow-hidden xl:h-[270px]">
                        {/* TABS */}
                        <div className="flex items-center justify-between px-4 sm:px-5 border-b border-slate-100 h-11">
                            <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar">
                                {(["overview", "reviews", "recommended"] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => onTabChange(tab)}
                                        className={`h-11 whitespace-nowrap text-[12px] sm:text-[13px] font-semibold transition-all border-b-2 ${
                                            activeTab === tab
                                                ? "text-[#111111] border-[#006A4E]"
                                                : "text-[#777777] border-transparent hover:text-[#111111]"
                                        }`}
                                    >
                                        {tab === "overview" && "Overview"}
                                        {tab === "reviews" && "Reviews"}
                                        {tab === "recommended" && "Nearby picks"}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close"
                                className="ml-3 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* TAB CONTENT */}
                        <div className="p-4 sm:p-5 xl:h-[225px] overflow-y-auto">
                            {activeTab === "overview" && (
                                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.75fr] gap-5 h-full">
                                    <div className="rounded-[14px] border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 content-start">
                                        <InfoItem
                                            icon={<MapPin className="w-4 h-4" />}
                                            label="Address"
                                            value={`${shop.address}, ${shop.district.name}`}
                                        />
                                        <InfoItem
                                            icon={<Clock className="w-4 h-4" />}
                                            label="Status"
                                            value={shop.is_open_now ? "Open now" : "Closed now"}
                                            extra="Full hours on the shop page"
                                        />
                                        <InfoItem
                                            icon={<BadgeCheck className="w-4 h-4" />}
                                            label="Hygiene"
                                            value={shop.is_hygiene_verified ? "Verified" : "Not yet verified"}
                                        />
                                        <InfoItem
                                            icon={<Star className="w-4 h-4" />}
                                            label="Rating"
                                            value={rating ? `${rating} from ${shop.review_count} reviews` : "No reviews yet"}
                                        />
                                    </div>

                                    <div className="lg:border-l lg:border-slate-200 lg:pl-5">
                                        <h4 className="text-[11px] font-semibold text-[#777777] mb-3">Amenities</h4>
                                        {shop.amenities.length > 0 ? (
                                            <div className="grid grid-cols-3 gap-2">
                                                {shop.amenities.map((amenity) => (
                                                    <FeatureBox
                                                        key={amenity.code}
                                                        label={amenity.label}
                                                        icon={AMENITY_ICONS[amenity.code] ?? <Sparkles className="w-4 h-4" />}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-[12px] text-slate-400">Not listed yet.</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === "reviews" && <ReviewsTab shop={shop} />}

                            {activeTab === "recommended" && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {recommended.length === 0 && (
                                        <p className="text-[12px] text-slate-400">No other shops listed yet.</p>
                                    )}
                                    {recommended.map((other) => {
                                        const otherCover = coverImage(other);
                                        return (
                                            <button
                                                key={other.slug}
                                                onClick={() => onSelectShop(other)}
                                                className="border border-slate-100 rounded-[14px] p-3 flex gap-3 text-left hover:shadow-md transition-all"
                                            >
                                                <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                                                    <Image
                                                        src={otherCover.src}
                                                        alt={otherCover.alt}
                                                        fill
                                                        sizes="64px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h5 className="font-semibold text-sm text-slate-900 truncate">
                                                        {other.name}
                                                    </h5>
                                                    <p className="text-[11px] text-slate-500 mt-1 truncate">
                                                        {other.address}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="text-[10px] bg-[#F5FFFC] text-[#006A4E] px-2 py-1 rounded-full">
                                                            {other.district.name}
                                                        </span>
                                                        {formatRating(other) && (
                                                            <span className="text-[11px] font-bold text-amber-500">
                                                                ★ {formatRating(other)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ReviewsTab({ shop }: { shop: ShopList }) {
    const [reviews, setReviews] = useState<Review[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getReviews(shop.slug)
            .then((page) => {
                if (!cancelled) setReviews(page.results);
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
        };
    }, [shop.slug]);

    return (
        <div className="rounded-[14px] border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-sm text-slate-800">Visitor Reviews</h4>
                <Link
                    href={`/shops/${shop.slug}#reviews`}
                    className="text-xs font-semibold text-[#006A4E] hover:underline"
                >
                    See All ({shop.review_count})
                </Link>
            </div>

            {failed && <p className="text-[12px] text-slate-400">Reviews could not be loaded.</p>}
            {!failed && reviews === null && <p className="text-[12px] text-slate-400">Loading reviews…</p>}
            {reviews?.length === 0 && <p className="text-[12px] text-slate-400">No reviews yet.</p>}

            {reviews && reviews.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reviews.slice(0, 4).map((review) => (
                        <ReviewCard
                            key={review.id}
                            name={review.reviewer_name}
                            rating={review.rating.toFixed(1)}
                            text={review.body}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function InfoItem({
    icon,
    label,
    value,
    extra,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    extra?: string;
}) {
    return (
        <div className="flex items-start gap-2.5 min-w-0">
            <div className="text-[#006A4E] shrink-0 mt-0.5">{icon}</div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#006A4E] leading-none">{label}</p>
                <p className="text-[12px] text-[#777777] mt-1 leading-snug line-clamp-2">{value}</p>
                {extra && <p className="text-[11px] text-[#006A4E] font-semibold mt-1">{extra}</p>}
            </div>
        </div>
    );
}

function FeatureBox({ icon, label }: { icon: React.ReactNode; label: string }) {
    return (
        <div className="min-h-[50px] rounded-[10px] bg-[#F5FFFC] flex flex-col items-center justify-center gap-1 px-2 text-center">
            <div className="text-[#006A4E]">{icon}</div>
            <span className="text-[8px] sm:text-[9px] font-medium text-[#006A4E] leading-tight">{label}</span>
        </div>
    );
}

function ReviewCard({ name, rating, text }: { name: string; rating: string; text: string }) {
    return (
        <div className="p-3 rounded-xl border border-slate-100 bg-slate-50">
            <div className="flex items-center justify-between">
                <span className="font-semibold text-xs">{name}</span>
                <span className="text-xs text-amber-500 font-bold">★ {rating}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed line-clamp-3">{text}</p>
        </div>
    );
}
