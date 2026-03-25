// src/App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/NavBar';
import GestionUsuarios from './pages/GestionUsuarios';
import DashboardAgente from './pages/DashboardAgente';
import VistaArticulo from './pages/VistaArticulo';
import EditorExperto from './pages/EditorExperto';
import PanelValidacion from './pages/PanelValidacion';
import DashboardMetricas from './pages/DashboardMetricas';
import Login from './pages/Login'; 

function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
console.log("Usuario actual en App:", usuario);
  return (
    <Router>
      <div className="min-h-screen bg-gray-50" translate='no'>
        {/* Solo mostramos el Navbar si el usuario ya inició sesión */}
        {usuario && <Navbar usuario={usuario} setUsuarioGlobal={setUsuario} />} 
        
        <main className={usuario ? "w-full max-w-7xl mx-auto p-4 md:p-8" : ""}>
          <Routes>
            {/* Si NO hay usuario, cualquier ruta muestra Login. Si HAY usuario, redirige al Dashboard */}
            <Route 
              path="/login" 
              element={!usuario ? <Login setUsuarioGlobal={setUsuario} /> : <Navigate to="/" />} 
            />

            {/* Rutas protegidas: si no hay usuario, mandamos a /login */}
            <Route 
              path="/" 
              element={usuario ? <DashboardAgente usuario={usuario} /> : <Navigate to="/login" />} 
            />
            
            <Route 
              path="/articulo/:id" 
              element={usuario ? <VistaArticulo usuario={usuario} /> : <Navigate to="/login" />} 
            />
            
            <Route 
              path="/editor" 
              element={usuario? <EditorExperto usuario={usuario}/> : <Navigate to="/login" />} 
            />
            
            <Route 
              path="/validacion" 
              element={usuario && usuario.rol !== 'Agente' ? <PanelValidacion usuario={usuario} /> : <Navigate to="/login" />} 
            />
            
            <Route 
              path="/usuarios" 
              element={usuario && usuario.rol === 'Admin' ? <GestionUsuarios /> : <Navigate to="/" />} 
            />
            <Route 
              path="/metricas" 
              element={usuario ? <DashboardMetricas /> : <Navigate to="/login" />} 
            />

            {/* Comodín: cualquier otra ruta manda al login o inicio */}
            <Route path="*" element={<Navigate to={usuario ? "/" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;