// // // "use client";

// // // import { useState } from "react";
// // // import Image from "next/image";
// // // import QuantityControl from "./QuantityControl";

// // // export default function CartItem({
// // //   item,
// // //   onIncrease,
// // //   onDecrease,
// // //   onRemove,
// // // }) {
// // //   const [imageSrc, setImageSrc] = useState(item.image || "/logo.jpeg");

// // //   return (
// // //     <div className="cart-item">
// // //       <div className="cart-product-image">
// // //         <Image
// // //           src={imageSrc}
// // //           alt={item.name || "Product"}
// // //           fill
// // //           sizes="110px"
// // //           onError={() => setImageSrc("/logo.jpeg")}
// // //         />
// // //       </div>

// // //       <div className="cart-product-details">
// // //         {item.category && (
// // //           <span className="cart-product-category">
// // //             {item.category}
// // //           </span>
// // //         )}

// // //         <h3>{item.name}</h3>

// // //         <p>Pack Size: {item.size || "1 unit"}</p>

// // //         <strong>₹{item.price}</strong>
// // //       </div>

// // //       <QuantityControl
// // //         quantity={item.quantity}
// // //         onIncrease={() => onIncrease(item.id)}
// // //         onDecrease={() => onDecrease(item.id)}
// // //       />

// // //       <div className="item-total">
// // //         <strong>₹{item.price * item.quantity}</strong>

// // //         <button
// // //           type="button"
// // //           className="remove-item"
// // //           onClick={() => onRemove(item.id)}
// // //           aria-label={`Remove ${item.name} from cart`}
// // //         >
// // //           Remove
// // //         </button>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // "use client";

// // import { useState } from "react";
// // import Image from "next/image";
// // import QuantityControl from "./QuantityControl";

// // export default function CartItem({
// //   item,
// //   onIncrease,
// //   onDecrease,
// //   onRemove,
// // }) {
// //   const [imageSrc, setImageSrc] = useState(
// //     item.image || item.image_url || "/logo.jpeg"
// //   );

// //   const packSize =
// //     item.variant_label ||
// //     item.size ||
// //     item.unit ||
// //     "1 unit";

// //   const itemTotal = Number(item.price || 0) * Number(item.quantity || 0);

// //   return (
// //     <div className="cart-item">
// //       <div className="cart-product-image">
// //         <Image
// //           src={imageSrc}
// //           alt={item.name || "Product"}
// //           fill
// //           sizes="110px"
// //           onError={() => setImageSrc("/logo.jpeg")}
// //         />
// //       </div>

// //       <div className="cart-product-details">
// //         {item.category && (
// //           <span className="cart-product-category">
// //             {item.category}
// //           </span>
// //         )}

// //         <h3>{item.name}</h3>

// //         <p>Pack Size: {packSize}</p>

// //         <strong>
// //           ₹{Number(item.price || 0).toFixed(2)}
// //         </strong>
// //       </div>

// //       <QuantityControl
// //         quantity={item.quantity}
// //         onIncrease={() => onIncrease(item)}
// //         onDecrease={() => onDecrease(item)}
// //       />

// //       <div className="item-total">
// //         <strong>₹{itemTotal.toFixed(2)}</strong>

// //         <button
// //           type="button"
// //           className="remove-item"
// //           onClick={() => onRemove(item)}
// //           aria-label={`Remove ${item.name} (${packSize}) from cart`}
// //         >
// //           Remove
// //         </button>
// //       </div>
// //     </div>
// //   );
// // }


// "use client";

// import { useState } from "react";
// import Image from "next/image";
// import QuantityControl from "./QuantityControl";

// export default function CartItem({
//   item,
//   onIncrease,
//   onDecrease,
//   onRemove,
// }) {
//   const [imageSrc, setImageSrc] = useState(
//     item.image || item.image_url || null
//   );

//   const packSize =
//     item.variant_label ||
//     item.size ||
//     item.unit ||
//     "1 unit";

//   const itemTotal =
//     Number(item.price || 0) * Number(item.quantity || 0);

//   return (
//     <div className="cart-item">
//       <div className="cart-product-image">
//         {imageSrc && (
//           <Image
//             src={imageSrc}
//             alt={item.name || "Product"}
//             fill
//             sizes="110px"
//             unoptimized
//             onError={() => setImageSrc(null)}
//           />
//         )}
//       </div>

//       <div className="cart-product-details">
//         {item.category && (
//           <span className="cart-product-category">
//             {item.category}
//           </span>
//         )}

//         <h3>{item.name}</h3>

//         <p>Pack Size: {packSize}</p>

//         <strong>
//           ₹{Number(item.price || 0).toFixed(2)}
//         </strong>
//       </div>

//       <QuantityControl
//         quantity={item.quantity}
//         onIncrease={() => onIncrease(item)}
//         onDecrease={() => onDecrease(item)}
//       />

//       <div className="item-total">
//         <strong>
//           ₹{itemTotal.toFixed(2)}
//         </strong>

//         <button
//           type="button"
//           className="remove-item"
//           onClick={() => onRemove(item)}
//           aria-label={`Remove ${item.name} (${packSize}) from cart`}
//         >
//           Remove
//         </button>
//       </div>
//     </div>
//   );
// }


"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QuantityControl from "./QuantityControl";
import { getProductUrl } from "@/utils/productUrl";

export default function CartItem({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}) {
  const [imageSrc, setImageSrc] = useState(
    item.image || item.image_url || null
  );

  const productUrl = getProductUrl(item);

  const packSize =
    item.variant_label ||
    item.size ||
    item.unit ||
    "1 unit";

  const itemTotal =
    Number(item.price || 0) * Number(item.quantity || 0);

  return (
    <div className="cart-item">
      <div className="cart-product-image">
        {imageSrc && (
          <Link
            href={productUrl}
            aria-label={`View ${item.name || "product"}`}
          >
            <Image
              src={imageSrc}
              alt={item.name || "Product"}
              fill
              sizes="110px"
              unoptimized
              onError={() => setImageSrc(null)}
            />
          </Link>
        )}
      </div>

      <div className="cart-product-details">
        {item.category && (
          <span className="cart-product-category">
            {item.category}
          </span>
        )}

        <h3>
          <Link href={productUrl}>
            {item.name}
          </Link>
        </h3>

        <p>Pack Size: {packSize}</p>

        <strong>
          ₹{Number(item.price || 0).toFixed(2)}
        </strong>
      </div>

      <QuantityControl
        quantity={item.quantity}
        onIncrease={() => onIncrease(item)}
        onDecrease={() => onDecrease(item)}
      />

      <div className="item-total">
        <strong>
          ₹{itemTotal.toFixed(2)}
        </strong>

        <button
          type="button"
          className="remove-item"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item.name} (${packSize}) from cart`}
        >
          Remove
        </button>
      </div>
    </div>
  );
}
