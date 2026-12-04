const FREE_SHIPPING_THRESHOLD = 2999;
const STANDARD_DELIVERY_FEE = 149;
const GST_RATE = 0.12;

const COUPONS = {
  VELOUR10: 0.1,
  WELCOME15: 0.15,
};

function calculateOrderTotals(rawItemsPrice, rawPromoCode = '') {
  const itemsPrice = Math.max(0, Math.round(Number(rawItemsPrice) || 0));
  const code = String(rawPromoCode || '').trim().toUpperCase();
  const discountRate = COUPONS[code] || 0;
  const discountPrice = Math.round(itemsPrice * discountRate);
  const discountedSubtotal = Math.max(0, itemsPrice - discountPrice);

  const shippingPrice =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  const taxPrice = Math.round(discountedSubtotal * GST_RATE);
  const totalPrice = discountedSubtotal + shippingPrice + taxPrice;

  return {
    promoCode: discountRate > 0 ? code : '',
    discountPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
  };
}

module.exports = {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  GST_RATE,
  COUPONS,
  calculateOrderTotals,
};
