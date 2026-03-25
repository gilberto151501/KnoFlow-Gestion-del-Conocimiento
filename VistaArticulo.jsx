import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, ThumbsUp, ThumbsDown, ArrowLeft, CheckCircle2, Loader2, Calendar, User, ExternalLink } from 'lucide-react';
import axios from 'axios';

const VistaArticulo = () => {
  const { id } = useParams();
  const [articulo, setArticulo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [votoEnviado, setVotoEnviado] = useState(false);

  useEffect(() => {
    const obtenerArticulo = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/articulos/${id}`);
        setArticulo(res.data);
      } catch (error) {
        console.error("Error al cargar el artículo:", error);
      } finally {
        setCargando(false);
      }
    };
    obtenerArticulo();
  }, [id]);

  const manejarVoto = async (tipo) => {
    try {
      await axios.put(`http://localhost:5000/api/articulos/${id}/voto`, { tipo });
      setVotoEnviado(true);
    } catch (error) {
      alert("No se pudo registrar tu voto.");
    }
  };

  // Estilos Neumórficos
  const neuCard = "bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]";
  const neuButton = "bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_3px_3px_6px_#bec3c9]";
  const neuInput = "bg-[#e0e5ec] shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]";

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#e0e5ec]">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Consultando KnoFlow...</p>
      </div>
    );
  }

  if (!articulo) return <div className="text-center mt-20 text-gray-600">Artículo no encontrado.</div>;

  return (
    <div className="min-h-screen rounded-2xl bg-[#e0e5ec] pt-8 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Botón Regresar Neumórfico */}
        <Link to="/" className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl mb-8 text-gray-600 hover:text-blue-800 font-bold text-sm transition-all ${neuButton}`}>
          <ArrowLeft size={18} /> Volver al Buscador
        </Link>

        <div className="flex flex-col lg:flex-row gap-10">
          
          {/* Contenido Principal */}
          <main className={`flex-1 p-8 md:p-12 rounded-[40px] ${neuCard}`}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[10px] font-black text-blue-600 bg-[#e0e5ec] px-4 py-1 rounded-full shadow-[inset_2px_2px_5px_#bec3c9,inset_-2px_-2px_5px_#ffffff] uppercase tracking-widest">
                {articulo.categoria}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-gray-700 mb-8 leading-tight">
              {articulo.titulo}
            </h1>

            <div className="flex flex-wrap gap-6 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-10 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2 text-blue-500"><User size={16} /> {articulo.autor}</div>
              <div className="flex items-center gap-2"><Calendar size={16} /> {new Date(articulo.fecha_creacion).toLocaleDateString()}</div>
            </div>

            {/* Texto del Artículo con efecto hundido */}
            <div className={`p-8 rounded-[30px] text-gray-600 leading-relaxed text-lg mb-12 whitespace-pre-wrap ${neuInput}`}>
              {articulo.contenido}
            </div>

            {/* Feedback del Agente */}
            <div className="flex flex-col items-center pt-10 border-t border-gray-200">
              {!votoEnviado ? (
                <div className="text-center">
                  <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-6">
                    ¿Te sirvió esta información?
                  </p>
                  <div className="flex gap-6">
                    <button onClick={() => manejarVoto('positivo')} className={`flex items-center gap-2 px-8 py-4 rounded-2xl text-green-600 font-bold transition-all ${neuButton}`}>
                      <ThumbsUp size={20} /> SÍ
                    </button>
                    <button onClick={() => manejarVoto('negativo')} className={`flex items-center gap-2 px-8 py-4 rounded-2xl text-red-500 font-bold transition-all ${neuButton}`}>
                      <ThumbsDown size={20} /> NO
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-green-600 font-black uppercase tracking-widest animate-in zoom-in">
                  <CheckCircle2 size={24} /> Feedback recibido
                </div>
              )}
            </div>
          </main>

          {/* Panel Lateral: Solo se muestra si hay un ADJUNTO REAL */}
          <aside className="w-full lg:w-80">
            <div className={`p-8 rounded-[30px] sticky top-24 ${neuCard}`}>
              <h3 className="font-black text-gray-600 text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                <FileText size={18} className="text-blue-500" /> Recursos
              </h3>
              
              {articulo.adjunto_url ? (
                <div className="space-y-4">
                  <a 
                    href={`http://localhost:5000${articulo.adjunto_url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`flex flex-col gap-2 p-5 rounded-2xl transition-all text-left group ${neuButton}`}
                  >
                    <div className="flex items-center justify-between text-blue-600">
                      <FileText size={24} />
                      <ExternalLink size={16} className="text-gray-400 group-hover:text-blue-500" />
                    </div>
                    <p className="text-xs font-bold text-gray-700 mt-2 truncate">Ver Documento Adjunto</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">Manual / Procedimiento</p>
                  </a>
                </div>
              ) : (
                <p className="text-[10px] text-gray-400 font-bold uppercase text-center py-4 italic">
                  No hay archivos adicionales
                </p>
              )}
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
};

export default VistaArticulo;