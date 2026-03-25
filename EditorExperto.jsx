import React, { useState, useRef } from 'react';
import { Send, Loader2, CheckCircle, Paperclip, FileText, X, Layers, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const EditorExperto = ({ usuario }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [archivo, setArchivo] = useState(null);

  // Estado para el formulario
  const [formData, setFormData] = useState({
    titulo: '',
    categoria: '',// subcategoría se maneja aparte porque solo aplica para "Tiendas"
    subcategoria: '',
    contenido: '',
    autor: usuario?.nombre // Aquí deberías obtener el nombre del usuario actual
  });

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    // Si cambia la categoría principal, reseteamos la subcategoría siempre
    if (name === 'categoria') {
      setFormData({ ...formData, [name]: value, subcategoria: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const enviarFormulario = async (e) => {
    e.preventDefault();
    
    // Validación de subcategoría para Tiendas
    if (formData.categoria === 'Tiendas' && !formData.subcategoria) {
      alert("Por favor selecciona una subcategoría para Tiendas");
      return;
    }

    setCargando(true);

    // Preparar FormData para enviar texto + archivo
    const data = new FormData();
    const categoriaFinal = formData.categoria === 'Tiendas' 
      ? `Tiendas - ${formData.subcategoria}` 
      : formData.categoria;

    const extracto = formData.contenido.substring(0, 150) + "...";

    data.append('titulo', formData.titulo);
    data.append('categoria', categoriaFinal);
    data.append('contenido', formData.contenido);
    data.append('autor', usuario.nombre);
    data.append('extracto', extracto);
    if (archivo) data.append('archivo', archivo);

    try {
      await axios.post('http://localhost:5000/api/articulos', data);
      setEnviado(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al guardar el artículo.");
    } finally {
      setCargando(false);
    }
  };

  // Clases Neumórficas
  const neuInput = "bg-[#e0e5ec] shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]";
  const neuButton = "bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_3px_3px_6px_#bec3c9]";

  if (enviado) {
    return (
      <div className="flex flex-col items-center justify-center h-96 animate-in zoom-in duration-300">
        <div className={`p-8 rounded-[40px] bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff] text-center`}>
          <CheckCircle className="text-green-500 mb-4 mx-auto" size={60} />
          <h2 className="text-2xl font-black text-gray-700 uppercase tracking-tight">¡Enviado a Validación!</h2>
          <p className="text-gray-500 mt-2 font-medium">Un supervisor revisará el contenido pronto.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4 pb-20">
      <form onSubmit={enviarFormulario}>
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <h2 className="text-3xl font-black text-gray-600 tracking-tight uppercase">Nuevo Articúlo</h2>
          <button 
            type="submit" 
            disabled={cargando}
            className={`px-2 py-2 rounded-2xl text-[#005596] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all ${neuButton} disabled:opacity-50`}
          >
            {cargando ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />} 
            Enviar
          </button>
        </div>

        <div className={`rounded-[40px] p-8 md:p-12 transition-all bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]`}>
          
          {/* Fila: Título y Categoría */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-4">Título del Proceso</label>
              <input 
                name="titulo" required value={formData.titulo} onChange={manejarCambio}
                className={`w-full p-4 rounded-2xl outline-none text-gray-700 font-bold ${neuInput}`}
                placeholder="Ej: Devolución de Muebles..."
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-4">Categoría </label>
              <div className={`relative flex items-center rounded-2xl px-4 ${neuInput}`}>
                <select 
                  name="categoria" value={formData.categoria} onChange={manejarCambio}
                  className="w-full py-4 bg-transparent outline-none text-gray-700 appearance-none cursor-pointer font-bold"
                >
                  <option value="Distribución">Distribución</option>
                  <option value="Tiendas">Tiendas</option>
                </select>
                <ChevronDown className="absolute right-4 text-gray-400 pointer-events-none" size={18} />
              </div>
            </div>
          </div>

          {/* Subcategorías (Solo para Tiendas) */}
          {formData.categoria === 'Tiendas' && (
            <div className="mb-8 space-y-2 animate-in slide-in-from-top-2">
              <label className="text-[10px] font-bold text-blue-600 uppercase tracking-widest ml-4">Subcategoría</label>
              <div className={`relative flex items-center rounded-2xl px-4 ${neuInput} border-2 border-blue-100`}>
                <select 
                  name="subcategoria" required value={formData.subcategoria} onChange={manejarCambio}
                  className="w-full py-4 bg-transparent outline-none text-blue-800 appearance-none cursor-pointer font-bold"
                >
                  <option value="">-- Selecciona una subcategoría --</option>
                  <option value="Devoluciones">Devoluciones</option>
                  <option value="Servicios de Garantia">Servicios de Garantía</option>
                  <option value="Ordenes de Cambio">Ordenes de Cambio</option>
                  <option value="Compras">Compras</option>
                  <option value="Credito Coppel">Credito Coppel</option>
                  <option value="Pagos en Linea">Pagos en Línea</option>
                </select>
                <ChevronDown className="absolute right-4 text-blue-400 pointer-events-none" size={18} />
              </div>
            </div>
          )}

          

          {/* Contenido */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-4">Procedimiento Detallado</label>
            <textarea 
              name="contenido" required value={formData.contenido} onChange={manejarCambio}
              className={`w-full h-80 p-6 rounded-[30px] outline-none text-gray-700 leading-relaxed resize-none ${neuInput}`}
              placeholder="Describe paso a paso el proceso, sé lo más detallado y conciso posible..."
            ></textarea>
          </div>

          {/* Adjuntar Archivos */}
          <div className="mb-8 space-y-3">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-4">Documentación Auxiliar (PDF, Word, Imágenes)</label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className={`px-6 py-3 rounded-xl flex items-center gap-2 text-gray-600 font-bold text-xs transition-all ${neuButton}`}
              >
                <Paperclip size={18} />
                {archivo ? "Cambiar archivo" : "Adjuntar"}
              </button>
              <input 
                type="file" ref={fileInputRef} className="hidden" 
                onChange={(e) => setArchivo(e.target.files[0])}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              {archivo && (
                <div className="flex items-center gap-2 px-4 py-2 bg-white/50 rounded-xl border border-green-200 text-green-700 text-xs font-bold animate-in fade-in">
                  <FileText size={14} /> {archivo.name}
                  <X size={14} className="ml-2 cursor-pointer text-red-400" onClick={() => setArchivo(null)} />
                </div>
              )}
            </div>
          </div>

        </div>
      </form>
    </div>
  );
};

export default EditorExperto;