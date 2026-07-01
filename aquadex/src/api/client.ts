// Cliente central de la API de AquaServer.
// Toda llamada al backend pasa por aquí: si cambia la URL del servidor,
// solo hay que tocar una variable de entorno, no cada componente.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface Club {
  id: string;
  nombre: string;
  piscinaSede: string;
  _count?: { nadadores: number };
}

export interface Nadador {
  id: string;
  nombre: string;
  codigo: string;
  categoria: string;
  estiloPrincipal: string;
  sexo: 'M' | 'F';
}

export interface Marca {
  id: string;
  prueba: string;
  tiempo: string;
  fecha: string;
  lugar: string;
}

export interface PerfilCompleto {
  nombre: string;
  categoria: string;
  codigo: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
  club: {
    nombre: string;
    piscinaSede: string;
    entrenador: string;
  };
  marcas: Marca[];
}

export interface EventEntry {
  prueba: string;
  tiempo?: string;
}

export interface NewNadadorInput {
  nombre: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
  pruebas?: EventEntry[];
}

export interface NewMarcaInput {
  prueba: string;
  tiempo: string;
  fecha?: string;
  lugar?: string;
  relevo?: boolean;
  integrantes?: string[];
}

export interface NewMarcaResult {
  success: boolean;
  created: number;
  categoriaRelevo?: string;
  sumEdad?: number;
}

export interface UpdateNadadorInput {
  nombre: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
}

export interface UpdateMarcaInput {
  prueba: string;
  tiempo: string;
  fecha?: string;
  lugar?: string;
}

class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
      ...init
    });
  } catch {
    // El backend no responde en absoluto (no arrancado / red cortada).
    throw new ApiError('No se pudo contactar con AquaServer. Comprueba que el backend esté encendido (npm run dev en aqua-server).');
  }

  let body: any = null;
  try {
    body = await res.json();
  } catch {
    // Respuesta sin cuerpo JSON (p.ej. error 500 de bajo nivel); seguimos con body = null.
  }

  if (!res.ok) {
    throw new ApiError(body?.error || `Error ${res.status} al llamar a ${path}`);
  }

  return body as T;
}

export const api = {
  getClubs: () => request<Club[]>('/api/clubs'),

  getNadadoresByClub: (clubId: string) => request<Nadador[]>(`/api/club/${clubId}/nadadores`),

  getPerfil: (codigo: string) => request<PerfilCompleto>(`/api/nadador/${codigo}`),

  createNadador: (clubId: string, input: NewNadadorInput) =>
    request<Nadador>(`/api/club/${clubId}/nadadores`, {
      method: 'POST',
      body: JSON.stringify(input)
    }),

  updateNadador: (codigo: string, input: UpdateNadadorInput) =>
    request<Nadador>(`/api/nadador/${codigo}`, {
      method: 'PUT',
      body: JSON.stringify(input)
    }),

  addMarca: (codigo: string, input: NewMarcaInput) =>
    request<NewMarcaResult>(`/api/nadador/${codigo}/marcas`, {
      method: 'POST',
      body: JSON.stringify(input)
    }),

  updateMarca: (marcaId: string, input: UpdateMarcaInput) =>
    request<Marca>(`/api/marca/${marcaId}`, {
      method: 'PUT',
      body: JSON.stringify(input)
    })
};
