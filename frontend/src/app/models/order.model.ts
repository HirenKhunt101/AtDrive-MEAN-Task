export interface Order {
  _id?: string;
  userId: number;
  productIds: string[];
  totalAmount: number;
  createdAt?: string;
  updatedAt?: string;
}
