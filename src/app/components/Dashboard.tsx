import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, AlertTriangle, Bell, Download } from 'lucide-react';
import { Order } from '../types';

interface DashboardProps {
  orders: Order[];
  buyerFilter?: string;
  onNavigateToOrders?: (filter: 'En Tiempo' | 'Expeditar' | 'Atrasada') => void;
}

export function Dashboard({ orders, buyerFilter, onNavigateToOrders }: DashboardProps) {
  // Filtrar por buyer si se especifica
  const filteredOrders = buyerFilter
    ? orders.filter(order => order.buyer === buyerFilter)
    : orders;

  // Calcular KPIs
  const enTiempo = filteredOrders.filter(order => order.estatus === 'En Tiempo').length;
  const expeditar = filteredOrders.filter(order => order.estatus === 'Expeditar').length;
  const atrasada = filteredOrders.filter(order => order.estatus === 'Atrasada').length;
  const total = filteredOrders.length;

  const kpiData = {
    enTiempo: {
      count: enTiempo,
      percentage: total > 0 ? ((enTiempo / total) * 100).toFixed(1) : 0
    },
    expeditar: {
      count: expeditar,
      percentage: total > 0 ? ((expeditar / total) * 100).toFixed(1) : 0
    },
    atrasada: {
      count: atrasada,
      percentage: total > 0 ? ((atrasada / total) * 100).toFixed(1) : 0
    }
  };

  // Datos por planta
  const plantasData = Object.entries(
    filteredOrders.reduce((acc, order) => {
      acc[order.planta] = (acc[order.planta] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Datos por estatus para gráfico de pie
  const statusData = [
    { name: 'En Tiempo', value: enTiempo, color: '#10b981' },
    { name: 'Expeditar', value: expeditar, color: '#f59e0b' },
    { name: 'Atrasada', value: atrasada, color: '#ef4444' }
  ];

  // Calcular órdenes urgentes (atrasadas + próximas a vencer en 3 días)
  const today = new Date();
  const urgentOrders = filteredOrders.filter(order => {
    if (order.estatus === 'Atrasada') return true;
    const needBy = new Date(order.needBy);
    const diffDays = Math.ceil((needBy.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  }).slice(0, 5);

  // Top proveedores con más órdenes
  const suppliersData = Object.entries(
    filteredOrders.reduce((acc, order) => {
      acc[order.supplier] = (acc[order.supplier] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => ({ name, value }));

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* En Tiempo Card */}
        <button
          onClick={() => onNavigateToOrders?.('En Tiempo')}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-all hover:scale-105 text-left"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-sm font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/50 px-3 py-1 rounded-full">
              {kpiData.enTiempo.percentage}%
            </span>
          </div>
          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">En Tiempo</h3>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{kpiData.enTiempo.count}</p>
            <span className="text-xl text-gray-500 dark:text-gray-400 mb-1">órdenes</span>
          </div>
        </button>

        {/* Expeditar Card */}
        <button
          onClick={() => onNavigateToOrders?.('Expeditar')}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-yellow-500 hover:shadow-xl transition-all hover:scale-105 text-left"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <span className="text-sm font-semibold text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/50 px-3 py-1 rounded-full">
              {kpiData.expeditar.percentage}%
            </span>
          </div>
          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">Expeditar</h3>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{kpiData.expeditar.count}</p>
            <span className="text-xl text-gray-500 dark:text-gray-400 mb-1">órdenes</span>
          </div>
        </button>

        {/* Atrasada Card */}
        <button
          onClick={() => onNavigateToOrders?.('Atrasada')}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-red-600 hover:shadow-xl transition-all hover:scale-105 text-left"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="bg-red-100 dark:bg-red-900 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <span className="text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/50 px-3 py-1 rounded-full">
              {kpiData.atrasada.percentage}%
            </span>
          </div>
          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">Atrasada</h3>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{kpiData.atrasada.count}</p>
            <span className="text-xl text-gray-500 dark:text-gray-400 mb-1">órdenes</span>
          </div>
        </button>
      </div>

      {/* Órdenes Urgentes + Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Órdenes Urgentes */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Órdenes Urgentes</h3>
            <Bell className="w-5 h-5 text-red-500" />
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {urgentOrders.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">No hay órdenes urgentes</p>
            ) : (
              urgentOrders.map((order) => (
                <div key={order.poId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-sm text-gray-900 dark:text-white">PO: {order.poId}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.estatus === 'Atrasada' ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400' : 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-400'
                    }`}>
                      {order.estatus}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    <span className="font-medium">Proveedor:</span> {order.supplier}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    <span className="font-medium">Fecha límite:</span> {order.needBy}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Planta:</span> {order.planta}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Gráfico de Pie - Distribución por Estatus */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Distribución por Estatus</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de Barras - Órdenes por Proveedor */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Proveedores</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={suppliersData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#6b7280"
                width={100}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Bar dataKey="value" fill="#1e3a8a" name="Órdenes" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico de distribución por planta */}
      {plantasData.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Distribución por Planta</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={plantasData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Bar dataKey="value" fill="#dc2626" name="Órdenes" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
