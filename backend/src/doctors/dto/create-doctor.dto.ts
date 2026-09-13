export class CreateDoctorDto {
  userId!: number;
  specialty!: string;
  hospital!: string;
  experience!: number;
  description?: string;
}
