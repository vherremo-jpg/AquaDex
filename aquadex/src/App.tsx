import { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import SideRays from './components/ui/SideRays';

import { HomeView } from './components/ui/HomeView';
import { PlantillaView } from './components/ui/PlantillaView';
import { PerfilView } from './components/ui/PerfilView';

import {
  api,
  type Club,
  type Nadador,
  type PerfilCompleto,
  type NewNadadorInput,
  type NewMarcaInput,
  type UpdateNadadorInput,
  type UpdateMarcaInput
} from './api/client';

type View = 'clubs' | 'nadadores' | 'perfil';

function App() {
  const [view, setView] = useState<View>('clubs');
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const [selectedClubNombre, setSelectedClubNombre] = useState<string>('');
  const [selectedCodigo, setSelectedCodigo] = useState<string | null>(null);

  const [clubs, setClubs] = useState<Club[]>([]);
  const [nadadores, setNadadores] = useState<Nadador[]>([]);
  const [perfil, setPerfil] = useState<PerfilCompleto | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Envuelve cualquier llamada a la API: gestiona loading/error de forma uniforme
  // para no repetir el mismo try/catch/finally en cada handler.
  const runRequest = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setError(null);
    setLoading(true);
    try {
      return await fn();
    } catch (err: any) {
      setError(err.message);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  const loadClubs = () => runRequest(async () => setClubs(await api.getClubs()));

  const loadNadadores = (clubId: string) =>
    runRequest(async () => setNadadores(await api.getNadadoresByClub(clubId)));

  const loadPerfil = (codigo: string) =>
    runRequest(async () => setPerfil(await api.getPerfil(codigo)));

  useEffect(() => {
    loadClubs();
  }, []);

  useEffect(() => {
    if (selectedClubId) loadNadadores(selectedClubId);
  }, [selectedClubId]);

  useEffect(() => {
    if (selectedCodigo) loadPerfil(selectedCodigo);
  }, [selectedCodigo]);

  const handleCreateNadador = async (input: NewNadadorInput) => {
    if (!selectedClubId) throw new Error('No se ha seleccionado ningún club.');
    await api.createNadador(selectedClubId, input);
    await loadNadadores(selectedClubId);
    await loadClubs();
  };

  const handleUpdateNadador = async (input: UpdateNadadorInput) => {
    if (!selectedCodigo) throw new Error('No se ha seleccionado ningún nadador.');
    await api.updateNadador(selectedCodigo, input);
    await loadPerfil(selectedCodigo);
    if (selectedClubId) await loadNadadores(selectedClubId);
    await loadClubs();
  };

  const handleUpdateMarca = async (marcaId: string, input: UpdateMarcaInput) => {
    if (!selectedCodigo) throw new Error('No se ha seleccionado ningún nadador.');
    await api.updateMarca(marcaId, input);
    await loadPerfil(selectedCodigo);
  };

  const handleAddMarca = async (input: NewMarcaInput) => {
    if (!selectedCodigo) throw new Error('No se ha seleccionado ningún nadador.');
    const result = await api.addMarca(selectedCodigo, input);
    await loadPerfil(selectedCodigo);
    return result;
  };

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
          <header className="max-w-5xl w-full mx-auto flex justify-between items-center mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="cursor-pointer" onClick={() => setView('clubs')}>
              <h1 className="text-3xl font-bold tracking-tight text-blue-600 dark:text-blue-400">🏊‍♂️ AquaDex</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Gestiona clubes, conecta nadadores y analiza datos</p>
            </div>
            <ThemeToggle />
          </header>

          <main className="max-w-5xl w-full mx-auto">
            {error && (
              <div className="bg-red-100 dark:bg-red-950/40 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-4 text-sm">
                ⚠️ {error}
              </div>
            )}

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
                onNadadorClick={(codigo) => {
                  setSelectedCodigo(codigo);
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
