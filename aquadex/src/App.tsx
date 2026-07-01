import { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import SideRays from './components/ui/SideRays';

// Importación de las nuevas vistas modulares
import { HomeView } from './components/ui/HomeView';
import { PlantillaView } from './components/ui/PlantillaView';
import { PerfilView } from './components/ui/PerfilView';

interface Club {
  id: string;
  nombre: string;
  piscinaSede: string;
  _count?: { nadadores: number };
}

interface Nadador {
  id: string;
  nombre: string;
  licencia: string;
  categoria: string;
  estiloPrincipal: string;
  sexo: 'M' | 'F';
}

interface PerfilCompleto {
  nombre: string;
  categoria: string;
  licencia: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
  club: {
    nombre: string;
    piscinaSede: string;
    entrenador: string;
  };
  marcas: Array<{ id: string; prueba: string; tiempo: string; fecha: string; lugar: string }>;
}

interface EventEntry {
  prueba: string;
  tiempo?: string;
}

interface NewNadadorInput {
  nombre: string;
  licencia: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
  pruebas?: EventEntry[];
}

interface NewMarcaInput {
  prueba: string;
  tiempo: string;
  fecha?: string;
  lugar?: string;
  relevo?: boolean;
  integrantes?: string[];
}

interface NewMarcaResult {
  success: boolean;
  created: number;
  categoriaRelevo?: string;
  sumEdad?: number;
}

interface UpdateNadadorInput {
  nombre: string;
  sexo: 'M' | 'F';
  estiloPrincipal: string;
  anoNacimiento: number;
}

interface UpdateMarcaInput {
  prueba: string;
  tiempo: string;
  fecha?: string;
  lugar?: string;
}

function App() {
  // Estados de Navegación Manual
  const [view, setView] = useState<'clubs' | 'nadadores' | 'perfil'>('clubs');
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const [selectedClubNombre, setSelectedClubNombre] = useState<string>('');
  const [selectedLicencia, setSelectedLicencia] = useState<string | null>(null);

  // Estados de Almacenamiento de Datos
  const [clubs, setClubs] = useState<Club[]>([]);
  const [nadadores, setNadadores] = useState<Nadador[]>([]);
  const [perfil, setPerfil] = useState<PerfilCompleto | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadClubs = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:4000/api/clubs');
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Error cargando clubes: ${res.status} ${body}`);
      }
      const data = await res.json();
      setClubs(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadNadadores = async (clubId: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/club/${clubId}/nadadores`);
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Error cargando nadadores: ${res.status} ${body}`);
      }
      const data = await res.json();
      setNadadores(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClubs();
  }, []);

  useEffect(() => {
    if (!selectedClubId) return;
    loadNadadores(selectedClubId);
  }, [selectedClubId]);

  const loadPerfil = async (licencia: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/nadador/${licencia}`);
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Error cargando perfil: ${res.status} ${body}`);
      }
      const data = await res.json();
      setPerfil(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNadador = async (input: NewNadadorInput) => {
    if (!selectedClubId) {
      throw new Error('No se ha seleccionado ningún club.');
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/club/${selectedClubId}/nadadores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Error guardando nadador: ${res.status} ${text}`);
      }

      await loadNadadores(selectedClubId);
      await loadClubs();
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateNadador = async (input: UpdateNadadorInput) => {
    if (!selectedLicencia) {
      throw new Error('No se ha seleccionado ningún nadador.');
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/nadador/${selectedLicencia}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Error actualizando nadador: ${res.status} ${text}`);
      }

      await loadPerfil(selectedLicencia);
      if (selectedClubId) await loadNadadores(selectedClubId);
      await loadClubs();
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMarca = async (marcaId: string, input: UpdateMarcaInput): Promise<void> => {
    if (!selectedLicencia) {
      throw new Error('No se ha seleccionado ningún nadador.');
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/marca/${marcaId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(`Error actualizando marca: ${res.status} ${body?.error || JSON.stringify(body)}`);
      }

      await loadPerfil(selectedLicencia);
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleAddMarca = async (input: NewMarcaInput): Promise<NewMarcaResult> => {
    if (!selectedLicencia) {
      throw new Error('No se ha seleccionado ningún nadador.');
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000/api/nadador/${selectedLicencia}/marcas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(`Error guardando marca: ${res.status} ${body?.error || JSON.stringify(body)}`);
      }

      await loadPerfil(selectedLicencia);
      return body;
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedLicencia) return;
    loadPerfil(selectedLicencia);
  }, [selectedLicencia]);

  return (
    <ThemeProvider>
      <div className="relative min-h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.08),transparent_20%)]">
        <SideRays
          className="pointer-events-none absolute inset-0 opacity-80"
          speed={2.3}
          rayColor1="#dbeafe"
          rayColor2="#bfdbfe"
          intensity={1.15}
          spread={1.8}
          origin="top-right"
          tilt={-10}
          saturation={1.2}
          blend={0.62}
          falloff={1.8}
          opacity={0.35}
        />
        <div className="relative z-10 flex flex-col p-4 md:p-8">
          {/* Navbar superior */}
          <header className="max-w-5xl w-full mx-auto flex justify-between items-center mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="cursor-pointer" onClick={() => setView('clubs')}>
              <h1 className="text-3xl font-bold tracking-tight text-blue-600 dark:text-blue-400">🏊‍♂️ AquaDex</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Gestiona clubes, conecta nadadores y analiza datos</p>
            </div>
            <ThemeToggle />
          </header>

          {/* Zona de Renderizado de Pantallas */}
          <main className="max-w-5xl w-full mx-auto">
            {error && (
              <div className="bg-red-100 dark:bg-red-950/40 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-4 text-sm">
                ⚠️ Fallo en AquaServer. Asegúrate de tener Fastify encendido.
              </div>
            )}

            {/* Enrutador lógico basado en componentes limpios */}
            {view === 'clubs' && (
              <HomeView 
                clubs={clubs} 
                loading={loading}
                onClubClick={(id, nombre) => {
                  setSelectedClubId(id);
                  setSelectedClubNombre(nombre);
                  setView('nadadores');
                }} 
              />
            )}

            {view === 'nadadores' && (
              <PlantillaView 
                clubNombre={selectedClubNombre} 
                nadadores={nadadores} 
                loading={loading} 
                onNadadorClick={(licencia) => {
                  setSelectedLicencia(licencia);
                  setView('perfil');
                }}
                onBack={() => setView('clubs')}
                onAddNadador={handleCreateNadador}
              />
            )}

            {view === 'perfil' && (
              <PerfilView 
                perfil={perfil} 
                loading={loading} 
                onBack={() => setView('nadadores')} 
                onAddMarca={handleAddMarca}
                onUpdateNadador={handleUpdateNadador}
                onUpdateMarca={handleUpdateMarca}
              />
            )}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;