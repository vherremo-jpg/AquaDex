import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Table } from '../ui/Table';

interface Marca {
  id: string;
  prueba: string;
  tiempo: string;
  fecha: string;
  lugar: string;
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
  marcas: Marca[];
}

interface PerfilViewProps {
  perfil: PerfilCompleto | null;
  loading: boolean;
  onBack: () => void;
  onAddMarca: (input: {
    prueba: string;
    tiempo: string;
    fecha?: string;
    lugar?: string;
    relevo?: boolean;
    integrantes?: string[];
  }) => Promise<{ categoriaRelevo?: string; sumEdad?: number }>;
  onUpdateNadador: (input: {
    nombre: string;
    sexo: 'M' | 'F';
    estiloPrincipal: string;
    anoNacimiento: number;
  }) => Promise<void>;
  onUpdateMarca: (marcaId: string, input: {
    prueba: string;
    tiempo: string;
    fecha?: string;
    lugar?: string;
  }) => Promise<any>;
}

const pruebasPorEstilo: Record<string, string[]> = {
  Libres: ['50 libres', '100 libres', '200 libres', '400 libres', '800 libres', '1500 libres'],
  Espalda: ['100 espalda', '200 espalda', '400 espalda'],
  Braza: ['100 braza', '200 braza', '400 braza'],
  Mariposa: ['100 mariposa', '200 mariposa', '400 mariposa']
};

const estilosPrincipales = Object.keys(pruebasPorEstilo);

export const PerfilView = ({ perfil, loading, onBack, onAddMarca, onUpdateNadador, onUpdateMarca }: PerfilViewProps) => {
  const [showForm, setShowForm] = useState(false);
  const [prueba, setPrueba] = useState('');
  const [tiempo, setTiempo] = useState('00:00.00');
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [lugar, setLugar] = useState('Pendiente');
  const [relevo, setRelevo] = useState(false);
  const [integrantes, setIntegrantes] = useState(['', '', '']);
  const [message, setMessage] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({ type: 'idle', text: '' });

  const [editingNadador, setEditingNadador] = useState(false);
  const [editNombre, setEditNombre] = useState('');
  const [editSexo, setEditSexo] = useState<'M' | 'F'>('M');
  const [editEstiloPrincipal, setEditEstiloPrincipal] = useState('Libres');
  const [editAnoNacimiento, setEditAnoNacimiento] = useState('1990');

  const [editingMarcaId, setEditingMarcaId] = useState<string | null>(null);
  const [editMarcaPrueba, setEditMarcaPrueba] = useState('');
  const [editMarcaTiempo, setEditMarcaTiempo] = useState('00:00.00');
  const [editMarcaFecha, setEditMarcaFecha] = useState(new Date().toISOString().slice(0, 10));
  const [editMarcaLugar, setEditMarcaLugar] = useState('Pendiente');

  const estilo = perfil?.estiloPrincipal || 'Libres';
  const pruebasDisponibles = pruebasPorEstilo[estilo] || pruebasPorEstilo.Libres;

  if (loading || !perfil) {
    return <p className="text-slate-400 animate-pulse text-sm">Cargando ficha de tiempos...</p>;
  }

  const handleIntegranteChange = (index: number, value: string) => {
    setIntegrantes((current) => current.map((item, i) => (i === index ? value : item)));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage({ type: 'idle', text: '' });

    if (!prueba.trim() || !tiempo.trim()) {
      setMessage({ type: 'error', text: 'La prueba y el tiempo son obligatorios.' });
      return;
    }

    const payload = {
      prueba: prueba.trim(),
      tiempo: tiempo.trim(),
      fecha: fecha || new Date().toLocaleDateString('es-ES'),
      lugar: lugar.trim() || 'Pendiente',
      relevo,
      integrantes: relevo ? integrantes.filter((item) => item.trim().length > 0) : undefined
    };

    try {
      const result = await onAddMarca(payload);
      const mensajeRelevo = relevo && result?.categoriaRelevo ? ` - Relevo categoría ${result.categoriaRelevo} (Edad total ${result.sumEdad ?? 0})` : '';

      setShowForm(false);
      setMessage({ type: 'success', text: `Marca guardada correctamente.${mensajeRelevo}` });
      setPrueba('');
      setTiempo('00:00.00');
      setLugar('Pendiente');
      setFecha(new Date().toISOString().slice(0, 10));
      setRelevo(false);
      setIntegrantes(['', '', '']);
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.message || 'No se pudo guardar la marca.' });
    }
  };

  const handleStartEditNadador = () => {
    if (!perfil) return;
    setEditingNadador(true);
    setEditNombre(perfil.nombre);
    setEditSexo(perfil.sexo);
    setEditEstiloPrincipal(perfil.estiloPrincipal);
    setEditAnoNacimiento(String(perfil.anoNacimiento));
    setMessage({ type: 'idle', text: '' });
  };

  const handleCancelEditNadador = () => {
    setEditingNadador(false);
    setMessage({ type: 'idle', text: '' });
  };

  const handleUpdateNadadorSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage({ type: 'idle', text: '' });

    if (!editNombre.trim() || !editEstiloPrincipal.trim() || !editAnoNacimiento.trim()) {
      setMessage({ type: 'error', text: 'Completa todos los campos del nadador.' });
      return;
    }

    try {
      await onUpdateNadador({
        nombre: editNombre.trim(),
        sexo: editSexo,
        estiloPrincipal: editEstiloPrincipal,
        anoNacimiento: Number(editAnoNacimiento)
      });
      setEditingNadador(false);
      setMessage({ type: 'success', text: 'Datos del nadador actualizados correctamente.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.message || 'No se pudieron actualizar los datos del nadador.' });
    }
  };

  const handleStartEditMarca = (marca: Marca) => {
    setEditingMarcaId(marca.id);
    setEditMarcaPrueba(marca.prueba);
    setEditMarcaTiempo(marca.tiempo);
    setEditMarcaFecha(marca.fecha || new Date().toISOString().slice(0, 10));
    setEditMarcaLugar(marca.lugar || 'Pendiente');
    setMessage({ type: 'idle', text: '' });
  };

  const handleCancelEditMarca = () => {
    setEditingMarcaId(null);
    setMessage({ type: 'idle', text: '' });
  };

  const handleUpdateMarcaSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage({ type: 'idle', text: '' });

    if (!editingMarcaId || !editMarcaPrueba.trim() || !editMarcaTiempo.trim()) {
      setMessage({ type: 'error', text: 'Selecciona una marca y completa prueba y tiempo.' });
      return;
    }

    try {
      await onUpdateMarca(editingMarcaId, {
        prueba: editMarcaPrueba.trim(),
        tiempo: editMarcaTiempo.trim(),
        fecha: editMarcaFecha || new Date().toLocaleDateString('es-ES'),
        lugar: editMarcaLugar.trim() || 'Pendiente'
      });
      setEditingMarcaId(null);
      setMessage({ type: 'success', text: 'Marca actualizada correctamente.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.message || 'No se pudo actualizar la marca.' });
    }
  };

  const currentMarca = editingMarcaId ? perfil.marcas.find((marca) => marca.id === editingMarcaId) : null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <button 
          onClick={onBack}
          className="text-sm bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 px-3 py-1.5 rounded-md font-medium transition-colors"
        >
          ← Volver a la Plantilla
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Ficha del Nadador">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-xl text-blue-600 dark:text-blue-400 font-bold">
              {perfil.nombre.charAt(0)}
            </div>
            <div>
              <h4 className="text-lg font-bold">{perfil.nombre}</h4>
              <span className="text-xs text-slate-500 dark:text-slate-400">{perfil.categoria}</span>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between pb-1">
              <span className="text-slate-400">Licencia:</span>
              <span className="font-mono">{perfil.licencia}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Especialidad:</span>
              <span className="font-medium text-emerald-500">{perfil.estiloPrincipal}</span>
            </div>
          </div>
        </Card>

        <Card title="Club Actual">
          <h4 className="text-lg font-bold text-blue-600 dark:text-blue-400">{perfil.club.nombre}</h4>
          <p className="text-xs text-slate-400 mb-3">Sede: {perfil.club.piscinaSede}</p>
          <p className="text-sm"><span className="text-slate-400">Míster:</span> {perfil.club.entrenador}</p>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="Editar datos del nadador">
          {editingNadador ? (
            <form onSubmit={handleUpdateNadadorSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Nombre completo</span>
                  <input
                    value={editNombre}
                    onChange={(event) => setEditNombre(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>

                <label className="space-y-2 text-sm">
                  <span className="font-medium">Sexo</span>
                  <select
                    value={editSexo}
                    onChange={(event) => setEditSexo(event.target.value as 'M' | 'F')}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Estilo principal</span>
                  <select
                    value={editEstiloPrincipal}
                    onChange={(event) => setEditEstiloPrincipal(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {estilosPrincipales.map((opcion) => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Año de nacimiento</span>
                  <input
                    type="number"
                    value={editAnoNacimiento}
                    onChange={(event) => setEditAnoNacimiento(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Guardar cambios
                </button>
                <button
                  type="button"
                  onClick={handleCancelEditNadador}
                  className="rounded-2xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-slate-400">Nombre</p>
                  <p className="font-medium">{perfil.nombre}</p>
                </div>
                <div>
                  <p className="text-slate-400">Sexo</p>
                  <p className="font-medium">{perfil.sexo === 'F' ? 'Femenino' : 'Masculino'}</p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-slate-400">Estilo</p>
                  <p className="font-medium">{perfil.estiloPrincipal}</p>
                </div>
                <div>
                  <p className="text-slate-400">Año nacimiento</p>
                  <p className="font-medium">{perfil.anoNacimiento}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleStartEditNadador}
                className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Editar datos del nadador
              </button>
            </div>
          )}
        </Card>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {showForm ? 'Ocultar formulario de marcas' : 'Añadir marca / relevo'}
        </button>

        {editingMarcaId && currentMarca && (
          <Card title="Editar marca">
            <form onSubmit={handleUpdateMarcaSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Prueba</span>
                  <input
                    type="text"
                    value={editMarcaPrueba}
                    onChange={(event) => setEditMarcaPrueba(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Tiempo</span>
                  <input
                    type="text"
                    value={editMarcaTiempo}
                    onChange={(event) => setEditMarcaTiempo(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="00:00.00"
                    required
                  />
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Fecha</span>
                  <input
                    type="date"
                    value={editMarcaFecha}
                    onChange={(event) => setEditMarcaFecha(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
                <label className="space-y-2 text-sm md:col-span-2">
                  <span className="font-medium">Lugar</span>
                  <input
                    type="text"
                    value={editMarcaLugar}
                    onChange={(event) => setEditMarcaLugar(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="Piscina principal"
                  />
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Guardar cambios
                </button>
                <button
                  type="button"
                  onClick={handleCancelEditMarca}
                  className="rounded-2xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </Card>
        )}

        {showForm && (
          <Card title="Agregar marca">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Prueba</span>
                  <select
                    value={prueba}
                    onChange={(event) => setPrueba(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    required
                  >
                    <option value="">Selecciona una prueba</option>
                    {pruebasDisponibles.map((opcion) => (
                      <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2 text-sm">
                  <span className="font-medium">Tiempo</span>
                  <input
                    type="text"
                    value={tiempo}
                    onChange={(event) => setTiempo(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="00:00.00"
                    required
                  />
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <label className="space-y-2 text-sm">
                  <span className="font-medium">Fecha</span>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(event) => setFecha(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
                <label className="space-y-2 text-sm md:col-span-2">
                  <span className="font-medium">Lugar</span>
                  <input
                    type="text"
                    value={lugar}
                    onChange={(event) => setLugar(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="Piscina principal"
                  />
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={relevo}
                    onChange={(event) => setRelevo(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Añadir como relevo
                </label>
              </div>

              {relevo && (
                <div className="grid gap-4 md:grid-cols-3">
                  {[0, 1, 2].map((index) => (
                    <label key={index} className="space-y-2 text-sm">
                      <span className="font-medium">Licencia integrante {index + 1}</span>
                      <input
                        type="text"
                        value={integrantes[index]}
                        onChange={(event) => handleIntegranteChange(index, event.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        placeholder="00000000A"
                      />
                    </label>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <button
                  type="submit"
                  className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Guardar marca
                </button>
                {message.type !== 'idle' && (
                  <p className={`text-sm ${message.type === 'success' ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                    {message.text}
                  </p>
                )}
              </div>
            </form>
          </Card>
        )}
      </div>

      <Card title="Historial de Marcas (Desde SQLite)">
        <Table headers={["Prueba", "Tiempo", "Fecha", "Lugar", "Acciones"]}>
          {Array.isArray(perfil.marcas) && perfil.marcas.length > 0 ? (
            perfil.marcas.map((marca) => (
              <tr key={marca.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-semibold">{marca.prueba}</td>
                <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">{marca.tiempo}</td>
                <td className="p-3 text-slate-400 text-xs">{marca.fecha}</td>
                <td className="p-3 text-sm text-slate-600 dark:text-slate-300">{marca.lugar}</td>
                <td className="p-3 text-sm">
                  <button
                    type="button"
                    onClick={() => handleStartEditMarca(marca)}
                    className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Editar
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="p-4 text-slate-500 text-sm text-center">No hay marcas disponibles.</td>
            </tr>
          )}
        </Table>
      </Card>
    </div>
  );
};