// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// import { supabase } from "@/lib/supabase";
// import { post } from "@/lib/api";

// const CartContext = createContext(null);

// const CART_STORAGE_PREFIX = "sai_satvik_cart_";
// const GUEST_CART_STORAGE_KEY = "sai_satvik_cart_guest";

// function getCartStorageKey(userId) {
//   if (!userId) {
//     return null;
//   }

//   return `${CART_STORAGE_PREFIX}${userId}`;
// }

// function loadCartFromStorage(storageKey) {
//   if (typeof window === "undefined" || !storageKey) {
//     return [];
//   }

//   try {
//     const storedCart = window.localStorage.getItem(storageKey);

//     if (!storedCart) {
//       return [];
//     }

//     const parsedCart = JSON.parse(storedCart);

//     return Array.isArray(parsedCart) ? parsedCart : [];
//   } catch (error) {
//     console.error("Failed to load cart from localStorage:", error);
//     return [];
//   }
// }

// function saveCartToStorage(storageKey, cartItems) {
//   if (typeof window === "undefined" || !storageKey) {
//     return;
//   }

//   try {
//     window.localStorage.setItem(
//       storageKey,
//       JSON.stringify(cartItems)
//     );
//   } catch (error) {
//     console.error("Failed to save cart to localStorage:", error);
//   }
// }

// function loadCartForUser(userId) {
//   return loadCartFromStorage(getCartStorageKey(userId));
// }

// function saveCartForUser(userId, cartItems) {
//   saveCartToStorage(getCartStorageKey(userId), cartItems);
// }

// function loadGuestCart() {
//   return loadCartFromStorage(GUEST_CART_STORAGE_KEY);
// }

// function saveGuestCart(cartItems) {
//   saveCartToStorage(GUEST_CART_STORAGE_KEY, cartItems);
// }

// function clearGuestCart() {
//   if (typeof window === "undefined") {
//     return;
//   }

//   try {
//     window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
//   } catch (error) {
//     console.error("Failed to clear guest cart:", error);
//   }
// }

// function mergeCarts(accountCart, guestCart) {
//   const mergedItems = [...accountCart];

//   guestCart.forEach((guestItem) => {
//     if (!guestItem?.id) {
//       return;
//     }

//     const existingIndex = mergedItems.findIndex(
//       (item) => item.id === guestItem.id
//     );

//     if (existingIndex >= 0) {
//       const existingItem = mergedItems[existingIndex];

//       mergedItems[existingIndex] = {
//         ...existingItem,
//         quantity:
//           (Number(existingItem.quantity) || 0) +
//           (Number(guestItem.quantity) || 1),
//       };

//       return;
//     }

//     mergedItems.push({
//       ...guestItem,
//       quantity: Number(guestItem.quantity) || 1,
//     });
//   });

//   return mergedItems;
// }

// function getResponsePayload(response) {
//   return response?.data ?? response;
// }

// function getErrorMessage(error, fallback) {
//   return error?.message || error?.data?.message || fallback;
// }

// export function CartProvider({ children }) {
//   const [userId, setUserId] = useState(null);
//   const [cartItems, setCartItems] = useState([]);
//   const [cartReady, setCartReady] = useState(false);
//   const [appliedCoupon, setAppliedCoupon] = useState(null);

//   useEffect(() => {
//     let mounted = true;

//     const handleAuthChange = (session) => {
//       if (!mounted) {
//         return;
//       }

//       const nextUserId = session?.user?.id || null;

//       setUserId(nextUserId);

//       if (nextUserId) {
//         const accountCart = loadCartForUser(nextUserId);
//         const guestCart = loadGuestCart();
//         const mergedCart = mergeCarts(accountCart, guestCart);

//         setCartItems(mergedCart);
//         saveCartForUser(nextUserId, mergedCart);

//         if (guestCart.length > 0) {
//           clearGuestCart();
//         }
//       } else {
//         setCartItems(loadGuestCart());
//       }

//       setAppliedCoupon(null);
//       setCartReady(true);
//     };

//     const initializeAuth = async () => {
//       try {
//         const { data, error } = await supabase.auth.getSession();

//         if (!mounted) {
//           return;
//         }

//         if (error) {
//           console.error(
//             "Failed to restore cart user session:",
//             error
//           );

//           handleAuthChange(null);
//           return;
//         }

//         handleAuthChange(data?.session || null);
//       } catch (error) {
//         console.error("Failed to initialize cart user:", error);

//         if (mounted) {
//           handleAuthChange(null);
//         }
//       }
//     };

//     initializeAuth();

//     const {
//       data: { subscription },
//     } = supabase.auth.onAuthStateChange((_event, session) => {
//       handleAuthChange(session);
//     });

//     return () => {
//       mounted = false;
//       subscription.unsubscribe();
//     };
//   }, []);

//   useEffect(() => {
//     if (!cartReady) {
//       return;
//     }

//     if (userId) {
//       saveCartForUser(userId, cartItems);
//       return;
//     }

//     saveGuestCart(cartItems);
//   }, [userId, cartItems, cartReady]);

//   const addToCart = useCallback((product, quantity = 1) => {
//     if (!product?.id) {
//       console.error("Cannot add product without an id.");
//       return;
//     }

//     const safeQuantity = Math.max(1, Number(quantity) || 1);

//     setCartItems((currentItems) => {
//       const existingItem = currentItems.find(
//         (item) => item.id === product.id
//       );

//       if (existingItem) {
//         return currentItems.map((item) =>
//           item.id === product.id
//             ? {
//                 ...item,
//                 quantity:
//                   (Number(item.quantity) || 0) + safeQuantity,
//               }
//             : item
//         );
//       }

//       return [
//         ...currentItems,
//         {
//           ...product,
//           quantity: safeQuantity,
//         },
//       ];
//     });

//     // The existing coupon was validated against the previous cart.
//     setAppliedCoupon(null);
//   }, []);

//   const increaseQuantity = useCallback((productId) => {
//     setCartItems((currentItems) =>
//       currentItems.map((item) =>
//         item.id === productId
//           ? {
//               ...item,
//               quantity: (Number(item.quantity) || 0) + 1,
//             }
//           : item
//       )
//     );

//     setAppliedCoupon(null);
//   }, []);

//   const decreaseQuantity = useCallback((productId) => {
//     setCartItems((currentItems) =>
//       currentItems
//         .map((item) =>
//           item.id === productId
//             ? {
//                 ...item,
//                 quantity: Math.max(
//                   0,
//                   (Number(item.quantity) || 0) - 1
//                 ),
//               }
//             : item
//         )
//         .filter((item) => Number(item.quantity) > 0)
//     );

//     setAppliedCoupon(null);
//   }, []);

//   const removeItem = useCallback((productId) => {
//     setCartItems((currentItems) =>
//       currentItems.filter((item) => item.id !== productId)
//     );

//     setAppliedCoupon(null);
//   }, []);

//   const clearCart = useCallback(() => {
//     setCartItems([]);
//     setAppliedCoupon(null);

//     if (userId) {
//       saveCartForUser(userId, []);
//     } else {
//       saveGuestCart([]);
//     }
//   }, [userId]);

//   const subtotal = useMemo(() => {
//     return cartItems.reduce((total, item) => {
//       const price = Number(item.price) || 0;
//       const quantity = Number(item.quantity) || 0;

//       return total + price * quantity;
//     }, 0);
//   }, [cartItems]);

//   const applyCoupon = useCallback(
//     async (couponCode) => {
//       const normalizedCode = String(couponCode || "")
//         .trim()
//         .toUpperCase();

//       if (!normalizedCode) {
//         return {
//           success: false,
//           message: "Please enter a coupon code.",
//         };
//       }

//       if (cartItems.length === 0) {
//         return {
//           success: false,
//           message: "Your cart is empty.",
//         };
//       }

//       try {
//         const response = await post("/coupons/validate", {
//           code: normalizedCode,
//           items: cartItems.map((item) => ({
//             productId: item.id,
//             quantity: Number(item.quantity) || 1,
//           })),
//         });

//         const payload = getResponsePayload(response);

//         if (payload?.success === false) {
//           return {
//             success: false,
//             message:
//               payload.message || "Coupon could not be applied.",
//           };
//         }

//         const couponData =
//           payload?.coupon ?? payload?.data?.coupon;

//         if (!couponData) {
//           return {
//             success: false,
//             message:
//               payload?.message ||
//               "The server did not return validated coupon details.",
//           };
//         }

//         // The backend response uses payload.discount.
//         // Also support alternate field names for compatibility.
//         const rawDiscount =
//           payload?.discount ??
//           payload?.discountAmount ??
//           payload?.discount_amount ??
//           couponData?.discount ??
//           couponData?.discountAmount ??
//           couponData?.discount_amount;

//         const discountAmount = Number(rawDiscount);

//         if (
//           rawDiscount === null ||
//           rawDiscount === undefined ||
//           rawDiscount === "" ||
//           !Number.isFinite(discountAmount) ||
//           discountAmount < 0
//         ) {
//           return {
//             success: false,
//             message:
//               "The server returned an invalid coupon discount.",
//           };
//         }

//         const validatedCoupon = {
//           ...couponData,
//           code: couponData.code || normalizedCode,
//           discountAmount: Math.min(subtotal, discountAmount),
//         };

//         setAppliedCoupon(validatedCoupon);

//         return {
//           success: true,
//           message:
//             payload?.message || "Coupon applied successfully.",
//           coupon: validatedCoupon,
//         };
//       } catch (error) {
//         console.error("Coupon validation failed:", error);

//         return {
//           success: false,
//           message: getErrorMessage(
//             error,
//             "Unable to validate this coupon. Please try again."
//           ),
//         };
//       }
//     },
//     [cartItems, subtotal]
//   );

//   const removeCoupon = useCallback(() => {
//     setAppliedCoupon(null);
//   }, []);

//   const discount = useMemo(() => {
//     if (!appliedCoupon) {
//       return 0;
//     }

//     const amount = Number(appliedCoupon.discountAmount);

//     if (!Number.isFinite(amount) || amount < 0) {
//       return 0;
//     }

//     return Math.min(subtotal, amount);
//   }, [subtotal, appliedCoupon]);

//   const deliveryCharge = useMemo(() => {
//     if (subtotal === 0) {
//       return 0;
//     }

//     return subtotal >= 500 ? 0 : 40;
//   }, [subtotal]);

//   const totalAmount = useMemo(() => {
//     return Math.max(0, subtotal - discount + deliveryCharge);
//   }, [subtotal, discount, deliveryCharge]);

//   const totalItems = useMemo(() => {
//     return cartItems.reduce(
//       (total, item) => total + (Number(item.quantity) || 0),
//       0
//     );
//   }, [cartItems]);

//   const value = useMemo(
//     () => ({
//       cartItems,
//       setCartItems,

//       addToCart,
//       increaseQuantity,
//       decreaseQuantity,
//       removeItem,
//       clearCart,

//       appliedCoupon,
//       applyCoupon,
//       removeCoupon,

//       subtotal,
//       discount,
//       deliveryCharge,
//       totalAmount,
//       totalItems,

//       isEmpty: cartItems.length === 0,

//       userId,
//       cartReady,
//     }),
//     [
//       cartItems,
//       addToCart,
//       increaseQuantity,
//       decreaseQuantity,
//       removeItem,
//       clearCart,
//       appliedCoupon,
//       applyCoupon,
//       removeCoupon,
//       subtotal,
//       discount,
//       deliveryCharge,
//       totalAmount,
//       totalItems,
//       userId,
//       cartReady,
//     ]
//   );

//   return (
//     <CartContext.Provider value={value}>
//       {children}
//     </CartContext.Provider>
//   );
// }

// export function useCartContext() {
//   const context = useContext(CartContext);

//   if (!context) {
//     throw new Error(
//       "useCartContext must be used inside CartProvider."
//     );
//   }

//   return context;
// }

// export function useCart() {
//   return useCartContext();
// }

// export default CartContext;


"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { supabase } from "@/lib/supabase";
import { post } from "@/lib/api";

const CartContext = createContext(null);

const CART_STORAGE_PREFIX = "sai_satvik_cart_";
const GUEST_CART_STORAGE_KEY = "sai_satvik_cart_guest";

// =====================================================
// CART ITEM HELPERS
// =====================================================

function getVariantId(item) {
  const rawVariantId =
    item?.variant_id ?? item?.variantId ?? null;

  if (rawVariantId === null || rawVariantId === "") {
    return null;
  }

  return String(rawVariantId);
}

// A cart line is identified by product ID + variant ID.
// Legacy products without variants use "legacy".
function getCartLineKey(item) {
  if (!item?.id) {
    return null;
  }

  const variantId = getVariantId(item);

  return `${String(item.id)}::${variantId ?? "legacy"}`;
}

function matchesCartTarget(item, target) {
  if (target && typeof target === "object") {
    return getCartLineKey(item) === getCartLineKey(target);
  }

  // Backward compatibility:
  // A product ID by itself targets only the legacy product line.
  // Variant cart lines must be targeted using the complete item.
  return (
    String(item.id) === String(target) &&
    getVariantId(item) === null
  );
}

function getAvailableStock(item) {
  const stock = Number(item?.stock_quantity);

  return Number.isFinite(stock) && stock >= 0
    ? stock
    : null;
}

// =====================================================
// LOCAL STORAGE
// =====================================================

function getCartStorageKey(userId) {
  if (!userId) {
    return null;
  }

  return `${CART_STORAGE_PREFIX}${userId}`;
}

function loadCartFromStorage(storageKey) {
  if (typeof window === "undefined" || !storageKey) {
    return [];
  }

  try {
    const storedCart = window.localStorage.getItem(storageKey);

    if (!storedCart) {
      return [];
    }

    const parsedCart = JSON.parse(storedCart);

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Failed to load cart from localStorage:", error);
    return [];
  }
}

function saveCartToStorage(storageKey, cartItems) {
  if (typeof window === "undefined" || !storageKey) {
    return;
  }

  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify(cartItems)
    );
  } catch (error) {
    console.error("Failed to save cart to localStorage:", error);
  }
}

function loadCartForUser(userId) {
  return loadCartFromStorage(getCartStorageKey(userId));
}

function saveCartForUser(userId, cartItems) {
  saveCartToStorage(getCartStorageKey(userId), cartItems);
}

function loadGuestCart() {
  return loadCartFromStorage(GUEST_CART_STORAGE_KEY);
}

function saveGuestCart(cartItems) {
  saveCartToStorage(GUEST_CART_STORAGE_KEY, cartItems);
}

function clearGuestCart() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear guest cart:", error);
  }
}

// =====================================================
// MERGE ACCOUNT CART + GUEST CART
// =====================================================

function mergeCarts(accountCart, guestCart) {
  const mergedItems = [...accountCart];

  guestCart.forEach((guestItem) => {
    if (!guestItem?.id) {
      return;
    }

    const guestKey = getCartLineKey(guestItem);

    const existingIndex = mergedItems.findIndex(
      (item) => getCartLineKey(item) === guestKey
    );

    if (existingIndex >= 0) {
      const existingItem = mergedItems[existingIndex];

      const combinedQuantity =
        (Number(existingItem.quantity) || 0) +
        (Number(guestItem.quantity) || 1);

      const stock = getAvailableStock(existingItem);

      mergedItems[existingIndex] = {
        ...existingItem,
        quantity:
          stock === null
            ? combinedQuantity
            : Math.min(combinedQuantity, stock),
      };

      return;
    }

    const newItem = {
      ...guestItem,
      quantity: Number(guestItem.quantity) || 1,
    };

    const stock = getAvailableStock(newItem);

    if (stock !== null) {
      newItem.quantity = Math.min(newItem.quantity, stock);
    }

    if (newItem.quantity > 0) {
      mergedItems.push(newItem);
    }
  });

  return mergedItems;
}

// =====================================================
// API HELPERS
// =====================================================

function getResponsePayload(response) {
  return response?.data ?? response;
}

function getErrorMessage(error, fallback) {
  return error?.message || error?.data?.message || fallback;
}

// =====================================================
// CART PROVIDER
// =====================================================

export function CartProvider({ children }) {
  const [userId, setUserId] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [cartReady, setCartReady] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // ===================================================
  // AUTHENTICATION + CART INITIALIZATION
  // ===================================================

  useEffect(() => {
    let mounted = true;

    const handleAuthChange = (session) => {
      if (!mounted) {
        return;
      }

      const nextUserId = session?.user?.id || null;

      setUserId(nextUserId);

      if (nextUserId) {
        const accountCart = loadCartForUser(nextUserId);
        const guestCart = loadGuestCart();

        const mergedCart = mergeCarts(
          accountCart,
          guestCart
        );

        setCartItems(mergedCart);
        saveCartForUser(nextUserId, mergedCart);

        if (guestCart.length > 0) {
          clearGuestCart();
        }
      } else {
        setCartItems(loadGuestCart());
      }

      setAppliedCoupon(null);
      setCartReady(true);
    };

    const initializeAuth = async () => {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (!mounted) {
          return;
        }

        if (error) {
          console.error(
            "Failed to restore cart user session:",
            error
          );

          handleAuthChange(null);
          return;
        }

        handleAuthChange(data?.session || null);
      } catch (error) {
        console.error(
          "Failed to initialize cart user:",
          error
        );

        if (mounted) {
          handleAuthChange(null);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        handleAuthChange(session);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ===================================================
  // SAVE CART TO LOCAL STORAGE
  // ===================================================

  useEffect(() => {
    if (!cartReady) {
      return;
    }

    if (userId) {
      saveCartForUser(userId, cartItems);
      return;
    }

    saveGuestCart(cartItems);
  }, [userId, cartItems, cartReady]);

  // ===================================================
  // ADD TO CART
  // Supports multiple variants of the same product
  // ===================================================

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product?.id) {
      console.error("Cannot add product without an id.");
      return;
    }

    const safeQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1)
    );

    const variantId = getVariantId(product);

    const normalizedProduct = {
      ...product,
      variant_id: variantId,
      variant_label:
        product.variant_label ??
        product.variantLabel ??
        null,
    };

    const stock = getAvailableStock(normalizedProduct);

    if (stock !== null && stock <= 0) {
      return;
    }

    const lineKey = getCartLineKey(normalizedProduct);

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => getCartLineKey(item) === lineKey
      );

      if (existingItem) {
        const currentQuantity =
          Number(existingItem.quantity) || 0;

        const requestedQuantity =
          currentQuantity + safeQuantity;

        const existingStock = getAvailableStock(
          normalizedProduct
        );

        const finalQuantity =
          existingStock === null
            ? requestedQuantity
            : Math.min(requestedQuantity, existingStock);

        return currentItems.map((item) =>
          getCartLineKey(item) === lineKey
            ? {
                ...item,
                ...normalizedProduct,
                quantity: finalQuantity,
              }
            : item
        );
      }

      const finalQuantity =
        stock === null
          ? safeQuantity
          : Math.min(safeQuantity, stock);

      if (finalQuantity <= 0) {
        return currentItems;
      }

      return [
        ...currentItems,
        {
          ...normalizedProduct,
          quantity: finalQuantity,
        },
      ];
    });

    // The existing coupon was validated against
    // the previous cart.
    setAppliedCoupon(null);
  }, []);

  // ===================================================
  // INCREASE QUANTITY
  // Pass the complete cart item for variant products.
  // ===================================================

  const increaseQuantity = useCallback((productOrItem) => {
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (!matchesCartTarget(item, productOrItem)) {
          return item;
        }

        const currentQuantity =
          Number(item.quantity) || 0;

        const stock = getAvailableStock(item);

        const nextQuantity = currentQuantity + 1;

        if (stock !== null && nextQuantity > stock) {
          return item;
        }

        return {
          ...item,
          quantity: nextQuantity,
        };
      })
    );

    setAppliedCoupon(null);
  }, []);

  // ===================================================
  // DECREASE QUANTITY
  // ===================================================

  const decreaseQuantity = useCallback((productOrItem) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          matchesCartTarget(item, productOrItem)
            ? {
                ...item,
                quantity: Math.max(
                  0,
                  (Number(item.quantity) || 0) - 1
                ),
              }
            : item
        )
        .filter((item) => Number(item.quantity) > 0)
    );

    setAppliedCoupon(null);
  }, []);

  // ===================================================
  // REMOVE ITEM
  // ===================================================

  const removeItem = useCallback((productOrItem) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => !matchesCartTarget(item, productOrItem)
      )
    );

    setAppliedCoupon(null);
  }, []);

  // ===================================================
  // CLEAR CART
  // ===================================================

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);

    if (userId) {
      saveCartForUser(userId, []);
    } else {
      saveGuestCart([]);
    }
  }, [userId]);

  // ===================================================
  // SUBTOTAL
  // ===================================================

  const subtotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;

      return total + price * quantity;
    }, 0);
  }, [cartItems]);

  // ===================================================
  // APPLY COUPON
  // ===================================================

  const applyCoupon = useCallback(
    async (couponCode) => {
      const normalizedCode = String(couponCode || "")
        .trim()
        .toUpperCase();

      if (!normalizedCode) {
        return {
          success: false,
          message: "Please enter a coupon code.",
        };
      }

      if (cartItems.length === 0) {
        return {
          success: false,
          message: "Your cart is empty.",
        };
      }

      try {
        const response = await post("/coupons/validate", {
          code: normalizedCode,
          items: cartItems.map((item) => ({
            productId: item.id,
            quantity: Number(item.quantity) || 1,
          })),
        });

        const payload = getResponsePayload(response);

        if (payload?.success === false) {
          return {
            success: false,
            message:
              payload.message || "Coupon could not be applied.",
          };
        }

        const couponData =
          payload?.coupon ?? payload?.data?.coupon;

        if (!couponData) {
          return {
            success: false,
            message:
              payload?.message ||
              "The server did not return validated coupon details.",
          };
        }

        const rawDiscount =
          payload?.discount ??
          payload?.discountAmount ??
          payload?.discount_amount ??
          couponData?.discount ??
          couponData?.discountAmount ??
          couponData?.discount_amount;

        const discountAmount = Number(rawDiscount);

        if (
          rawDiscount === null ||
          rawDiscount === undefined ||
          rawDiscount === "" ||
          !Number.isFinite(discountAmount) ||
          discountAmount < 0
        ) {
          return {
            success: false,
            message:
              "The server returned an invalid coupon discount.",
          };
        }

        const validatedCoupon = {
          ...couponData,
          code: couponData.code || normalizedCode,
          discountAmount: Math.min(
            subtotal,
            discountAmount
          ),
        };

        setAppliedCoupon(validatedCoupon);

        return {
          success: true,
          message:
            payload?.message || "Coupon applied successfully.",
          coupon: validatedCoupon,
        };
      } catch (error) {
        console.error("Coupon validation failed:", error);

        return {
          success: false,
          message: getErrorMessage(
            error,
            "Unable to validate this coupon. Please try again."
          ),
        };
      }
    },
    [cartItems, subtotal]
  );

  // ===================================================
  // REMOVE COUPON
  // ===================================================

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  // ===================================================
  // DISCOUNT
  // ===================================================

  const discount = useMemo(() => {
    if (!appliedCoupon) {
      return 0;
    }

    const amount = Number(appliedCoupon.discountAmount);

    if (!Number.isFinite(amount) || amount < 0) {
      return 0;
    }

    return Math.min(subtotal, amount);
  }, [subtotal, appliedCoupon]);

  // ===================================================
  // DELIVERY CHARGE
  // ===================================================

  const deliveryCharge = useMemo(() => {
    if (subtotal === 0) {
      return 0;
    }

    return subtotal >= 500 ? 0 : 40;
  }, [subtotal]);

  // ===================================================
  // TOTAL AMOUNT
  // ===================================================

  const totalAmount = useMemo(() => {
    return Math.max(
      0,
      subtotal - discount + deliveryCharge
    );
  }, [subtotal, discount, deliveryCharge]);

  // ===================================================
  // TOTAL ITEMS
  // ===================================================

  const totalItems = useMemo(() => {
    return cartItems.reduce(
      (total, item) =>
        total + (Number(item.quantity) || 0),
      0
    );
  }, [cartItems]);

  // ===================================================
  // CONTEXT VALUE
  // ===================================================

  const value = useMemo(
    () => ({
      cartItems,
      setCartItems,

      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,

      appliedCoupon,
      applyCoupon,
      removeCoupon,

      subtotal,
      discount,
      deliveryCharge,
      totalAmount,
      totalItems,

      isEmpty: cartItems.length === 0,

      userId,
      cartReady,
    }),
    [
      cartItems,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      subtotal,
      discount,
      deliveryCharge,
      totalAmount,
      totalItems,
      userId,
      cartReady,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// =====================================================
// CART HOOKS
// =====================================================

export function useCartContext() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCartContext must be used inside CartProvider."
    );
  }

  return context;
}

export function useCart() {
  return useCartContext();
}

export default CartContext;
