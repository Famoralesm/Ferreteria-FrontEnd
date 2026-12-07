export interface CreateProductRequest {
  sku: string;
  name: string;
  description?: string;

  price: number;
  targetProfitPercentage?: number | null;
  wholesalePrice?: number | null;
  wholesaleMinQuantity?: number | null;
  minimumSaleQuantity: number;
  saleQuantityIncrement: number;

  active?: boolean;
  category?: string;
  brand?: string;
  brandId: number;
}