import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2, Eye, X, FileText, ExternalLink, MessageSquare } from 'lucide-react';
import axios from 'axios';

const PanelValidacion = ({ usuario }) => {
  const [pendientes, setPendientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [articuloSeleccionado, setArticuloSeleccionado] = useState(null);
  
  // Estados para la retroalimentación
  const [mostrarRechazo, setMostrarRechazo] = useState(false);
  const [comentario, setComentario] = useState("");

  const cargarPendientes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/articulos/pendientes');
      setPendientes(res.data);
    } catch (error) {
      console.error("Error cargando pendientes", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargarPendientes(); }, []);

  const manejarRevision = async (id, nuevoEstatus) => {
    // Si es rechazo y aún no se muestra el cuadro de comentario, lo mostramos
    if (nuevoEstatus === 'Rechazado' && !mostrarRechazo) {
      setMostrarRechazo(true);
      return;
    }

    // Si intenta confirmar rechazo sin escribir nada
    if (nuevoEstatus === 'Rechazado' && !comentario.trim()) {
      alert("Por favor, escribe el motivo del rechazo para ayudar al experto.");
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/articulos/${id}/status`, { 
        nuevoEstatus,
        notas_revision : nuevoEstatus === 'Rechazado' ? comentario : null 
      });
      
      setPendientes(pendientes.filter(art => art.id !== id));
      setArticuloSeleccionado(null);
      setMostrarRechazo(false);
      setComentario("");
      alert(`Artículo ${nuevoEstatus === 'Publicado' ? 'Aprobado' : 'Rechazado'} con éxito.`);
    } catch (error) {
      alert("Error al procesar la solicitud");
    }
  };

  const cerrarModal = () => {
    setArticuloSeleccionado(null);
    setMostrarRechazo(false);
    setComentario("");
  };

  const neuButton = "bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_3px_3px_6px_#bec3c9] transition-all";
  const neuInput = "shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]";

  if (cargando) return (
    <div className="flex flex-col items-center justify-center h-96 bg-[#e0e5ec]">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
      <p className="text-gray-500 font-bold uppercase text-xs tracking-widest">Cargando revisión...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-20">
      <h2 className="text-3xl font-black text-gray-700 mb-10 uppercase tracking-tight">Validación de Contenido</h2>
      
      {pendientes.length === 0 ? (
        <div className={`p-16 rounded-[40px] text-center bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]`}>
          <CheckCircle className="mx-auto text-green-400 mb-4" size={48} />
          <p className="text-gray-500 font-bold uppercase text-sm tracking-widest">Todo al día. No hay pendientes.</p>
        </div>
      ) : (
        <div className={`rounded-[30px] overflow-hidden bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-200/50">
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Información del Manual</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pendientes.map((art) => (
                <tr key={art.id} className="hover:bg-white/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="font-bold uppercase text-gray-700 text-lg">{art.titulo}</div>
                    <div className="text-[11px] font-bold text-blue-600 uppercase mt-1 tracking-wider">
                      {art.categoria} <span className="text-gray-300 mx-2">|</span> <span className="text-gray-400 font-medium">Por: {art.autor}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button 
                      onClick={() => setArticuloSeleccionado(art)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-gray-600 font-bold text-md hover:text-blue-800 uppercase tracking-widest ${neuButton}`}
                    >
                      <Eye size={16} className='text-green-600' /> Revisar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- MODAL DE REVISIÓN --- */}
      {articuloSeleccionado && (
        <div className="fixed inset-0 bg-[#e0e5ec]/90 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className={`bg-[#e0e5ec] rounded-[40px] w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col shadow-[30px_30px_60px_#bec3c9,-30px_-30px_60px_#ffffff] border border-white/40`}>
            
            {/* Cabecera */}
            <div className="p-10 pb-4 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black text-blue-600 bg-[#e0e5ec] px-4 py-1 rounded-full shadow-[inset_2px_2px_5px_#bec3c9,inset_-2px_-2px_5px_#ffffff] uppercase tracking-widest mb-4 inline-block">
                  {articuloSeleccionado.categoria}
                </span>
                <h3 className="text-2xl font-black text-gray-700 uppercase tracking-tight leading-none">{articuloSeleccionado.titulo}</h3>
                <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-widest">Experto: {articuloSeleccionado.autor}</p>
              </div>
              <button onClick={cerrarModal} className={`p-2 rounded-2xl text-green-400 hover:text-red-500 ${neuButton}`}>
                <X size={24} />
              </button>
            </div>

            {/* Contenido Scrollable */}
            <div className="px-10 flex-1 overflow-y-auto py-4">
              <div className={`bg-[#e0e5ec] rounded-[30px] p-8 text-gray-600 leading-relaxed font-medium mb-8 ${neuInput}`}>
                {articuloSeleccionado.contenido}
              </div>

              {articuloSeleccionado.adjunto_url && (
                <div className="mb-8">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 ml-2">Archivo Adjunto</h4>
                  <a href={`http://localhost:5000${articuloSeleccionado.adjunto_url}`} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-4 p-5 rounded-2xl text-blue-600 group ${neuButton}`}>
                    <FileText size={24} />
                    <div className="text-left">
                      <p className="text-sm font-bold text-gray-700">Abrir Documento Auxiliar</p>
                    </div>
                    <ExternalLink size={16} className="ml-4 opacity-40 group-hover:opacity-100" />
                  </a>
                </div>
              )}

              {/* Área de Comentario de Rechazo */}
              {mostrarRechazo && (
                <div className="mb-8 animate-in slide-in-from-top-4 duration-300">
                  <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-4 ml-2 flex items-center gap-2">
                    <MessageSquare size={14} /> ¿Por qué se rechaza este contenido?
                  </h4>
                  <textarea 
                    autoFocus
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    className={`w-full h-32 p-6 rounded-[25px] outline-none text-gray-700 text-sm leading-relaxed ${neuInput} border-2 border-red-100/50`}
                    placeholder="Ej: La información sobre devoluciones está obsoleta, favor de revisar el nuevo boletín de marzo..."
                  />
                </div>
              )}
            </div>

            {/* Acciones */}
            <div className="p-10 pt- flex justify-center gap-6">
              {usuario.rol === 'Admin'|| usuario.rol === 'Experto' ? (
                <>
                  <button 
                    onClick={() => manejarRevision(articuloSeleccionado.id, 'Rechazado')}
                    className={`flex items-center justify-center gap-1 px-6 py-2 rounded-2xl font-black uppercase tracking-widest text-xs transition-all ${neuButton} ${mostrarRechazo ? 'text-white bg-red-500 shadow-none' : 'text-red-500'}`}
                  >
                    <XCircle size={20} className="animate-pulse" /> {mostrarRechazo ? "Confirmar Rechazo" : "Rechazar"}
                  </button>

                  {!mostrarRechazo && (
                    <button 
                      onClick={() => manejarRevision(articuloSeleccionado.id, 'Publicado')}
                      className={`flex items-center justify-center gap-1 px-6 py-2 rounded-2xl text-green-600 font-black uppercase text-xs hover:scale-105 ${neuButton}`}
                    >
                      <CheckCircle size={20} className="animate-pulse" /> Aprobar y Publicar
                    </button>
                  )}
                  
                  {mostrarRechazo && (
                    <button 
                      onClick={() => setMostrarRechazo(false)}
                      className={`px-8 py-5 rounded-2xl text-gray-500 font-black uppercase tracking-widest text-xs ${neuButton}`}
                    >
                      Cancelar
                    </button>
                  )}
                </>
              ) : (
                <button onClick={cerrarModal} className={`px-12 py-5 rounded-2xl text-blue-600 font-black uppercase tracking-widest text-xs ${neuButton}`}>
                  Cerrar Revisión
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PanelValidacion;