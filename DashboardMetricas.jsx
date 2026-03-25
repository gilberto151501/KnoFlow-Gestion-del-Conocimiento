import React from 'react';
import { BarChart3, TrendingUp, Users, Target, Clock } from 'lucide-react';

const DashboardMetricas = () => {
  return (
    <div className="max-w-7xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Métricas de Desempeño KnoFlow</h2>
      
      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="text-blue-600 mb-2"><Target size={24} /></div>
          <div className="text-2xl font-bold text-gray-800">84%</div>
          <div className="text-sm text-gray-500">FCR (Resolución 1er Contacto)</div>
          <div className="text-xs text-green-600 mt-2">↑ 12% vs mes anterior</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="text-orange-600 mb-2"><Clock size={24} /></div>
          <div className="text-2xl font-bold text-gray-800">12 días</div>
          <div className="text-sm text-gray-500">TOB (Tiempo de Onboarding)</div>
          <div className="text-xs text-green-600 mt-2">↓ 5 días de ahorro</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="text-purple-600 mb-2"><Users size={24} /></div>
          <div className="text-2xl font-bold text-gray-800">+1,240</div>
          <div className="text-sm text-gray-500">Consultas Exitosas</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="text-coppelBlue mb-2"><TrendingUp size={24} /></div>
          <div className="text-2xl font-bold text-gray-800">92%</div>
          <div className="text-sm text-gray-500">Precisión Semántica</div>
        </div>
      </div>

      {/* Espacio para Gráficas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-80 flex flex-col items-center justify-center">
          <BarChart3 className="text-gray-200 mb-4" size={48} />
          <p className="text-gray-400 font-medium italic">[Gráfica de Evolución FCR Semanal]</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-80 flex flex-col items-center justify-center">
          <BarChart3 className="text-gray-200 mb-4" size={48} />
          <p className="text-gray-400 font-medium italic">[Top 5 Temas más Buscados]</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardMetricas;