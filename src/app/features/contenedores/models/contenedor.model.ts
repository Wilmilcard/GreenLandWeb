export interface Contenedor {
  id: number;
  prefijo: string | null;
  numero: string | null;
  digitoControl: string | null;
  idNaviera: number | null;
  fechaFabricacion: string | null;
  tara: number | null;
}

export interface ContenedorRequest {
  prefijo: string | null;
  numero: string | null;
  digitoControl: string | null;
  idNaviera: number | null;
  fechaFabricacion: string | null;
  tara: number | null;
}
