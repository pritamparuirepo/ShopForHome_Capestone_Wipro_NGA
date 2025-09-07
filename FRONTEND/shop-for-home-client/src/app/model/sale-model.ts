export interface SalesReport {
  totalSales: number;
  totalOrders: number;
  topSellingProducts: TopSellingProduct[];
}

export interface TopSellingProduct {
  productId: number;
  productName: string;
  quantitySold: number;
  totalRevenue: number;
}