import React, { useState, useEffect } from 'react';
import { Search, ChevronRight, Loader2, ArrowRight, Clock, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const DashboardAgente = ({ usuario }) => {
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [terminoBuscado, setTerminoBuscado] = useState('');
  const [misArticulos, setMisArticulos] = useState([]);
  const [notaSeleccionada, setNotaSeleccionada] = useState(null);
  const navigate = useNavigate();
  const [articulos, setArticulos] = useState([]);
  const [filtro, setFiltro] = useState('Todos');

  const tags = ['#Garantías', '#PagosEnLínea', '#Devoluciones', '#CréditoCoppel', '#Ordenes de Cambio'];
 

  // Cargar aportaciones del autor
    useEffect(() => {
      const cargarMisAportaciones = async () => {
        // Si 'usuario' es undefined, el código se detiene aquí y no truena
        if (!usuario?.nombre) return; 

        try {
          const res = await axios.get(`http://localhost:5000/api/articulos/mis-aportaciones/${usuario.nombre}`);
          setMisArticulos(res.data);
        } catch (error) {
          console.error("Error al cargar aportaciones", error);
        }
      };
      cargarMisAportaciones();
    }, [usuario]);

  const manejarBusqueda = async () => {
    if (busqueda.trim() !== '') {
      setTerminoBuscado(busqueda);
      setCargando(true);
      try {
        const response = await axios.get(`http://localhost:5000/api/articulos/buscar?q=${busqueda}`);
        setResultados(response.data);
        setMostrarResultados(true);
      } catch (error) {
        console.error("Error al buscar artículos:", error);
      } finally {
        setCargando(false);
        setBusqueda('');
      }
    }
  };

  const neuCard = "bg-[#e0e5ec] shadow-[10px_10px_20px_#bec3c9,-10px_-10px_20px_#ffffff]";
  const neuInner = "shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]";
  const neuButton = "bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_3px_3px_6px_#bec3c9]";

  return (
    <div className="max-w-[1400px] mx-auto rounded-2xl p-6 min-h-screen bg-[#e0e5ec7d]">
      <div className="flex flex-col lg:flex-row gap-10">
        
        {/* SECCIÓN PRINCIPAL: BUSCADOR */}
        <div className="flex-1 flex flex-col items-center pt-10 rounded-xl">
          <h1 className="text-3xl font-black mb-8 text-gray-700 tracking-tight text-center">
            ¿En qué podemos ayudar al cliente hoy?
          </h1>

          <div className="w-full max-w-2xl relative mb-12">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-gray-400" size={20} />
            </div>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') manejarBusqueda(); }}
              className="w-full py-5 pl-10 pr-32 text-lg rounded-2xl focus:outline-none transition-shadow border-none bg-[#e0e5ec] shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff] text-gray-700 placeholder-gray-400 font-medium"
              placeholder="Busca un manual o procedimiento..."
            />
            <button
              onClick={manejarBusqueda}
              disabled={cargando}
              className={`absolute right-3 top-2 bottom-2 text-blue-800 hover:text-gray-400 px-4 rounded-xl text-sm font-black uppercase tracking-widest transition-all flex items-center gap-2 ${neuButton} disabled:opacity-50`}
            >
              {cargando ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />} Buscar
            </button>
          </div>

          {!mostrarResultados && (
            <div className="flex flex-wrap justify-center gap-4">
              {tags.map(tag => (
                <button key={tag} className={`px-5 py-2 rounded-xl text-xs font-bold text-gray-500 uppercase tracking-widest ${neuCard} hover:scale-105 transition-transform`}>
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* LISTA DE RESULTADOS */}
          {mostrarResultados && (
            <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
              <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 ml-2">
                {resultados.length} resultados para "{terminoBuscado}"
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resultados.length > 0 ? (
                  resultados.map((art) => (
                    <div 
                      key={art.id}
                      onClick={() => navigate(`/articulo/${art.id}`)}
                      className={`p-6 rounded-[30px] transition-all cursor-pointer group border border-white/20 ${neuCard} hover:translate-y-[-5px]`}
                    >
                      <span className="text-[9px] font-black text-blue-600 uppercase tracking-[0.2em] px-3 py-1 bg-[#e0e5ec] rounded-full shadow-[inset_2px_2px_5px_#bec3c9,inset_-2px_-2px_5px_#ffffff]">
                        {art.categoria}
                      </span>
                      <h3 className="text-xl font-bold text-gray-700 mt-4 group-hover:text-blue-800 transition-colors leading-tight">
                        {art.titulo}
                      </h3>
                      <div className="mt-6 flex items-center text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] gap-2">
                        Leer guía <ArrowRight size={14} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={`col-span-full p-10 rounded-[30px] text-center ${neuCard}`}>
                    <p className="text-gray-500 font-bold">No encontramos guías con ese nombre.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA LATERAL: DASHBOARD DEL AUTOR */}
        <aside className="w-full lg:w-80 shrink-0">
          <div className={`p-8 rounded-[40px] sticky top-8 ${neuCard}`}>
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
              <Clock size={16} className="text-blue-500" /> Mis Aportaciones
            </h3>

            <div className="space-y-5">
              {misArticulos.length === 0 ? (
                <p className="text-[10px] text-gray-400 font-bold text-center py-6 italic">Aún no has enviado manuales</p>
              ) : (
                misArticulos.map((art) => (
                  <div key={art.id} className={`p-5 rounded-2xl transition-all ${neuInner}`}>
                    <h4 className="text-[11px] font-bold text-gray-700 truncate mb-3">{art.titulo}</h4>
                    
                    <div className="flex items-center justify-between">
                      {art.estatus === 'Pendiente' && (
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-yellow-600 bg-yellow-100/50 px-2.5 py-1 rounded-lg">
                          <Clock size={12} /> PENDIENTE
                        </div>
                      )}
                      
                      {art.estatus === 'Publicado' && (
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-green-600 bg-green-100/50 px-2.5 py-1 rounded-lg">
                          <CheckCircle size={12} /> APROBADO
                        </div>
                      )}

                      {art.estatus === 'Rechazado' && (
                        <button 
                          onClick={() => setNotaSeleccionada(art)}
                          className="flex items-center gap-1.5 text-[9px] font-black text-red-500 bg-red-100/50 px-2.5 py-1 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          <XCircle size={12} /> VER NOTA
                        </button>
                      )}
                      <ChevronRight size={14} className="text-gray-300" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* MODAL DE RETROALIMENTACIÓN */}
      {notaSeleccionada && (
        <div className="fixed inset-0 bg-[#e0e5ec]/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className={`w-full max-w-md rounded-[40px] p-10 ${neuCard} animate-in zoom-in duration-300 border border-white/40`}>
            
            {/* Depuración rápida: Quita esto una vez que funcione */}
            {console.log("Datos del artículo seleccionado:", notaSeleccionada)}

            <div className="flex items-center gap-3 text-red-500 mb-6">
              <MessageSquare size={28} />
              <h3 className="font-black uppercase text-xs tracking-widest">Revisión del Admin</h3>
            </div>
            
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Artículo:</p>
            <p className="text-sm font-bold text-gray-700 mb-6">{notaSeleccionada.titulo}</p>
            
            <div className={`p-6 rounded-2xl text-gray-600 text-sm italic leading-relaxed mb-10 ${neuInner} border-l-4 border-red-400`}>
              {/* Usamos un mensaje de respaldo si la nota viene vacía */}
              "{notaSeleccionada.notas_revision || "El administrador no adjuntó comentarios específicos todavía."}"
            </div>

            <button 
              onClick={() => setNotaSeleccionada(null)}
              className="w-full py-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_4px_4px_8px_#bec3c9] text-blue-600 font-black uppercase text-[10px] tracking-widest transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardAgente;