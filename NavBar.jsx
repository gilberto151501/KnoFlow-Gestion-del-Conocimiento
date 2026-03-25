import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Edit3, BarChart3, ClipboardCheck, LogOut, UserPlus, User } from 'lucide-react';

const Navbar = ({ usuario, setUsuarioGlobal }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('usuario'); // Borramos los datos
    setUsuarioGlobal(null); // Esto nos regresa automáticamente al Login
    navigate('/');
  };

  const activeClass = (path) => 
    location.pathname === path ? "text-gray-300 border-b-2 border-blue-600" : "text-blue-800 hover:text-blue-200";

  return (
    <nav className="bg-blue-500 shadow-[0_4px_10px_#bec3c9] px-6 py-3 flex justify-between items-center sticky top-0 z-40">
      {/* Logo y Nombre del Proyecto */}
      <div className="flex items-center gap-2">
        <div className="bg-blue-800 p-1 px-2 rounded-xl shadow-[4px_4px_8px_#0000FF]">
          <div className="text-white font-black text-xl">K</div>
        </div>
        <span className="text-lg font-bold text-gray-800 hidden sm:inline">KnoFlow</span>
      </div>

      {/* Links de Navegación Condicionales */}
      <div className="flex gap-4 md:gap-8 items-center">
        <Link to="/" className={`flex items-center gap-1 p-2 rounded-xl transition-all hover:animate-bounce ${activeClass('/')}`}>
          <Search size={20} /><span className='hidden md:inline'>Buscador</span>
        </Link>

        <Link to="/editor" className={`flex items-center gap-1 p-2 rounded-xl transition-all hover:animate-bounce ${activeClass('/editor')}`}>
          <Edit3 size={18} /> <span className='hidden md:inline'>Crear Contenido </span> 
        </Link>

        <Link to="/metricas" className={`flex items-center gap-1 p-2 rounded-xl transition-all hover:animate-bounce ${activeClass('/metricas')}`}>
          <BarChart3 size={18} /> <span className='hidden md:inline'>Métricas</span> 
        </Link>

        {/* Solo Admins ven "Validación y Usuarios" */}
        {(usuario.rol === 'Admin' || usuario.rol === 'Experto') && (
          <Link to="/validacion" className={`flex items-center gap-1 p-2 rounded-xl transition-all hover:animate-bounce ${activeClass('/validacion')}`}>
            <ClipboardCheck size={18} /> <span className='hidden md:inline'>Validación</span> 
          </Link>
        )}
      
        {(usuario.rol === 'Admin') && (
          <Link to="/usuarios" className={`flex items-center gap-1 p-2 rounded-xl transition-all hover:animate-bounce ${activeClass('/usuarios')}`}>
            <UserPlus size={18} /> Usuarios
          </Link>
        )}

      </div>
      
      {/* Perfil de Usuario y Logout */}
      <div className="flex items-center gap-2 md:gap-4 border-l pl-6">
        <div className="text-right hidden lg:block">
          <p className="text-m font-bold text-gray-800 leading-none">{usuario.nombre}</p>
          <p className="text-[12px] text-blue-800 font-medium uppercase tracking-tighter">{usuario.rol}</p>
        </div>
        <div className="bg-blue-800 p-2 rounded-xl text-gray-200 shadow-[4px_4px_8px_#0000FF]">
          <User size={20} />
        </div>
        <button 
          onClick={cerrarSesion}
          className="text-yellow-400 hover:text-red-600 transition-colors rounded-lg shadow-[3px_3px_6px_#bec3c9,-3px_-3px_6px_#ffffff]active:shadow-[inset_2px_2px_4px_#bec3c9] hover:animate-bounce"
          title="Cerrar Sesión"
        >
          <LogOut size={28} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;