
"use client";

import Image from "next/image";
import Link from "next/link";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useRouter, usePathname } from "next/navigation";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
    useSpring,
    useMotionValue,
} from "framer-motion";

import { getProductUrl } from "@/utils/productUrl";
import { useCart } from "@/app/context/CartContext";
import useProducts from "@/hooks/useProducts";
import { get, post } from "@/lib/api";

import "./products-details.css";

/* =========================================================
   HELPERS
========================================================= */

const FALLBACK_IMAGE = "/logo.jpeg";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

function getImageUrl(image) {
    if (!image) return null;

    if (typeof image === "string") return image;

    return (
        image.url ||
        image.image_url ||
        image.src ||
        image.path ||
        null
    );
}

function normalizeProduct(item) {
    if (!item) return null;

    const category =
        typeof item.category === "object"
            ? item.category?.name || ""
            : item.category || item.categories?.name || "";

    const categorySlug =
        typeof item.category === "object"
            ? item.category?.slug || ""
            : item.category_slug ||
            item.categories?.slug ||
            category.toLowerCase().replace(/\s+/g, "-");

    const images = [
        item.image_url,
        item.image,
        ...(Array.isArray(item.images) ? item.images : []),
    ]
        .map(getImageUrl)
        .filter(Boolean);

    const variants = Array.isArray(item.product_variants)
        ? item.product_variants
            .filter(
                (variant) =>
                    variant &&
                    variant.is_active !== false
            )
            .map((variant) => ({
                ...variant,
                id: variant.id,
                label: String(variant.label || "").trim(),
                price: Number(variant.price || 0),
                oldPrice: Number(
                    variant.old_price ??
                    variant.oldPrice ??
                    0
                ),
                stockQuantity: Number(
                    variant.stock_quantity ??
                    variant.stockQuantity ??
                    0
                ),
                sortOrder: Number(variant.sort_order || 0),
            }))
            .filter((variant) => variant.id && variant.label)
            .sort(
                (a, b) =>
                    a.sortOrder - b.sortOrder ||
                    a.price - b.price
            )
        : [];

    // Product information saved through the admin portal
    const savedDetails =
        item.product_details ||
        item.productDetails ||
        {};

    const nutritionSource =
        savedDetails.nutrition ||
        item.nutrition ||
        {};

    const nutrition = Object.fromEntries(
        Object.entries(
            nutritionSource &&
                typeof nutritionSource === "object" &&
                !Array.isArray(nutritionSource)
                ? nutritionSource
                : {}
        ).filter(
            ([, value]) =>
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
        )
    );

    const ingredientsSource =
        savedDetails.ingredients ?? item.ingredients;

    const ingredients = Array.isArray(ingredientsSource)
        ? ingredientsSource.filter(
            (value) =>
                value !== null &&
                value !== undefined &&
                String(
                    typeof value === "object"
                        ? value.name || ""
                        : value
                ).trim() !== ""
        )
        : [];

    const allergensSource = savedDetails.allergens;

    const allergens = Array.isArray(allergensSource)
        ? allergensSource.filter(
            (value) =>
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
        )
        : [];

    const additionalDetails = [
        ["Shelf life", savedDetails.shelfLife],
        ["Storage instructions", savedDetails.storageInstructions],
        ["Origin", savedDetails.origin],
        ["Dietary information", savedDetails.dietaryInfo],
        ["Manufacturing details", savedDetails.manufacturingDetails],
        ["Net quantity", savedDetails.netQuantity],
    ].filter(
        ([, value]) =>
            value !== null &&
            value !== undefined &&
            String(value).trim() !== ""
    );

return {
    ...item,
    id: item.id,
    slug: item.slug || "",
    name: item.name || item.title || "",

    description:
        item.short_description ||
        item.description ||
        "",

    longDescription:
        item.long_description ||
        item.longDescription ||
        item.description ||
        "",

    category,
    categorySlug,

    price: Number(item.price || 0),

    oldPrice: Number(
        item.old_price ?? item.oldPrice ?? 0
    ),

    unit:
        item.unit ||
        item.weight ||
        item.pack_size ||
        "",

    images: [
        ...new Set(
            images.length ? images : [FALLBACK_IMAGE]
        ),
    ],

    rating: Number(item.rating || 0),

    reviewCount: Number(
        item.review_count ||
        item.reviewCount ||
        0
    ),

    stockQuantity: Number(
        item.stock_quantity ??
        item.stockQuantity ??
        0
    ),

    variants,
    badge: item.badge || "",

    // Product information saved through the admin portal
    ingredients: (() => {
        const source =
            item.product_details?.ingredients ??
            item.productDetails?.ingredients ??
            item.ingredients;

        return Array.isArray(source)
            ? source.filter(
                (value) =>
                    value !== null &&
                    value !== undefined &&
                    String(
                        typeof value === "object"
                            ? value.name || ""
                            : value
                    ).trim() !== ""
            )
            : [];
    })(),

    allergens: (() => {
        const source =
            item.product_details?.allergens ??
            item.productDetails?.allergens ??
            item.allergens;

        return Array.isArray(source)
            ? source.filter(
                (value) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
            )
            : [];
    })(),

    nutrition: (() => {
        const source =
            item.product_details?.nutrition ??
            item.productDetails?.nutrition ??
            item.nutrition;

        if (
            !source ||
            typeof source !== "object" ||
            Array.isArray(source)
        ) {
            return null;
        }

        const cleaned = Object.fromEntries(
            Object.entries(source).filter(
                ([, value]) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
            )
        );

        return Object.keys(cleaned).length > 0
            ? cleaned
            : null;
    })(),

    additionalDetails: (() => {
        const details =
            item.product_details ||
            item.productDetails ||
            {};

        return [
            ["Shelf life", details.shelfLife ?? details.shelf_life],
            [
                "Storage instructions",
                details.storageInstructions ??
                    details.storage_instructions,
            ],
            ["Origin", details.origin],
            [
                "Dietary information",
                details.dietaryInfo ?? details.dietary_info,
            ],
            [
                "Manufacturing details",
                details.manufacturingDetails ??
                    details.manufacturing_details,
            ],
            [
                "Net quantity",
                details.netQuantity ?? details.net_quantity,
            ],
        ].filter(
            ([, value]) =>
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
        );
    })(),
};
}

/* =========================================================
   PRODUCT DETAILS CONTENT
========================================================= */

export default function ProductDetailsContent({
    slug,
    canonicalRoute = false,
}) {
    const router = useRouter();
    const pathname = usePathname();

    const heroRef = useRef(null);

    const shouldReduceMotion = useReducedMotion();

    const { addToCart } = useCart();

    const {
        product: apiProduct,
        products: apiProducts,
        pairings,
        loading,
        error,
        fetchProduct,
        fetchProducts,
        fetchProductPairings,
    } = useProducts();

    /* =====================================================
       GLOBAL PAGE SCROLL
    ===================================================== */

    const { scrollYProgress } = useScroll();

    const springConfig = {
        stiffness: 65,
        damping: 24,
        mass: 0.5,
    };

    /* =====================================================
       PRODUCT IMAGE PARALLAX
       Uses global scroll progress.
    ===================================================== */

    const rawProductImageY = useTransform(
        scrollYProgress,
        [0, 0.32],
        [0, -42]
    );

    const productImageY = useSpring(
        rawProductImageY,
        {
            stiffness: 75,
            damping: 25,
            mass: 0.45,
        }
    );

    const rawProductImageScale = useTransform(
        scrollYProgress,
        [0, 0.32],
        [1, 1.035]
    );

    const productImageScale = useSpring(
        rawProductImageScale,
        {
            stiffness: 65,
            damping: 25,
            mass: 0.5,
        }
    );

    /* =====================================================
       BACKGROUND PARALLAX
    ===================================================== */

    const rawPageBackgroundY = useTransform(
        scrollYProgress,
        [0, 1],
        [0, -230]
    );

    const pageBackgroundY = useSpring(
        rawPageBackgroundY,
        springConfig
    );

    const rawPageAmbientY = useTransform(
        scrollYProgress,
        [0, 1],
        [0, 155]
    );

    const pageAmbientY = useSpring(
        rawPageAmbientY,
        springConfig
    );

    /* =====================================================
       HERO SCENE PARALLAX
    ===================================================== */

    const rawSceneY = useTransform(
        scrollYProgress,
        [0, 0.32],
        [0, -72]
    );

    const sceneY = useSpring(rawSceneY, springConfig);

    const rawSceneScale = useTransform(
        scrollYProgress,
        [0, 0.32],
        [1, 1.09]
    );

    const sceneScale = useSpring(
        rawSceneScale,
        springConfig
    );

    const rawSceneRotate = useTransform(
        scrollYProgress,
        [0, 0.32],
        [0, -2.5]
    );

    const sceneRotate = useSpring(
        rawSceneRotate,
        springConfig
    );

    /* =====================================================
       ORBIT PARALLAX
    ===================================================== */

    const rawOrbitY = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, 76]
    );

    const orbitY = useSpring(
        rawOrbitY,
        springConfig
    );

    const rawReverseOrbitY = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, -64]
    );

    const reverseOrbitY = useSpring(
        rawReverseOrbitY,
        springConfig
    );

    /* =====================================================
       FLOATING ELEMENTS
    ===================================================== */

    const rawFloatOneY = useTransform(
        scrollYProgress,
        [0, 0.35],
        [0, -58]
    );

    const floatOneY = useSpring(
        rawFloatOneY,
        springConfig
    );

    const rawFloatTwoY = useTransform(
        scrollYProgress,
        [0, 0.35],
        [0, 48]
    );

    const floatTwoY = useSpring(
        rawFloatTwoY,
        springConfig
    );

    const rawFloatThreeY = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, -38]
    );

    const floatThreeY = useSpring(
        rawFloatThreeY,
        springConfig
    );

    const rawFloatFourY = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, 44]
    );

    const floatFourY = useSpring(
        rawFloatFourY,
        springConfig
    );

    const rawFloatRotateOne = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, 44]
    );

    const floatRotateOne = useSpring(
        rawFloatRotateOne,
        springConfig
    );

    const rawFloatRotateTwo = useTransform(
        scrollYProgress,
        [0, 0.4],
        [0, -38]
    );

    const floatRotateTwo = useSpring(
        rawFloatRotateTwo,
        springConfig
    );

    /* =====================================================
       STORY PARALLAX
    ===================================================== */

    const storyProgress = useTransform(
        scrollYProgress,
        [0.1, 0.52],
        [0, 1]
    );

    const rawStoryY = useTransform(
        storyProgress,
        [0, 1],
        [62, -62]
    );

    const storyY = useSpring(
        rawStoryY,
        springConfig
    );

    const rawStoryContentY = useTransform(
        storyProgress,
        [0, 1],
        [32, -30]
    );

    const storyContentY = useSpring(
        rawStoryContentY,
        springConfig
    );

    /* =====================================================
       SECTION PARALLAX
    ===================================================== */

    const detailsProgress = useTransform(
        scrollYProgress,
        [0.12, 0.55],
        [0, 1]
    );

    const pairingProgress = useTransform(
        scrollYProgress,
        [0.28, 0.76],
        [0, 1]
    );

    const reviewsProgress = useTransform(
        scrollYProgress,
        [0.42, 0.96],
        [0, 1]
    );

    const rawDetailsSectionY = useTransform(
        detailsProgress,
        [0, 1],
        [34, -34]
    );

    const rawPairingSectionY = useTransform(
        pairingProgress,
        [0, 1],
        [42, -42]
    );

    const rawReviewsSectionY = useTransform(
        reviewsProgress,
        [0, 1],
        [30, -30]
    );

    const sectionSpringConfig = {
        stiffness: 70,
        damping: 26,
        mass: 0.45,
    };

    const detailsParallaxY = useSpring(
        rawDetailsSectionY,
        sectionSpringConfig
    );

    const pairingParallaxY = useSpring(
        rawPairingSectionY,
        sectionSpringConfig
    );

    const reviewsParallaxY = useSpring(
        rawReviewsSectionY,
        sectionSpringConfig
    );

    /* =====================================================
       IMAGE 3D MOUSE INTERACTION
    ===================================================== */

    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);

    const rawRotateY = useTransform(
        pointerX,
        [-0.5, 0.5],
        [5, -5]
    );

    const rawRotateX = useTransform(
        pointerY,
        [-0.5, 0.5],
        [-4, 4]
    );

    const tiltY = useSpring(rawRotateY, {
        stiffness: 85,
        damping: 20,
        mass: 0.4,
    });

    const tiltX = useSpring(rawRotateX, {
        stiffness: 85,
        damping: 20,
        mass: 0.4,
    });

    const handleImagePointerMove = useCallback(
        (event) => {
            if (
                shouldReduceMotion ||
                event.pointerType !== "mouse"
            ) {
                return;
            }

            const rect =
                event.currentTarget.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            pointerX.set(
                (event.clientX - rect.left) /
                rect.width -
                0.5
            );

            pointerY.set(
                (event.clientY - rect.top) /
                rect.height -
                0.5
            );
        },
        [
            shouldReduceMotion,
            pointerX,
            pointerY,
        ]
    );

    const handleImagePointerLeave = useCallback(() => {
        pointerX.set(0);
        pointerY.set(0);
    }, [pointerX, pointerY]);

    /* =====================================================
       STATE
    ===================================================== */

    const [activeImage, setActiveImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariantId, setSelectedVariantId] =
        useState(null);

    const [activeInfoTab, setActiveInfoTab] =
        useState("nutrition");

    const [selectedPlan, setSelectedPlan] =
        useState("one-time");

    const [isAdding, setIsAdding] = useState(false);

    const [reviewRating, setReviewRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState("");
    const [reviewComment, setReviewComment] = useState("");
    const [userReviews, setUserReviews] = useState([]);

    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewSubmitting, setReviewSubmitting] =
        useState(false);

    const [reviewError, setReviewError] = useState("");
    const [reviewSuccess, setReviewSuccess] = useState("");

    const [reviewSummary, setReviewSummary] = useState(null);

    const [pairingIndex, setPairingIndex] = useState(0);

    /* =====================================================
       FETCH PRODUCT
    ===================================================== */

    useEffect(() => {
        if (!slug) return;

        let active = true;

        const loadProduct = async () => {
            try {
                await fetchProduct(slug);
            } catch (requestError) {
                if (active) {
                    console.error(
                        "Failed to load product:",
                        requestError
                    );
                }
            }
        };

        loadProduct();

        return () => {
            active = false;
        };
    }, [slug, fetchProduct]);

    const product = useMemo(
        () => normalizeProduct(apiProduct),
        [apiProduct]
    );

    useEffect(() => {
        if (!product) return;

        if (product.nutrition) {
            setActiveInfoTab("nutrition");
        } else if (
            product.ingredients.length > 0 ||
            product.allergens.length > 0
        ) {
            setActiveInfoTab("ingredients");
        } else if (
            product.longDescription ||
            product.additionalDetails.length > 0
        ) {
            setActiveInfoTab("description");
        }
    }, [product?.id]);

    /* =====================================================
       RESET PRODUCT-SPECIFIC STATE
    ===================================================== */

    useEffect(() => {
        setActiveImage(0);
        setQuantity(1);
        setSelectedVariantId(null);
        setPairingIndex(0);
        setUserReviews([]);
        setReviewSummary(null);
        setReviewError("");
        setReviewSuccess("");
    }, [slug]);

    /* =====================================================
       CANONICAL PRODUCT URL
    ===================================================== */

    useEffect(() => {
        if (!canonicalRoute || !product?.product_code) {
            return;
        }

        const canonicalUrl = getProductUrl(product);
        const currentPath = pathname.replace(/\/+$/, "");

        if (canonicalUrl !== currentPath) {
            router.replace(canonicalUrl);
        }
    }, [
        canonicalRoute,
        product,
        pathname,
        router,
    ]);

    /* =====================================================
       REVIEWS
    ===================================================== */

    useEffect(() => {
        if (!product?.id) return;

        let active = true;

        const loadReviews = async () => {
            try {
                setReviewLoading(true);
                setReviewError("");

                const response = await get(
                    `/reviews/product/${product.id}`
                );

                if (!active) return;

                setUserReviews(
                    Array.isArray(response?.reviews)
                        ? response.reviews
                        : []
                );

                setReviewSummary({
                    rating: Number(response?.rating) || 0,
                    reviewCount:
                        Number(response?.reviewCount) || 0,
                    hasCustomerReviews: Boolean(
                        response?.hasCustomerReviews
                    ),
                });
            } catch (requestError) {
                if (!active) return;

                console.error(
                    "Failed to load customer reviews:",
                    requestError
                );

                setReviewError(
                    "Unable to load reviews. Please refresh the page."
                );
            } finally {
                if (active) {
                    setReviewLoading(false);
                }
            }
        };

        loadReviews();

        return () => {
            active = false;
        };
    }, [product?.id]);

    /* =====================================================
       SELECTED VARIANT AND PRICE
    ===================================================== */

    const availableVariants = product?.variants || [];

    const selectedVariant =
        availableVariants.find(
            (variant) =>
                String(variant.id) ===
                String(selectedVariantId)
        ) ||
        availableVariants[0] ||
        null;

    const selectedPrice =
        selectedVariant?.price ??
        product?.price ??
        0;

    const selectedOldPrice =
        selectedVariant?.oldPrice ??
        product?.oldPrice ??
        0;

    const selectedUnit =
        selectedVariant?.label ||
        product?.unit ||
        "";

    const stockQuantity =
        selectedVariant?.stockQuantity ??
        product?.stockQuantity ??
        0;

    const isOutOfStock =
        stockQuantity <= 0 ||
        quantity > stockQuantity;

    const currentImage =
        product?.images?.[activeImage] ||
        product?.images?.[0] ||
        FALLBACK_IMAGE;

    const displayedRating =
        reviewSummary?.rating ??
        product?.rating ??
        0;

    const displayedReviewCount =
        reviewSummary?.reviewCount ??
        product?.reviewCount ??
        0;

    /* =====================================================
       PAIRINGS
    ===================================================== */

    useEffect(() => {
        if (!fetchProductPairings) return;

        fetchProductPairings().catch((requestError) => {
            console.error(
                "Failed to load pairing content:",
                requestError
            );
        });
    }, [fetchProductPairings]);

    const pairingItems = Array.isArray(pairings)
        ? pairings
        : [];

    const activePairing =
        pairingItems[pairingIndex] ||
        pairingItems[0] ||
        null;

    /* =====================================================
       SIMILAR PRODUCTS
    ===================================================== */

    useEffect(() => {
        if (!product?.categorySlug || !fetchProducts) {
            return;
        }

        fetchProducts(
            `?category=${encodeURIComponent(
                product.categorySlug
            )}`
        ).catch((requestError) => {
            console.error(
                "Failed to load similar products:",
                requestError
            );
        });
    }, [
        product?.categorySlug,
        fetchProducts,
    ]);

    const similarProducts = useMemo(() => {
        if (!Array.isArray(apiProducts) || !product) {
            return [];
        }

        return apiProducts
            .map(normalizeProduct)
            .filter(
                (item) =>
                    item &&
                    String(item.id) !== String(product.id) &&
                    item.slug &&
                    item.images?.length
            )
            .slice(0, 8);
    }, [apiProducts, product]);

    /* =====================================================
       CART ACTIONS
    ===================================================== */

    const handleVariantSelect = (variant) => {
        if (!variant || variant.stockQuantity <= 0) {
            return;
        }

        setSelectedVariantId(variant.id);
        setQuantity(1);
    };

    const handleQuantityChange = (nextQuantity) => {
        const maximum = Math.max(
            1,
            stockQuantity
        );

        setQuantity(
            Math.min(
                maximum,
                Math.max(1, nextQuantity)
            )
        );
    };

    const getCartProduct = () => ({
        ...product,
        price: selectedPrice,
        old_price: selectedOldPrice,
        oldPrice: selectedOldPrice,
        unit: selectedUnit,
        size: selectedUnit,
        stock_quantity: stockQuantity,
        stockQuantity,
        variant_id: selectedVariant?.id ?? null,
        variant_label: selectedVariant?.label ?? null,
    });

    const handleAddToCart = async () => {
        if (
            !product ||
            isOutOfStock ||
            isAdding
        ) {
            return;
        }

        try {
            setIsAdding(true);

            await addToCart(
                getCartProduct(),
                quantity
            );
        } catch (cartError) {
            console.error(
                "Unable to add product to cart:",
                cartError
            );
        } finally {
            setIsAdding(false);
        }
    };

    const handleBuyNow = async () => {
        if (
            !product ||
            isOutOfStock ||
            isAdding
        ) {
            return;
        }

        try {
            setIsAdding(true);

            await addToCart(
                getCartProduct(),
                quantity
            );

            router.push("/cart");
        } catch (cartError) {
            console.error(
                "Unable to proceed to checkout:",
                cartError
            );

            setIsAdding(false);
        }
    };

    /* =====================================================
       SUBSCRIPTION
    ===================================================== */

    const handleSubscription = (plan) => {
        setSelectedPlan(plan);
    };

    /* =====================================================
       REVIEWS
    ===================================================== */

    const handleReviewSubmit = async (event) => {
        event.preventDefault();

        if (!product?.id || reviewSubmitting) {
            return;
        }

        if (
            !reviewTitle.trim() ||
            !reviewComment.trim()
        ) {
            setReviewError(
                "Please complete all review fields."
            );
            return;
        }

        try {
            setReviewSubmitting(true);
            setReviewError("");
            setReviewSuccess("");

            const response = await post("/reviews", {
                productId: product.id,
                rating: reviewRating,
                title: reviewTitle.trim(),
                comment: reviewComment.trim(),
            });

            if (
                !response?.success ||
                !response?.review
            ) {
                throw new Error(
                    response?.message ||
                    "Unable to submit your review."
                );
            }

            setUserReviews((previous) => [
                {
                    ...response.review,
                    isOwnReview: true,
                },
                ...previous,
            ]);

            setReviewSummary({
                rating: Number(response.rating) || 0,
                reviewCount:
                    Number(response.reviewCount) || 0,
                hasCustomerReviews: true,
            });

            setReviewTitle("");
            setReviewComment("");
            setReviewRating(5);
            setHoverRating(0);

            setReviewSuccess(
                "Your review has been submitted successfully!"
            );
        } catch (requestError) {
            console.error(
                "Failed to submit product review:",
                requestError
            );

            if (requestError.status === 401) {
                setReviewError(
                    "Please log in to submit a review."
                );
            } else if (requestError.status === 403) {
                setReviewError(
                    requestError.message ||
                    "Only customers with a delivered order for this product can review it."
                );
            } else if (requestError.status === 409) {
                setReviewError(
                    "You have already submitted a review for this product."
                );
            } else {
                setReviewError(
                    requestError.message ||
                    "Unable to submit your review. Please try again."
                );
            }
        } finally {
            setReviewSubmitting(false);
        }
    };

    const allReviews = userReviews;

    const hasOwnReview = allReviews.some(
        (review) => review.isOwnReview === true
    );

    /* =====================================================
       LOADING / ERROR STATES
    ===================================================== */

    if (loading && !apiProduct) {
        return (
            <main className="product-details-page pdp-loading">
                <div className="pdp-loading-content">
                    <span className="pdp-loading-mark">S</span>
                    <p>Loading product...</p>
                </div>
            </main>
        );
    }

    if (error && !apiProduct) {
        return (
            <main className="product-details-page pdp-message-page">
                <div className="pdp-message-card">
                    <span className="pdp-message-eyebrow">
                        SOMETHING WENT WRONG
                    </span>

                    <h1>We couldn&apos;t load this product.</h1>

                    <p>
                        Please try again.
                    </p>

                    <button
                        type="button"
                        className="detail-add-button"
                        onClick={() => fetchProduct(slug)}
                    >
                        Try again
                    </button>

                    <Link
                        href="/products"
                        className="pdp-text-link"
                    >
                        Back to all products
                    </Link>
                </div>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="product-details-page pdp-message-page">
                <div className="pdp-message-card">
                    <span className="pdp-message-eyebrow">
                        PRODUCT NOT FOUND
                    </span>

                    <h1>This product is no longer available.</h1>

                    <Link
                        href="/products"
                        className="detail-add-button"
                    >
                        Explore products
                    </Link>
                </div>
            </main>
        );
    }

    /* =====================================================
       MAIN PAGE
    ===================================================== */

    return (
        <main className="product-details-page">
            {/* BACKGROUND PARALLAX */}

            <div
                className="pdp-page-parallax"
                aria-hidden="true"
            >
                <motion.div
                    className="pdp-page-parallax-layer pdp-page-parallax-one"
                    style={{
                        y: shouldReduceMotion
                            ? 0
                            : pageBackgroundY,
                    }}
                />

                <motion.div
                    className="pdp-page-parallax-layer pdp-page-parallax-two"
                    style={{
                        y: shouldReduceMotion
                            ? 0
                            : pageAmbientY,
                    }}
                />
            </div>

            {/* PRODUCT HERO */}

            <section
                className="pdp-hero"
                ref={heroRef}
            >
                <div className="pdp-hero-grid">
                    {/* PRODUCT GALLERY */}

                    <motion.div
                        className="product-gallery"
                        initial={
                            shouldReduceMotion
                                ? false
                                : {
                                    opacity: 0,
                                    x: -55,
                                }
                        }
                        animate={{
                            opacity: 1,
                            x: 0,
                        }}
                        transition={{
                            duration: 0.95,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div
                            className="product-main-image"
                            onPointerMove={handleImagePointerMove}
                            onPointerLeave={handleImagePointerLeave}
                            style={{
                                perspective: "1200px",
                                transformStyle: "preserve-3d",
                            }}
                        >
                            {/* CINEMATIC SCENE */}

                            <motion.div
                                className="pdp-cinematic-scene"
                                aria-hidden="true"
                                style={{
                                    y: shouldReduceMotion
                                        ? 0
                                        : sceneY,
                                    scale: shouldReduceMotion
                                        ? 1
                                        : sceneScale,
                                    rotate: shouldReduceMotion
                                        ? 0
                                        : sceneRotate,
                                    transformOrigin: "center center",
                                    willChange: shouldReduceMotion
                                        ? "auto"
                                        : "transform",
                                }}
                            >
                                <div className="pdp-scene-glow" />

                                <motion.div
                                    className="pdp-orbit pdp-orbit-one"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : orbitY,
                                    }}
                                />

                                <motion.div
                                    className="pdp-orbit pdp-orbit-two"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : reverseOrbitY,
                                    }}
                                />

                                <motion.span
                                    className="pdp-floating-element pdp-drop-one"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : floatOneY,
                                        rotate: shouldReduceMotion
                                            ? 0
                                            : floatRotateOne,
                                    }}
                                >
                                    ✧
                                </motion.span>

                                <motion.span
                                    className="pdp-floating-element pdp-drop-two"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : floatTwoY,
                                        rotate: shouldReduceMotion
                                            ? 0
                                            : floatRotateTwo,
                                    }}
                                >
                                    ◇
                                </motion.span>

                                <motion.span
                                    className="pdp-floating-element pdp-leaf-one"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : floatThreeY,
                                        rotate: shouldReduceMotion
                                            ? 0
                                            : floatRotateTwo,
                                    }}
                                >
                                    ❧
                                </motion.span>

                                <motion.span
                                    className="pdp-floating-element pdp-leaf-two"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : floatFourY,
                                        rotate: shouldReduceMotion
                                            ? 0
                                            : floatRotateOne,
                                    }}
                                >
                                    ❧
                                </motion.span>

                                <motion.span
                                    className="pdp-floating-element pdp-gold-dot"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : floatOneY,
                                    }}
                                >
                                    ·
                                </motion.span>

                                <div className="pdp-scene-label">
                                    <span>01 — FARM FRESH</span>
                                    <span>PURE BY NATURE</span>
                                </div>
                            </motion.div>

                            {product.badge && (
                                <span className="product-image-badge">
                                    {product.badge}
                                </span>
                            )}

                            {/* PRODUCT IMAGE */}

                            <AnimatePresence
                                mode="wait"
                                initial={false}
                            >
                                <motion.div
                                    key={currentImage}
                                    className="product-image-motion-layer"
                                    style={{
                                        y: shouldReduceMotion
                                            ? 0
                                            : productImageY,
                                        scale: shouldReduceMotion
                                            ? 1
                                            : productImageScale,
                                        rotateX: shouldReduceMotion
                                            ? 0
                                            : tiltX,
                                        rotateY: shouldReduceMotion
                                            ? 0
                                            : tiltY,
                                        transformPerspective: 1100,
                                        transformStyle: "preserve-3d",
                                        willChange: shouldReduceMotion
                                            ? "auto"
                                            : "transform",
                                    }}
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                opacity: 0,
                                                scale: 0.94,
                                                filter: "blur(7px)",
                                            }
                                    }
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                        filter: "blur(0px)",
                                    }}
                                    exit={
                                        shouldReduceMotion
                                            ? undefined
                                            : {
                                                opacity: 0,
                                                scale: 0.97,
                                                filter: "blur(5px)",
                                            }
                                    }
                                    transition={{
                                        duration: 0.55,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                >
                                    <Image
                                        className="product-main-image-media"
                                        src={currentImage}
                                        alt={product.name}
                                        fill
                                        priority
                                        unoptimized
                                        sizes="(max-width: 780px) 100vw, 55vw"
                                        style={{
                                            objectFit: "contain",
                                        }}
                                    />
                                </motion.div>
                            </AnimatePresence>

                            <span className="product-image-caption">
                                {product.name}
                            </span>
                        </div>

                        {/* THUMBNAILS */}

                        {product.images.length > 1 && (
                            <div
                                className="product-thumbnails"
                                aria-label="Product images"
                            >
                                {product.images.slice(0, 4).map((image, index) => (
                                    <button
                                        type="button"
                                        key={`${image}-${index}`}
                                        className={`product-thumbnail ${activeImage === index
                                            ? "active"
                                            : ""
                                            }`}
                                        onClick={() =>
                                            setActiveImage(index)
                                        }
                                        aria-label={`View product image ${index + 1
                                            }`}
                                        aria-pressed={
                                            activeImage === index
                                        }
                                    >
                                        <Image
                                            src={image}
                                            alt={`${product.name} view ${index + 1
                                                }`}
                                            fill
                                            unoptimized
                                            sizes="90px"
                                            style={{
                                                objectFit: "contain",
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* PRODUCT INFORMATION */}

                    <motion.div
                        className="product-info"
                        initial={
                            shouldReduceMotion
                                ? false
                                : {
                                    opacity: 0,
                                    x: 55,
                                }
                        }
                        animate={{
                            opacity: 1,
                            x: 0,
                        }}
                        transition={{
                            duration: 0.95,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        {product.category && (
                            <span className="pdp-eyebrow">
                                {product.category}
                            </span>
                        )}

                        <h1 className="product-detail-title">
                            {product.name}
                        </h1>

                        {product.description && (
                            <p className="product-detail-description">
                                {product.description}
                            </p>
                        )}

                        {/* RATING */}

                        <div className="product-detail-rating">
                            <span
                                className="pdp-stars"
                                aria-label={`${displayedRating} out of 5 stars`}
                            >
                                {"★".repeat(
                                    Math.max(
                                        0,
                                        Math.min(
                                            5,
                                            Math.round(displayedRating)
                                        )
                                    )
                                )}

                                <span>
                                    {"★".repeat(
                                        5 -
                                        Math.max(
                                            0,
                                            Math.min(
                                                5,
                                                Math.round(
                                                    displayedRating
                                                )
                                            )
                                        )
                                    )}
                                </span>
                            </span>

                            <strong>
                                {displayedRating > 0
                                    ? displayedRating.toFixed(1)
                                    : "New"}
                            </strong>

                            <a href="#product-reviews">
                                ({displayedReviewCount} reviews)
                            </a>
                        </div>

                        <div className="pdp-info-divider" />

                        {/* PRICE */}

                        <div className="product-detail-price">
                            <strong>
                                {formatPrice(selectedPrice)}
                            </strong>

                            {selectedOldPrice > selectedPrice && (
                                <>
                                    <del>
                                        {formatPrice(selectedOldPrice)}
                                    </del>

                                    <span className="pdp-price-saving">
                                        {Math.round(
                                            ((selectedOldPrice -
                                                selectedPrice) /
                                                selectedOldPrice) *
                                            100
                                        )}
                                        % OFF
                                    </span>
                                </>
                            )}
                        </div>

                        <span className="pdp-unit-label">
                            {selectedUnit
                                ? `Inclusive of all taxes · ${selectedUnit}`
                                : "Inclusive of all taxes"}
                        </span>

                        {/* PACK SIZE */}

                        {availableVariants.length > 0 && (
                            <div className="pdp-pack-selector">
                                <span className="pdp-field-label">
                                    PACK SIZE
                                </span>

                                <div className="pdp-pack-options">
                                    {availableVariants.map(
                                        (variant) => {
                                            const isSelected =
                                                String(
                                                    selectedVariant?.id
                                                ) ===
                                                String(variant.id);

                                            const isUnavailable =
                                                variant.stockQuantity <= 0;

                                            return (
                                                <button
                                                    type="button"
                                                    key={variant.id}
                                                    className={`pdp-pack-option ${isSelected
                                                        ? "selected"
                                                        : ""
                                                        } ${isUnavailable
                                                            ? "unavailable"
                                                            : ""
                                                        }`}
                                                    onClick={() =>
                                                        handleVariantSelect(
                                                            variant
                                                        )
                                                    }
                                                    aria-pressed={
                                                        isSelected
                                                    }
                                                    disabled={
                                                        isUnavailable
                                                    }
                                                >
                                                    <span className="pdp-pack-option-label">
                                                        {variant.label}
                                                    </span>

                                                    <span className="pdp-pack-option-price">
                                                        {formatPrice(
                                                            variant.price
                                                        )}
                                                    </span>

                                                    {isUnavailable && (
                                                        <small className="pdp-pack-option-stock">
                                                            Out of stock
                                                        </small>
                                                    )}
                                                </button>
                                            );
                                        }
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ORDER PLAN */}

                        <div className="pdp-subscription">
                            <div className="pdp-subscription-heading">
                                <div>
                                    <span className="pdp-field-label">
                                        YOUR ORDER
                                    </span>

                                    <h3>
                                        Choose how you enjoy it
                                    </h3>
                                </div>

                                <span className="pdp-subscription-mark">
                                    FRESH EVERY TIME
                                </span>
                            </div>

                            <button
                                type="button"
                                className={`pdp-plan-option ${selectedPlan === "one-time"
                                    ? "selected"
                                    : ""
                                    }`}
                                onClick={() =>
                                    handleSubscription("one-time")
                                }
                                aria-pressed={
                                    selectedPlan === "one-time"
                                }
                            >
                                <span className="pdp-plan-radio" />

                                <span className="pdp-plan-copy">
                                    <strong>
                                        One-time purchase
                                    </strong>

                                    <small>
                                        Order whenever you need it
                                    </small>
                                </span>

                                <strong>
                                    {formatPrice(selectedPrice)}
                                </strong>
                            </button>

                            <button
                                type="button"
                                className={`pdp-plan-option ${selectedPlan === "weekly"
                                    ? "selected"
                                    : ""
                                    }`}
                                onClick={() =>
                                    handleSubscription("weekly")
                                }
                                aria-pressed={
                                    selectedPlan === "weekly"
                                }
                            >
                                <span className="pdp-plan-radio" />

                                <span className="pdp-plan-copy">
                                    <strong>
                                        Weekly subscription
                                    </strong>

                                    <small>
                                        Plan your regular deliveries
                                    </small>
                                </span>

                                <span className="pdp-plan-tag">
                                    COMING SOON
                                </span>
                            </button>
                        </div>

                        {/* QUANTITY */}

                        <div className="pdp-purchase-row">
                            <div className="pdp-quantity-control">
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuantityChange(
                                            quantity - 1
                                        )
                                    }
                                    disabled={quantity <= 1}
                                    aria-label="Decrease quantity"
                                >
                                    −
                                </button>

                                <span aria-live="polite">
                                    {quantity}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleQuantityChange(
                                            quantity + 1
                                        )
                                    }
                                    disabled={
                                        quantity >= stockQuantity
                                    }
                                    aria-label="Increase quantity"
                                >
                                    +
                                </button>
                            </div>

                            <span className="pdp-stock-status">
                                {stockQuantity > 0
                                    ? "Fresh stock available"
                                    : "Out of stock"}
                            </span>
                        </div>

                        {/* ACTION BUTTONS */}

                        <div className="product-detail-actions">
                            <motion.button
                                type="button"
                                className="detail-add-button"
                                onClick={handleAddToCart}
                                disabled={
                                    isOutOfStock || isAdding
                                }
                                whileHover={
                                    shouldReduceMotion
                                        ? undefined
                                        : { y: -3 }
                                }
                                whileTap={
                                    shouldReduceMotion
                                        ? undefined
                                        : { scale: 0.97 }
                                }
                            >
                                {isAdding
                                    ? "ADDING..."
                                    : isOutOfStock
                                        ? "OUT OF STOCK"
                                        : "＋ ADD TO CART"}
                            </motion.button>

                            <motion.button
                                type="button"
                                className="detail-buy-button"
                                onClick={handleBuyNow}
                                disabled={
                                    isOutOfStock || isAdding
                                }
                                whileHover={
                                    shouldReduceMotion
                                        ? undefined
                                        : { y: -3 }
                                }
                                whileTap={
                                    shouldReduceMotion
                                        ? undefined
                                        : { scale: 0.97 }
                                }
                            >
                                BUY NOW
                            </motion.button>
                        </div>

                        {/* DELIVERY NOTE */}

                        <p className="pdp-delivery-note">
                            Delivery availability is confirmed
                            according to your location at checkout.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* PRODUCT STORY */}

            {/* {product.longDescription && (
                <section className="pdp-story-section">
                    <motion.div
                        className="pdp-story-background"
                        aria-hidden="true"
                        style={{
                            y: shouldReduceMotion ? 0 : storyY,
                        }}
                    />

                    <motion.div
                        className="pdp-story-content"
                        style={{
                            y: shouldReduceMotion
                                ? 0
                                : storyContentY,
                        }}
                        initial={
                            shouldReduceMotion
                                ? false
                                : {
                                      opacity: 0,
                                      y: 45,
                                  }
                        }
                        whileInView={{
                            opacity: 1,
                            y: 0,
                        }}
                        viewport={{
                            once: true,
                            amount: 0.25,
                        }}
                        transition={{
                            duration: 0.85,
                        }}
                    >
                        <span className="pdp-eyebrow">
                            PRODUCT INFORMATION
                        </span>

                        <h2>{product.name}</h2>

                        <p>{product.longDescription}</p>
                    </motion.div>
                </section>
            )} */}

            {/* NUTRITION / INGREDIENTS */}

            {(product.nutrition ||
                product.ingredients.length > 0 ||
                product.allergens.length > 0 ||
                product.longDescription ||
                product.additionalDetails.length > 0) && (
                    <motion.section
                        className="pdp-details-section"
                        style={{
                            y: shouldReduceMotion
                                ? 0
                                : detailsParallaxY,
                        }}
                    >
                        <motion.div
                            className="pdp-details-heading pdp-section-reveal"
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        y: 24,
                                    }
                            }
                            whileInView={{
                                opacity: 1,
                                y: 0,
                            }}
                            viewport={{
                                once: true,
                                amount: 0.25,
                            }}
                            transition={{
                                duration: 0.7,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                        >
                            <span className="pdp-eyebrow">
                                PRODUCT INFORMATION
                            </span>

                            <h2>Product details</h2>
                        </motion.div>

                        <motion.div
                            className="pdp-details-card pdp-section-reveal"
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        y: 32,
                                        scale: 0.985,
                                    }
                            }
                            whileInView={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            viewport={{
                                once: true,
                                amount: 0.18,
                            }}
                            transition={{
                                duration: 0.8,
                                delay: 0.08,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                        >
                            <div className="pdp-details-tabs">
                                {product.nutrition && (
                                    <button
                                        type="button"
                                        className={
                                            activeInfoTab === "nutrition"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setActiveInfoTab("nutrition")
                                        }
                                    >
                                        Nutrition
                                    </button>
                                )}

                                {(product.ingredients.length > 0 ||
                                    product.allergens.length > 0) && (
                                        <button
                                            type="button"
                                            className={
                                                activeInfoTab === "ingredients"
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setActiveInfoTab("ingredients")
                                            }
                                        >
                                            Ingredients
                                        </button>
                                    )}

                                {(product.longDescription ||
                                    product.additionalDetails.length > 0) && (
                                        <button
                                            type="button"
                                            className={
                                                activeInfoTab === "description"
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setActiveInfoTab("description")
                                            }
                                        >
                                            Description
                                        </button>
                                    )}
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeInfoTab}
                                    className="pdp-details-tab-content"
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                opacity: 0,
                                                y: 15,
                                            }
                                    }
                                    animate={{
                                        opacity: 1,
                                        y: 0,
                                    }}
                                    exit={
                                        shouldReduceMotion
                                            ? undefined
                                            : {
                                                opacity: 0,
                                                y: -12,
                                            }
                                    }
                                    transition={{
                                        duration: 0.35,
                                    }}
                                >
                                    {activeInfoTab === "nutrition" &&
                                        product.nutrition && (
                                            <div className="pdp-nutrition-content">
                                                {Object.entries(
                                                    product.nutrition
                                                ).map(
                                                    ([key, value], index) => (
                                                        <div
                                                            className="pdp-nutrition-row"
                                                            key={key}
                                                        >
                                                            <div className="pdp-nutrition-label">
                                                                <span>
                                                                    {key
                                                                        .replace(
                                                                            /_/g,
                                                                            " "
                                                                        )
                                                                        .replace(
                                                                            /\b\w/g,
                                                                            (letter) =>
                                                                                letter.toUpperCase()
                                                                        )}
                                                                </span>

                                                                <strong>
                                                                    {String(
                                                                        value
                                                                    )}
                                                                </strong>
                                                            </div>

                                                            <motion.div
                                                                className="pdp-nutrition-track"
                                                                initial={{
                                                                    scaleX: 0,
                                                                }}
                                                                whileInView={{
                                                                    scaleX: 1,
                                                                }}
                                                                viewport={{
                                                                    once: true,
                                                                }}
                                                                transition={{
                                                                    duration: 0.85,
                                                                    delay:
                                                                        index *
                                                                        0.1,
                                                                }}
                                                            >
                                                                <span />
                                                            </motion.div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}

                                    {activeInfoTab === "ingredients" && (
                                        <div className="pdp-ingredients-content">
                                            {product.ingredients.length > 0 && (
                                                <>
                                                    <h3>Ingredients</h3>
                                                    <ul>
                                                        {product.ingredients.map(
                                                            (ingredient, index) => (
                                                                <li
                                                                    key={`${index}-${typeof ingredient === "string" ? ingredient : ingredient.name}`}
                                                                >
                                                                    {typeof ingredient === "string"
                                                                        ? ingredient
                                                                        : ingredient.name ||
                                                                        String(ingredient)}
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                </>
                                            )}

                                            {product.allergens.length > 0 && (
                                                <div className="pdp-allergens-content">
                                                    <h3>Allergen information</h3>
                                                    <ul>
                                                        {product.allergens.map(
                                                            (allergen, index) => (
                                                                <li key={`${index}-${allergen}`}>
                                                                    {allergen}
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeInfoTab === "description" && (
                                        <div className="pdp-description-content">
                                            {product.longDescription && (
                                                <p>
                                                    {product.longDescription}
                                                </p>
                                            )}

                                            {selectedUnit && (
                                                <p>
                                                    <strong>Pack size:</strong>{" "}
                                                    {selectedUnit}
                                                </p>
                                            )}

                                            {product.category && (
                                                <p>
                                                    <strong>Category:</strong>{" "}
                                                    {product.category}
                                                </p>
                                            )}

                                            {product.additionalDetails.length > 0 && (
                                                <div className="pdp-additional-details">
                                                    {product.additionalDetails.map(
                                                        ([label, value]) => (
                                                            <p key={label}>
                                                                <strong>{label}:</strong>{" "}
                                                                {value}
                                                            </p>
                                                        )
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>
                    </motion.section>
                )}

            {/* PAIRING CONTENT */}

            {pairingItems.length > 0 && activePairing && (
                <motion.section
                    className="pdp-pairing-section"
                    style={{
                        y: shouldReduceMotion
                            ? 0
                            : pairingParallaxY,
                    }}
                >
                    <motion.div
                        className="pdp-pairing-heading pdp-section-reveal"
                        initial={
                            shouldReduceMotion
                                ? false
                                : {
                                    opacity: 0,
                                    y: 24,
                                }
                        }
                        whileInView={{
                            opacity: 1,
                            y: 0,
                        }}
                        viewport={{
                            once: true,
                            amount: 0.25,
                        }}
                        transition={{
                            duration: 0.7,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div>
                            <span className="pdp-eyebrow">
                                PAIRING IDEAS
                            </span>

                            <h2>
                                {activePairing.title}
                            </h2>
                        </div>

                        {pairingItems.length > 1 && (
                            <div className="pdp-pairing-controls">
                                <button
                                    type="button"
                                    aria-label="Previous inspiration"
                                    onClick={() =>
                                        setPairingIndex(
                                            (index) =>
                                                (index -
                                                    1 +
                                                    pairingItems.length) %
                                                pairingItems.length
                                        )
                                    }
                                >
                                    &#8592;
                                </button>

                                <button
                                    type="button"
                                    aria-label="Next inspiration"
                                    onClick={() =>
                                        setPairingIndex(
                                            (index) =>
                                                (index + 1) %
                                                pairingItems.length
                                        )
                                    }
                                >
                                    &#8594;
                                </button>
                            </div>
                        )}
                    </motion.div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            className="pdp-pairing-card"
                            key={activePairing.id}
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        y: 28,
                                    }
                            }
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            exit={{
                                opacity: 0,
                                y: -22,
                            }}
                            transition={{
                                duration: 0.5,
                            }}
                        >
                            <div className="pdp-pairing-image">
                                {activePairing.image_url && (
                                    <Image
                                        src={
                                            activePairing.image_url
                                        }
                                        alt={
                                            activePairing.title ||
                                            "Pairing"
                                        }
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        style={{
                                            objectFit: "cover",
                                        }}
                                    />
                                )}
                            </div>

                            <div className="pdp-pairing-copy">
                                {activePairing.label && (
                                    <span className="pdp-pairing-label">
                                        {activePairing.label}
                                    </span>
                                )}

                                <h3>
                                    {activePairing.title}
                                </h3>

                                {activePairing.description && (
                                    <p>
                                        {activePairing.description}
                                    </p>
                                )}

                                {pairingItems.length > 1 && (
                                    <div className="pdp-pairing-dots">
                                        {pairingItems.map(
                                            (item, index) => (
                                                <button
                                                    type="button"
                                                    key={item.id}
                                                    className={
                                                        pairingIndex ===
                                                            index
                                                            ? "active"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        setPairingIndex(
                                                            index
                                                        )
                                                    }
                                                    aria-label={`Show ${item.label ||
                                                        item.title
                                                        }`}
                                                />
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </motion.section>
            )}

            {/* REVIEWS */}

            <motion.section
                className="pdp-reviews-section"
                id="product-reviews"
                style={{
                    y: shouldReduceMotion
                        ? 0
                        : reviewsParallaxY,
                }}
            >
                <motion.div
                    className="pdp-reviews-heading pdp-section-reveal"
                    initial={
                        shouldReduceMotion
                            ? false
                            : {
                                opacity: 0,
                                y: 24,
                            }
                    }
                    whileInView={{
                        opacity: 1,
                        y: 0,
                    }}
                    viewport={{
                        once: true,
                        amount: 0.25,
                    }}
                    transition={{
                        duration: 0.7,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                >
                    <div>
                        <span className="pdp-eyebrow">
                            CUSTOMER REVIEWS
                        </span>

                        <h2>Customer experiences</h2>
                    </div>

                    <div className="pdp-review-summary">
                        <strong>
                            {displayedRating > 0
                                ? displayedRating.toFixed(1)
                                : "—"}
                        </strong>

                        <span className="pdp-stars">
                            {"★".repeat(
                                Math.round(
                                    Math.max(
                                        0,
                                        Math.min(
                                            5,
                                            displayedRating
                                        )
                                    )
                                )
                            )}
                        </span>

                        <small>
                            {displayedReviewCount} reviews
                        </small>
                    </div>
                </motion.div>

                <div className="pdp-reviews-layout">
                    <div className="pdp-review-list">
                        {reviewLoading && (
                            <p className="pdp-review-status">
                                Loading customer reviews...
                            </p>
                        )}

                        {reviewError && (
                            <p
                                className="pdp-review-error"
                                role="alert"
                            >
                                {reviewError}
                            </p>
                        )}

                        {allReviews.length > 0 ? (
                            allReviews.map(
                                (review, index) => (
                                    <motion.article
                                        className="pdp-review-card"
                                        key={
                                            review.id ||
                                            `${review.name}-${index}`
                                        }
                                        initial={
                                            shouldReduceMotion
                                                ? false
                                                : {
                                                    opacity: 0,
                                                    y: 25,
                                                }
                                        }
                                        whileInView={{
                                            opacity: 1,
                                            y: 0,
                                        }}
                                        viewport={{
                                            once: true,
                                        }}
                                        transition={{
                                            duration: 0.65,
                                            delay: index * 0.08,
                                        }}
                                    >
                                        <div className="pdp-review-card-top">
                                            <div className="pdp-review-avatar">
                                                {(
                                                    review.name ||
                                                    "C"
                                                )
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div>
                                                <strong>
                                                    {review.name ||
                                                        "Customer"}
                                                </strong>

                                                <small>
                                                    {review.date
                                                        ? new Date(
                                                            review.date
                                                        ).toLocaleDateString(
                                                            "en-IN",
                                                            {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                            }
                                                        )
                                                        : ""}
                                                </small>

                                                {review.verifiedPurchase && (
                                                    <span className="pdp-verified-badge">
                                                        Verified Purchase
                                                    </span>
                                                )}
                                            </div>

                                            <span className="pdp-stars">
                                                {"★".repeat(
                                                    Math.max(
                                                        0,
                                                        Math.min(
                                                            5,
                                                            Number(
                                                                review.rating
                                                            ) || 0
                                                        )
                                                    )
                                                )}
                                            </span>
                                        </div>

                                        {review.title && (
                                            <h3>
                                                {review.title}
                                            </h3>
                                        )}

                                        <p>
                                            {review.comment ||
                                                review.review ||
                                                review.content ||
                                                ""}
                                        </p>
                                    </motion.article>
                                )
                            )
                        ) : (
                            !reviewLoading && (
                                <div className="pdp-no-reviews">
                                    <h3>
                                        No reviews yet.
                                    </h3>

                                    <p>
                                        Be the first to share your experience.
                                    </p>
                                </div>
                            )
                        )}
                    </div>

                    {/* REVIEW FORM */}

                    {hasOwnReview ? (
                        <div className="pdp-review-form pdp-review-completed">
                            <span className="pdp-eyebrow">
                                YOUR EXPERIENCE
                            </span>

                            <h3>
                                Thank you for sharing!
                            </h3>

                            <p>
                                You have already reviewed this product.
                            </p>

                            <span className="pdp-reviewed-label">
                                REVIEWED
                            </span>
                        </div>
                    ) : (
                        <form
                            className="pdp-review-form"
                            onSubmit={handleReviewSubmit}
                        >
                            <span className="pdp-eyebrow">
                                YOUR EXPERIENCE
                            </span>

                            <h3>Write a review</h3>

                            {reviewSuccess && (
                                <p
                                    className="pdp-review-success"
                                    role="status"
                                >
                                    {reviewSuccess}
                                </p>
                            )}

                            {reviewError && (
                                <p
                                    className="pdp-review-error"
                                    role="alert"
                                >
                                    {reviewError}
                                </p>
                            )}

                            <label className="pdp-form-label">
                                Your rating
                            </label>

                            <div
                                className="pdp-rating-picker"
                                onMouseLeave={() =>
                                    setHoverRating(0)
                                }
                                role="group"
                                aria-label="Choose your rating"
                            >
                                {[1, 2, 3, 4, 5].map(
                                    (rating) => {
                                        const activeRating =
                                            hoverRating ||
                                            reviewRating;

                                        return (
                                            <button
                                                type="button"
                                                key={rating}
                                                onClick={() =>
                                                    setReviewRating(
                                                        rating
                                                    )
                                                }
                                                onMouseEnter={() =>
                                                    setHoverRating(
                                                        rating
                                                    )
                                                }
                                                disabled={
                                                    reviewSubmitting
                                                }
                                                aria-label={`Rate ${rating} out of 5`}
                                                aria-pressed={
                                                    reviewRating ===
                                                    rating
                                                }
                                            >
                                                <span
                                                    className={
                                                        rating <=
                                                            activeRating
                                                            ? "active"
                                                            : ""
                                                    }
                                                >
                                                    ★
                                                </span>
                                            </button>
                                        );
                                    }
                                )}
                            </div>

                            <label
                                className="pdp-form-label"
                                htmlFor="pdp-review-title"
                            >
                                Review title
                            </label>

                            <input
                                id="pdp-review-title"
                                type="text"
                                value={reviewTitle}
                                onChange={(event) =>
                                    setReviewTitle(
                                        event.target.value
                                    )
                                }
                                placeholder="Sum up your experience"
                                maxLength={80}
                                required
                            />

                            <label
                                className="pdp-form-label"
                                htmlFor="pdp-review-comment"
                            >
                                Your review
                            </label>

                            <textarea
                                id="pdp-review-comment"
                                value={reviewComment}
                                onChange={(event) =>
                                    setReviewComment(
                                        event.target.value
                                    )
                                }
                                placeholder="Tell us about your experience"
                                rows={4}
                                maxLength={600}
                                required
                            />

                            <button
                                type="submit"
                                className="pdp-review-submit"
                                disabled={
                                    reviewSubmitting ||
                                    reviewLoading
                                }
                            >
                                {reviewSubmitting
                                    ? "SUBMITTING..."
                                    : "SUBMIT REVIEW"}
                            </button>

                            <small className="pdp-review-note">
                                Only logged-in customers with a delivered
                                order containing this product can submit
                                a review.
                            </small>
                        </form>
                    )}
                </div>
            </motion.section>

            {/* SIMILAR PRODUCTS */}

            {similarProducts.length > 0 && (
                <section className="pdp-similar-section">
                    <div className="pdp-section-heading">
                        <span className="pdp-eyebrow">
                            MORE PRODUCTS
                        </span>

                        <h2>Similar products</h2>
                    </div>

                    <div className="pdp-similar-grid">
                        {similarProducts.map(
                            (item, index) => (
                                <motion.article
                                    className="pdp-similar-card"
                                    key={item.id}
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                opacity: 0,
                                                y: 30,
                                            }
                                    }
                                    whileInView={{
                                        opacity: 1,
                                        y: 0,
                                    }}
                                    viewport={{
                                        once: true,
                                    }}
                                    transition={{
                                        duration: 0.65,
                                        delay: index * 0.08,
                                    }}
                                >
                                    <Link
                                        href={getProductUrl(item)}
                                        className="pdp-similar-image"
                                    >
                                        <Image
                                            src={
                                                item.images?.[0] ||
                                                FALLBACK_IMAGE
                                            }
                                            alt={item.name}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 600px) 45vw, 220px"
                                            style={{
                                                objectFit: "contain",
                                            }}
                                        />
                                    </Link>

                                    <div className="pdp-similar-info">
                                        {item.category && (
                                            <span>
                                                {item.category}
                                            </span>
                                        )}

                                        <Link
                                            href={getProductUrl(item)}
                                        >
                                            <h3>{item.name}</h3>
                                        </Link>

                                        <div className="pdp-similar-price">
                                            <strong>
                                                {formatPrice(
                                                    item.price
                                                )}
                                            </strong>

                                            {item.unit && (
                                                <small>
                                                    {item.unit}
                                                </small>
                                            )}
                                        </div>

                                        <Link
                                            href={getProductUrl(item)}
                                            className="pdp-similar-link"
                                        >
                                            VIEW PRODUCT
                                        </Link>
                                    </div>
                                </motion.article>
                            )
                        )}
                    </div>
                </section>
            )}

            {/* MOBILE QUICK ADD */}

            <div className="pdp-mobile-quick-add">
                <div>
                    <span>
                        {product.name}
                        {selectedVariant
                            ? ` · ${selectedVariant.label}`
                            : ""}
                    </span>

                    <strong>
                        {formatPrice(selectedPrice)}
                    </strong>
                </div>

                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={
                        isOutOfStock || isAdding
                    }
                >
                    {isAdding
                        ? "ADDING..."
                        : isOutOfStock
                            ? "UNAVAILABLE"
                            : "ADD TO CART"}
                </button>
            </div>
        </main>
    );
}
