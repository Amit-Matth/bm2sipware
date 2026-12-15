export const inr = n => {
  const num = Math.round(Number(n || 0));
  return '₹' + num.toLocaleString('en-IN');
};

export const DELIVERY_FEE_PER_UNIT = 30;
export const HANDLING_FEE_PER_UNIT = 20;
export const GIFT_PACKAGING_PER_UNIT = 47;

export const calcDeliveryFee = (qty, mode) => mode === 'cod' ? 30 : 0;
export const calcHandlingFee = (qty, mode) => mode === 'cod' ? 20 : 0;
export const calcGiftFee = (qty, giftEnabled, unitCharge = 47) => giftEnabled ? Math.round((qty || 0) * unitCharge) : 0;

export const SHIPPING = sub => 0;
export const COD_FEE = 0;
