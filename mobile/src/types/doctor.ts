export interface Doctor {
  id: number;
  userId: number;

  specialty: string;
  hospital: string;
  experience: number;

  description?: string;
  rating: number;

  user?: {
    id: number;
    fullName: string;
    email?: string;
    phone?: string;
  };
}
