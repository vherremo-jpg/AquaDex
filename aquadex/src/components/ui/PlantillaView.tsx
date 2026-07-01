import React, { useState } from 'react';

interface Nadador {
  id: string;
  nombre: string;
  licencia: string;
  categoria: string;
  estiloPrincipal: string;
  sexo: 'M' | 'F';
}

interface EventEntry {
  prueba: string;
  tiempo?: string;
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
    sexo: 'M' | 'F';
    estiloPrincipal: string;
    anoNacimiento: number;
    pruebas?: EventEntry[];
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
  const [sexo, setSexo] = useState<'M' | 'F'>('M');
  const [estiloPrincipal, setEstiloPrincipal] = useState('Libres');
  const [anoNacimiento, setAnoNacimiento] = useState('1990');
  const [selectedPruebas, setSelectedPruebas] = useState<string[]>([]);
  const [pruebaTiempos, setPruebaTiempos] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({ type: 'idle', text: '' });

  const listaNadadores = Array.isArray(nadadores) ? nadadores : [];
  const availablePruebas = pruebasPorEstilo[estiloPrincipal] || pruebasPorEstilo.Libres;

  const handlePruebaToggle = (prueba: string) => {
    setSelectedPruebas((current) =>
      current.includes(prueba) ? current.filter((item) => item !== prueba) : [...current, prueba]
    );
  };

  const handleTiempoChange = (prueba: string, value: string) => {
    setPruebaTiempos((current) => ({
      ...current,
      [prueba]: value
    }));

    if (value.trim() && !selectedPruebas.includes(prueba)) {
      setSelectedPruebas((current) => [...current, prueba]);
    }

    if (!value.trim()) {
      setSelectedPruebas((current) => current.filter((item) => item !== prueba));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage({ type: 'idle', text: '' });

    if (selectedPruebas.length === 0) {
      setStatusMessage({ type: 'error', text: 'Debes seleccionar al menos una prueba.' });
      return;
    }

    try {
      const pruebasAEnviar = selectedPruebas
        .map((prueba) => ({
          prueba,
          tiempo: pruebaTiempos[prueba]?.trim() || ''
        }))
        .filter((item) => item.tiempo.length > 0);

      if (pruebasAEnviar.length === 0) {
        setStatusMessage({ type: 'error', text: 'Debes completar el tiempo de al menos una prueba.' });
        return;
      }

      await onAddNadador({
        nombre: nombre.trim(),
        licencia: licencia.trim(),
        sexo,
        estiloPrincipal: estiloPrincipal.trim(),
        anoNacimiento: Number(anoNacimiento) || 1990,
        pruebas: pruebasAEnviar
      });

      setNombre('');
      setLicencia('');
      setSexo('M');
      setEstiloPrincipal('Libres');
      setAnoNacimiento('1990');
      setSelectedPruebas([]);
      setPruebaTiempos({});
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
            {listaNadadores.map((nadador, index) => {
              const cardClasses = nadador.sexo === 'F'
                ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-violet-500 bg-violet-50/70 dark:border-violet-400 dark:bg-violet-950/30 text-violet-900 dark:text-violet-200';

              return (
                <div 
                  key={nadador.id || nadador.licencia || `nadador-${index}`}
                  onClick={() => onNadadorClick(nadador.licencia || '')}
                  className={`cursor-pointer p-4 rounded-xl border hover:shadow-sm transition-all ${cardClasses}`}
                >
                  <div className="font-bold text-base mb-1">{nadador.nombre || 'Nadador sin nombre'}</div>
                  <div className="text-xs mb-2">{nadador.categoria || 'Sin Categoría'}</div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase">
                    <span className="rounded-full border border-current px-2 py-1">{nadador.sexo === 'F' ? 'Femenino' : 'Masculino'}</span>
                    <span className="rounded-full bg-white/90 px-2 py-1 text-slate-700 dark:bg-slate-950/60 dark:text-slate-100">{nadador.estiloPrincipal || 'Varios'}</span>
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-slate-600 dark:text-slate-300 border-t pt-2 border-slate-200 dark:border-slate-800/50">
                    <span>{nadador.licencia}</span>
                    <span className="font-medium">Ver marcas →</span>
                  </div>
                </div>
              );
            })}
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
                <span className="font-medium">Sexo</span>
                <select
                  value={sexo}
                  onChange={(event) => setSexo(event.target.value as 'M' | 'F')}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                >
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-medium">Estilo principal</span>
                <select
                  value={estiloPrincipal}
                  onChange={(event) => {
                    setEstiloPrincipal(event.target.value);
                    setSelectedPruebas([]);
                    setPruebaTiempos({});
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
                <span className="font-medium">Pruebas nadadas</span>
                <div className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                  {availablePruebas.map((prueba) => {
                    const selected = selectedPruebas.includes(prueba);
                    return (
                      <div
                        key={prueba}
                        className={`grid gap-2 rounded-2xl border px-3 py-3 transition-all ${selected ? 'border-teal-500 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/40' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handlePruebaToggle(prueba)}
                            className={`font-semibold text-left text-sm ${selected ? 'text-teal-700 dark:text-teal-200' : 'text-slate-700 dark:text-slate-200'}`}
                          >
                            {prueba}
                          </button>
                          <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${selected ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
                            {selected ? 'Seleccionado' : 'No seleccionado'}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={pruebaTiempos[prueba] || ''}
                          onChange={(event) => handleTiempoChange(prueba, event.target.value)}
                          placeholder="Tiempo (ej. 00:27.45)"
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-white text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Selecciona las pruebas con tiempo registrado. Si no completas el tiempo, no se incluirá.</p>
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
                  required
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