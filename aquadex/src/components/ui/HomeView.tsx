import { Card } from '../ui/Card';

interface Club {
  id: string;
  nombre: string;
  piscinaSede: string;
  _count?: { nadadores: number };
}

interface HomeViewProps {
  clubs: Club[];
  loading?: boolean;
  onClubClick: (id: string, nombre: string) => void;
}

export const HomeView = ({ clubs, loading = false, onClubClick }: HomeViewProps) => {
  return (
    <div className="space-y-10">
      <section className="w-full bg-gradient-to-b from-blue-50 to-white dark:from-slate-900/80 dark:to-slate-950 rounded-2xl py-16">
        <div className="max-w-3xl mx-auto text-center px-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">AquaDex</h1>
          <p className="mt-4 text-lg text-slate-700 dark:text-slate-300">Gestiona clubes y marcas con una interfaz limpia y sencilla.</p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button onClick={() => document.getElementById('clubs-list')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-semibold">Ver clubes</button>
            <button onClick={() => window.location.reload()} className="text-sm text-slate-600 dark:text-slate-400">Actualizar datos</button>
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <span className="text-sm px-3 py-1 rounded-lg bg-white/60 dark:bg-slate-800/60 text-slate-700">Clubes</span>
            <span className="text-sm px-3 py-1 rounded-lg bg-white/60 dark:bg-slate-800/60 text-slate-700">Marcas</span>
            <span className="text-sm px-3 py-1 rounded-lg bg-white/60 dark:bg-slate-800/60 text-slate-700">Plantilla</span>
          </div>
        </div>
      </section>

      <div id="clubs-list" className="space-y-4">
        <h2 className="text-2xl font-bold">Clubes Afiliados</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((item) => (
              <div key={item} className="animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60 p-6 h-40" />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 p-6 text-slate-600 dark:text-slate-300">
            No hay clubes registrados. Ejecuta <span className="font-semibold">npm run seed</span> en el backend para cargar datos de prueba.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clubs.map((club) => (
              <div key={club.id} onClick={() => onClubClick(club.id, club.nombre)} className="cursor-pointer group transform hover:-translate-y-1 transition-all duration-200">
                <Card title={club.nombre}>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{club.piscinaSede}</p>
                  <div className="flex justify-between items-center text-xs text-blue-600 dark:text-blue-400 font-semibold group-hover:underline">
                    <span>Nadadores: {club._count?.nadadores || 0}</span>
                    <span>Ver plantilla →</span>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};