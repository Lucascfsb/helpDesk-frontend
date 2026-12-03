export interface Technician {
  id: string;
  name: string;
  email: string;
  role?: "TECHNICIAN";
  avatarUrl?: string | null;
  availableHours: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTechnicianInput {
  name: string;
  email: string;
  password: string;
  availableHours: string[];
}

export interface UpdateTechnicianInput {
  name: string;
  email: string;
  availableHours: string[];
}
