import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Lock, Loader2, BookOpen } from 'lucide-react';
import axios from 'axios';

const Login = ({ setUsuarioGlobal }) => {
  const [credenciales, setCredenciales] = useState({ numero_empleado: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const manejarCambio = (e) => {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
  };

  const manejarLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    try {
      const res = await axios.post('http://localhost:5000/api/login', credenciales);
      
      // Ajuste aquí: Si el backend envía el usuario directo en res.data
      const datosUsuario = res.data.usuario; 

      localStorage.setItem('usuario', JSON.stringify(datosUsuario));
      setUsuarioGlobal(datosUsuario);
      navigate('/');
    } catch (err) {
      // Mensaje más específico si el servidor responde con un error
      setError(err.response?.data?.message || 'Credenciales incorrectas');
    } finally {
      setCargando(false);
    }
  };

  // Clases comunes para Neumorfismo
  const neuCard = "bg-[#e0e5ec] shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]";
  const neuInput = "bg-[#e0e5ec] shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]";
  const neuButton = "bg-[#e0e5ec] shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff] active:shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]";

  return (
    <div className="min-h-screen bg-[#e0e5ec] flex items-center justify-center p-6 font-sans">
      <div className={`w-full max-w-md p-10 rounded-[40px] ${neuCard} transition-all duration-500`}>
        
        {/* Encabezado Neumórfico */}
        <div className="text-center mb-10">
          <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${neuButton} text-blue-500`}>
            <BookOpen size={40} strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-black text-gray-600 tracking-tight">KnoFlow</h1>
          <p className="text-gray-500 text-sm mt-2 font-medium">Base de Conocimiento Coppel</p>
        </div>

        <form onSubmit={manejarLogin} className="space-y-8">
          {/* Input Usuario */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-500 uppercase ml-4 mb-2 tracking-widest">
              N° Empleado
            </label>
            <div className={`flex items-center rounded-2xl px-4 py-1 ${neuInput}`}>
              <User className="text-gray-400 mr-3" size={20} />
              <input 
                name="numero_empleado" 
                required 
                onChange={manejarCambio}
                type="text" 
                className="w-full py-3 bg-transparent outline-none text-gray-600 placeholder-gray-400" 
                placeholder="Ingresa tu ID"
              />
            </div>
          </div>

          {/* Input Password */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-500 uppercase ml-4 mb-2 tracking-widest">
              Contraseña
            </label>
            <div className={`flex items-center rounded-2xl px-4 py-1 ${neuInput}`}>
              <Lock className="text-gray-400 mr-3" size={20} />
              <input 
                name="password" 
                required 
                onChange={manejarCambio}
                type="password" 
                className="w-full py-3 bg-transparent outline-none text-gray-600 placeholder-gray-400" 
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-xs text-center font-bold animate-pulse">
              {error}
            </div>
          )}

          {/* Botón Neumórfico */}
          <button 
            disabled={cargando}
            type="submit" 
            className={`w-full py-4 rounded-2xl font-bold text-blue-500 uppercase tracking-widest transition-all ${neuButton} hover:text-blue-700 hover:bg-gray-200`}
          >
            {cargando ? (
              <Loader2 className="animate-spin mx-auto" size={24} />
            ) : (
              <div className="flex items-center justify-center gap-2">
                <span>Acceder</span>
                <LogIn size={20} />
              </div>
            )}
          </button>
        </form>

        <p className="text-center text-gray-400 text-[10px] mt-12 font-bold uppercase tracking-widest">
          Innovación Operativa 2026
        </p>
      </div>
    </div>
  );
};

export default Login;