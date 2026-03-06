import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Star } from 'lucide-react';
import { Supplier, Order } from '../types';

interface SuppliersManagerProps {
  suppliers: Supplier[];
  orders: Order[];
  onUpdateSuppliers: (suppliers: Supplier[]) => void;
}

export function SuppliersManager({ suppliers, orders, onUpdateSuppliers }: SuppliersManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Supplier>>({});

  // Calcular métricas de proveedores basado en órdenes
  const calculateSupplierMetrics = (supplierName: string) => {
    const supplierOrders = orders.filter(order => order.supplier === supplierName);
    const totalOrders = supplierOrders.length;
    const onTimeOrders = supplierOrders.filter(order => order.estatus === 'En Tiempo').length;
    const lateOrders = supplierOrders.filter(order => order.estatus === 'Atrasada').length;
    const onTimeRate = totalOrders > 0 ? (onTimeOrders / totalOrders) * 100 : 0;

    return {
      totalOrders,
      lateOrders,
      onTimeDeliveryRate: parseFloat(onTimeRate.toFixed(1)),
      rating: onTimeRate >= 90 ? 5 : onTimeRate >= 80 ? 4 : onTimeRate >= 70 ? 3 : onTimeRate >= 60 ? 2 : 1
    };
  };

  const handleAdd = () => {
    if (formData.name && formData.contactEmail) {
      const newSupplier: Supplier = {
        id: Date.now().toString(),
        name: formData.name,
        rating: 5,
        onTimeDeliveryRate: 100,
        totalOrders: 0,
        lateOrders: 0,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone || '',
        notes: formData.notes || ''
      };
      onUpdateSuppliers([...suppliers, newSupplier]);
      setFormData({});
      setShowAddForm(false);
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier.id);
    setFormData(supplier);
  };

  const handleSave = () => {
    if (editingId && formData.name) {
      const updated = suppliers.map(s =>
        s.id === editingId
          ? { ...s, ...formData } as Supplier
          : s
      );
      onUpdateSuppliers(updated);
      setEditingId(null);
      setFormData({});
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este proveedor?')) {
      onUpdateSuppliers(suppliers.filter(s => s.id !== id));
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({});
  };

  // Actualizar métricas de proveedores existentes
  const suppliersWithMetrics = suppliers.map(supplier => {
    const metrics = calculateSupplierMetrics(supplier.name);
    return {
      ...supplier,
      ...metrics
    };
  }).sort((a, b) => b.onTimeDeliveryRate - a.onTimeDeliveryRate);

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          className={`w-4 h-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Gestión de Proveedores</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Agregar Proveedor
        </button>
      </div>

      {/* Formulario de agregar */}
      {showAddForm && (
        <div className="mb-6 p-4 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4">Nuevo Proveedor</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nombre del proveedor *"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input
              type="email"
              placeholder="Email de contacto *"
              value={formData.contactEmail || ''}
              onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input
              type="tel"
              placeholder="Teléfono de contacto"
              value={formData.contactPhone || ''}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input
              type="text"
              placeholder="Notas"
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Guardar
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Top 5 Proveedores */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">🏆 Top 5 Mejores Proveedores</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {suppliersWithMetrics.slice(0, 5).map((supplier, index) => (
            <div key={supplier.id} className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">#{index + 1}</span>
                <StarRating rating={supplier.rating} />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 truncate">{supplier.name}</h4>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">{supplier.onTimeDeliveryRate}%</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{supplier.totalOrders} órdenes</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla de proveedores */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Proveedor</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Rating</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">% A Tiempo</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Total Órdenes</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Retrasadas</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Contacto</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {suppliersWithMetrics.map((supplier) => (
              <tr key={supplier.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-4 py-3">
                  {editingId === supplier.id ? (
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="px-2 py-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded w-full"
                    />
                  ) : (
                    <span className="font-medium text-gray-900 dark:text-white">{supplier.name}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StarRating rating={supplier.rating} />
                </td>
                <td className="px-4 py-3">
                  <span className={`font-semibold ${
                    supplier.onTimeDeliveryRate >= 90 ? 'text-green-600 dark:text-green-400' :
                    supplier.onTimeDeliveryRate >= 70 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {supplier.onTimeDeliveryRate}%
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{supplier.totalOrders}</td>
                <td className="px-4 py-3 text-red-600 dark:text-red-400 font-semibold">{supplier.lateOrders}</td>
                <td className="px-4 py-3">
                  {editingId === supplier.id ? (
                    <div className="space-y-1">
                      <input
                        type="email"
                        value={formData.contactEmail || ''}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        className="px-2 py-1 border border-gray-300 rounded w-full text-xs"
                        placeholder="Email"
                      />
                      <input
                        type="tel"
                        value={formData.contactPhone || ''}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        className="px-2 py-1 border border-gray-300 rounded w-full text-xs"
                        placeholder="Teléfono"
                      />
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p>{supplier.contactEmail}</p>
                      {supplier.contactPhone && <p>{supplier.contactPhone}</p>}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === supplier.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={handleSave}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title="Guardar"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleCancel}
                        className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                        title="Cancelar"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(supplier)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(supplier.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {suppliersWithMetrics.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">No hay proveedores registrados</p>
      )}
    </div>
  );
}
