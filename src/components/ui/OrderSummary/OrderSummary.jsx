// export default function OrderSummary({
//   items,
//   subtotal,
//   discount = 0,
//   delivery = 0,
// }) {
//   const total = subtotal - discount + delivery;

//   return (
//     <div className="order-summary-box">
//       <h2>Order Summary</h2>

//       <div className="summary-items">
//         {items.map((item) => (
//           <div className="summary-item" key={item.id}>
//             <div>
//               <strong>{item.name}</strong>
//               <span>
//                 {item.quantity} × ₹{item.price}
//               </span>
//             </div>

//             <strong>
//               ₹{item.price * item.quantity}
//             </strong>
//           </div>
//         ))}
//       </div>

//       <div className="summary-line">
//         <span>Subtotal</span>
//         <span>₹{subtotal}</span>
//       </div>

//       <div className="summary-line">
//         <span>Discount</span>
//         <span className="discount-text">
//           -₹{discount}
//         </span>
//       </div>

//       <div className="summary-line">
//         <span>Delivery</span>
//         <span>
//           {delivery === 0 ? "FREE" : `₹${delivery}`}
//         </span>
//       </div>

//       <div className="summary-total">
//         <span>Total</span>
//         <strong>₹{total}</strong>
//       </div>
//     </div>
//   );
// }


export default function OrderSummary({
  items,
  subtotal,
  discount = 0,
  delivery = 0,
}) {
  const formatPrice = (value) => {
    const amount = Number(value || 0);

    return (Number.isFinite(amount) ? amount : 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  const total =
    Number(subtotal || 0) -
    Number(discount || 0) +
    Number(delivery || 0);

  return (
    <div className="order-summary-box">
      <h2>Order Summary</h2>

      <div className="summary-items">
        {items.map((item) => {
          const variantId =
            item.variant_id ??
            item.variantId ??
            "legacy";

          const packSize =
            item.variant_label ||
            item.size ||
            item.unit ||
            "1 unit";

          const price = Number(item.price || 0);
          const quantity = Number(item.quantity || 0);
          const itemTotal = price * quantity;

          return (
            <div
              className="summary-item"
              key={`${item.id}-${variantId}`}
            >
              <div>
                <strong>{item.name}</strong>

                <span>
                  Pack Size: {packSize}
                </span>

                <span>
                  {quantity} × ₹{formatPrice(price)}
                </span>
              </div>

              <strong>
                ₹{formatPrice(itemTotal)}
              </strong>
            </div>
          );
        })}
      </div>

      <div className="summary-line">
        <span>Subtotal</span>
        <span>₹{formatPrice(subtotal)}</span>
      </div>

      <div className="summary-line">
        <span>Discount</span>
        <span className="discount-text">
          -₹{formatPrice(discount)}
        </span>
      </div>

      <div className="summary-line">
        <span>Delivery</span>
        <span>
          {Number(delivery) === 0
            ? "FREE"
            : `₹${formatPrice(delivery)}`}
        </span>
      </div>

      <div className="summary-total">
        <span>Total</span>
        <strong>₹{formatPrice(total)}</strong>
      </div>
    </div>
  );
}
