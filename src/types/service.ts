export interface ServiceItem {
  id: string;
  title: string;
  description?: string | null;
  category?: string;
  price: number | string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface CreateServiceInput {
  title: string;
  category: string;
  price: number;
  description?: string;
}

export interface UpdateServiceInput {
  title?: string;
  description?: string;
  category?: string;
  price?: number;
  isActive?: boolean;
}
