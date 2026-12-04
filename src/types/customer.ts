export interface Customer {
  id: string;
  name: string;
  email: string;
  role?: "CUSTOMER";
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface UpdateCustomerInput {
  name?: string;
  email?: string;
}
