import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Shield, Mail, User, Loader2 } from 'lucide-react';
import axios from 'axios';

const GestionUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nuevoUsuario, setNuevoUsuario] = useState({ nombre: '', numero_empleado: '', password: '', rol: 'Agente' });

  // 1. Cargar lista de usuarios
  const cargarUsuarios = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/usuarios');
      setUsuarios(res.data);
    } catch (error) {
      console.error("Error al obtener usuarios", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargarUsuarios(); }, []);

  // 2. Registrar usuario
  const manejarRegistro = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/usuarios/registro', nuevoUsuario);
      alert("¡Usuario creado!");
      setNuevoUsuario({ nombre: '', numero_empleado: '', password: '', rol: 'Agente' });
      cargarUsuarios(); // Recargar lista
    } catch (error) {
      alert(error.response?.data?.error || "Error al registrar");
    }
  };

  // 3. Eliminar usuario
 const eliminarUsuario = async (id) => {
  if (!window.confirm("¿Estás seguro de que deseas eliminar este usuario?")) return;
  try {
    const res = await axios.delete(`http://localhost:5000/api/usuarios/${id}`);
    if (res.data.success) {
      alert("Usuario eliminado");
      cargarUsuarios();
    }
  } catch (error) {
    console.error("Error al eliminar:", error);
    alert("No se pudo eliminar el usuario. Revisa la consola.");
  }
};

  const neuCard = "bg-[#e0e5ec] shadow-[10px_10px_20px_#bec3c9,-10px_-10px_20px_#ffffff]";
  const neuInput = "shadow-[inset_5px_5px_10px_#bec3c9,inset_-5px_-5px_10px_#ffffff] bg-[#e0e5ec]";
  const neuButton = "bg-[#e0e5ec] shadow-[5px_5px_10px_#bec3c9,-5px_-5px_10px_#ffffff] hover:shadow-[inset_5px_5px_10px_#bec3c9,inset_-5px_-5px_10px_#ffffff]";

  return (
    <div className="max-w-6xl mx-auto p-6 mt-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA: FORMULARIO */}
        <div className={`p-8 rounded-[35px] h-fit ${neuCard}`}>
          <h2 className="text-xl  font-black text-gray-700 mb-6 uppercase tracking-tight flex items-center gap-2">
            <UserPlus size={20} className="text-blue-600" /> Nuevo Usuario
          </h2>
          <form onSubmit={manejarRegistro} className="space-y-4">
            <input 
              type="text" placeholder="Nombre Completo" required
              className={`w-full p-4 rounded-2xl outline-none text-sm ${neuInput}`}
              value={nuevoUsuario.nombre}
              onChange={(e) => setNuevoUsuario({...nuevoUsuario, nombre: e.target.value})}
            />
            <input 
              type="email" placeholder="Correo" required
              className={`w-full p-4 rounded-2xl outline-none text-sm ${neuInput}`}
              value={nuevoUsuario.numero_empleado}
              onChange={(e) => setNuevoUsuario({...nuevoUsuario, numero_empleado: e.target.value})}
            />
            <input 
              type="password" placeholder="Contraseña" required
              className={`w-full p-4 rounded-2xl outline-none text-sm ${neuInput}`}
              value={nuevoUsuario.password}
              onChange={(e) => setNuevoUsuario({...nuevoUsuario, password: e.target.value})}
            />
            <select 
              className={`w-full p-4 rounded-2xl outline-none text-sm font-bold text-gray-500 ${neuInput}`}
              value={nuevoUsuario.rol}
              onChange={(e) => setNuevoUsuario({...nuevoUsuario, rol: e.target.value})}
            >
              <option value="Agente">Agente</option>
              <option value="Experto">Experto</option>
              <option value="Admin">Admin</option>
            </select>
            <button className={`w-full text-blue-800 py-4 rounded-2xl uppercase font-bold hover:bg-gray-200 ${neuButton}`}>
              Crear
            </button>
          </form>
        </div>

        {/* COLUMNA DERECHA: TABLA DE USUARIOS */}
        <div className={`lg:col-span-2 p-8 rounded-[35px] ${neuCard}`}>
          <h2 className="text-xl font-black text-gray-700 mb-6 uppercase tracking-tight">Usuarios Activos</h2>
          {cargando ? <Loader2 className="animate-spin mx-auto text-blue-600" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] text-gray-400 uppercase tracking-[0.2em] border-b border-gray-300">
                    <th className="pb-4 font-black">Usuario</th>
                    <th className="pb-4 font-black">Rol</th>
                    <th className="pb-4 font-black text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {usuarios.map(u => (
                    <tr key={u.id} className="group">
                      <td className="py-4">
                        <div className="font-bold text-gray-700">{u.nombre}</div>
                        <div className="text-xs text-gray-400">{u.numero_empleado}</div>
                      </td>
                      <td className="py-4">
                        <span className={`text-[9px] font-black px-3 py-1 rounded-lg ${
                          u.rol === 'Admin' ? 'bg-purple-100 text-purple-600' : 
                          u.rol === 'Experto' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {u.rol}
                        </span>
                      </td>
                      <td className="py-4 text-center">
                        <button 
                          onClick={() => eliminarUsuario(u.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default GestionUsuarios;