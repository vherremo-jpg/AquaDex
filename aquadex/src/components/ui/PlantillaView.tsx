import React, { useState } from 'react';

interface Nadador {
  id: string;
  nombre: string;
  licencia: string;
  categoria: string;
  estiloPrincipal: string;
}

interface PlantillaViewProps {
  clubNombre: string;
  nadadores?: Nadador[] | null;
  loading: boolean;
  onNadadorClick: (licencia: string) => void;
  onBack: () => void;
  onAddNadador: (nadador: {
    nombre: string;
    licencia: string;
    categoria: string;
    estiloPrincipal: string;
    anoNacimiento?: number;
    pruebas?: string[];
  }) => Promise<void>;
}

const pruebasPorEstilo: Record<string, string[]> = {
  Libres: ['50 libres', '100 libres', '200 libres', '400 libres', '800 libres', '1500 libres'],
  Espalda: ['100 espalda', '200 espalda', '400 espalda'],
  Braza: ['100 braza', '200 braza', '400 braza'],
  Mariposa: ['100 mariposa', '200 mariposa', '400 mariposa']
};

const estilosPrincipales = Object.keys(pruebasPorEstilo);

export const PlantillaView = ({ clubNombre, nadadores = [], loading, onNadadorClick, onBack, onAddNadador }: PlantillaViewProps) => {
  const [nombre, setNombre] = useState('');
  const [licencia, setLicencia] = useState('');
  const [categoria, setCategoria] = useState('Máster +30');
  const [estiloPrincipal, setEstiloPrincipal] = useState('Libres');
  const [anoNacimiento, setAnoNacimiento] = useState('1990');
  const [selectedPruebas, setSelectedPruebas] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({ type: 'idle', text: '' });

  const listaNadadores = Array.isArray(nadadores) ? nadadores : [];
  const availablePruebas = pruebasPorEstilo[estiloPrincipal] || pruebasPorEstilo.Libres;

  const handlePruebaToggle = (prueba: string) => {
    setSelectedPruebas((current) =>
      current.includes(prueba) ? current.filter((item) => item !== prueba) : [...current, prueba]
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage({ type: 'idle', text: '' });

    if (selectedPruebas.length === 0) {
      setStatusMessage({ type: 'error', text: 'Debes seleccionar al menos una prueba.' });
      return;
    }

    try {
      await onAddNadador({
        nombre: nombre.trim(),
        licencia: licencia.trim(),
        categoria: categoria.trim(),
        estiloPrincipal: estiloPrincipal.trim(),
        anoNacimiento: Number(anoNacimiento) || 1990,
        pruebas: selectedPruebas
      });

      setNombre('');
      setLicencia('');
      setCategoria('Máster +30');
      setEstiloPrincipal('Libres');
      setAnoNacimiento('1990');
      setSelectedPruebas([]);
      setStatusMessage({ type: 'success', text: 'Nadador agregado correctamente.' });
    } catch (error: any) {
      setStatusMessage({ type: 'error', text: error?.message || 'No se pudo agregar el nadador.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h2 className="text-2xl font-bold">
          Plantilla: <span className="text-blue-600 dark:text-blue-400">{clubNombre || 'Desconocido'}</span>
        </h2>
        <button 
          onClick={onBack}
          className="text-sm bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 px-3 py-1.5 rounded-md font-medium transition-colors"
        >
          ← Volver a Clubes
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400 animate-pulse text-sm">Cargando nadadores...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {listaNadadores.map((nadador, index) => (
              <div 
                key={nadador.id || nadador.licencia || `nadador-${index}`}
                onClick={() => onNadadorClick(nadador.licencia || '')}
                className="cursor-pointer p-4 rounded-xl bg-white dark:bg-slate-900/40 hover:shadow-sm transition-all"
              >
                <div className="font-bold text-base mb-1">{nadador.nombre || 'Nadador sin nombre'}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">{nadador.categoria || 'Sin Categoría'}</div>
                <div className="flex justify-between text-xs text-slate-400 border-t pt-2 border-slate-100 dark:border-slate-800/50">
                  <span>Esp: {nadador.estiloPrincipal || 'Varios'}</span>
                  <span className="text-blue-500 font-medium">Ver marcas →</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/80 p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-4">Agregar un nuevo nadador</h3>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="font-medium">Nombre completo</span>
                <input
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="Juan Pérez"
                  required
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium">Licencia</span>
                <input
                  value={licencia}
                  onChange={(event) => setLicencia(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="12345678A"
                  required
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium">Categoría</span>
                <input
                  value={categoria}
                  onChange={(event) => setCategoria(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="Máster +30"
                  required
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium">Estilo principal</span>
                <select
                  value={estiloPrincipal}
                  onChange={(event) => {
                    setEstiloPrincipal(event.target.value);
                    setSelectedPruebas([]);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                >
                  {estilosPrincipales.map((estilo) => (
                    <option key={estilo} value={estilo}>{estilo}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm md:col-span-2">
                <span className="font-medium">Pruebas disponibles</span>
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                  {availablePruebas.map((prueba) => (
                    <button
                      type="button"
                      key={prueba}
                      onClick={() => handlePruebaToggle(prueba)}
                      className={`rounded-2xl border px-3 py-2 text-left text-sm transition ${selectedPruebas.includes(prueba) ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}
                    >
                      {prueba}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Selecciona las pruebas en las que quieres anotar al nadador.</p>
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium">Año de nacimiento</span>
                <input
                  type="number"
                  value={anoNacimiento}
                  onChange={(event) => setAnoNacimiento(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="1990"
                  min={1900}
                  max={2026}
                />
              </label>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Guardar nadador'}
                </button>
              </div>

              {statusMessage.type !== 'idle' && (
                <div className={`md:col-span-2 rounded-xl px-4 py-3 text-sm ${statusMessage.type === 'success' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' : 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300'}`}>
                  {statusMessage.text}
                </div>
              )}
            </form>
          </div>
        </>
      )}
    </div>
  );
};