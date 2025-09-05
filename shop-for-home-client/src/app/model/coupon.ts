export interface Coupon {
  id: number;
  code: string;
  discountAmount: number;
  expiryDate: string;
  isActive: boolean;
}