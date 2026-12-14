export type InscriptionStatus = "en_attente" | "contacte" | "valide" | "annule";

export interface InscriptionRequest {
  id: string;
  fullName: string;
  gender: "garcon" | "fille";
  age: number;
  phone: string;
  program: string;
  programLabel: string;
  status: InscriptionStatus;
  createdAt: string;
}
