export class CreateMedicalRecordDto {
  appointmentId!: number;

  diagnosis!: string;

  note?: string;
}
