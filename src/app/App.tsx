import { useState, useEffect } from 'react';
import { LayoutDashboard, FileSpreadsheet, Package, Users, LogOut, FileDown, Menu, X, Moon, Sun } from 'lucide-react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { OrdersTable } from './components/OrdersTable';
import { ExcelUploader } from './components/ExcelUploader';
import { SuppliersManager } from './components/SuppliersManager';
import { BuyerSelector } from './components/BuyerSelector';
import { Order, Supplier, User } from './types';
import * as XLSX from 'xlsx';
import logoGCC from 'figma:asset/4d5cd00bf0580d53cc8d651e3e7e0181509b1b8d.png';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'upload' | 'suppliers' | 'buyers'>('dashboard');
  const [orders, setOrders] = useState<Order[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedBuyer, setSelectedBuyer] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'En Tiempo' | 'Expeditar' | 'Atrasada' | undefined>(undefined);

  // Cargar datos del localStorage al iniciar
  useEffect(() => {
    const savedTheme = localStorage.getItem('gcc_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }

    const savedOrders = localStorage.getItem('gcc_orders');
    const savedSuppliers = localStorage.getItem('gcc_suppliers');

    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      // Datos de ejemplo iniciales
      const sampleOrders: Order[] = generateSampleOrders();
      setOrders(sampleOrders);
    }

    if (savedSuppliers) {
      setSuppliers(JSON.parse(savedSuppliers));
    } else {
      // Proveedores de ejemplo
      const sampleSuppliers: Supplier[] = [
        {
          id: '1',
          name: 'Cementos del Norte SA',
          rating: 5,
          onTimeDeliveryRate: 95,
          totalOrders: 120,
          lateOrders: 6,
          contactEmail: 'contacto@cementosnorte.com',
          contactPhone: '+52 614 123 4567',
          notes: 'Proveedor confiable'
        },
        {
          id: '2',
          name: 'Materiales Industriales SA',
          rating: 4,
          onTimeDeliveryRate: 85,
          totalOrders: 95,
          lateOrders: 14,
          contactEmail: 'ventas@matindustriales.com',
          contactPhone: '+52 81 987 6543',
          notes: ''
        }
      ];
      setSuppliers(sampleSuppliers);
    }
  }, []);

  // Guardar datos en localStorage cuando cambien
  useEffect(() => {
    if (orders.length > 0) {
      localStorage.setItem('gcc_orders', JSON.stringify(orders));
    }
  }, [orders]);

  useEffect(() => {
    if (suppliers.length > 0) {
      localStorage.setItem('gcc_suppliers', JSON.stringify(suppliers));
    }
  }, [suppliers]);

  // Generar datos de ejemplo
  function generateSampleOrders(): Order[] {
    const buyers = ['Juan Pérez', 'María González', 'Carlos Rodríguez'];
    const plantas = ['C001', 'C002', 'C003', 'C004'];
    const suppliersNames = ['Cementos del Norte SA', 'Materiales Industriales SA', 'Distribuidora ABC SA', 'Grupo Construcción SA'];
    const statuses: Array<'En Tiempo' | 'Expeditar' | 'Atrasada'> = ['En Tiempo', 'Expeditar', 'Atrasada'];

    const sampleOrders: Order[] = [];
    const today = new Date();

    for (let i = 0; i < 50; i++) {
      const orderDate = new Date(today.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const daysToNeed = Math.floor(Math.random() * 20) - 5;
      const needBy = new Date(today.getTime() + daysToNeed * 24 * 60 * 60 * 1000);

      let estatus: 'En Tiempo' | 'Expeditar' | 'Atrasada';
      if (daysToNeed < 0) {
        estatus = 'Atrasada';
      } else if (daysToNeed <= 3) {
        estatus = 'Expeditar';
      } else {
        estatus = 'En Tiempo';
      }

      sampleOrders.push({
        idPo: `ID${100000 + i}`,
        poId: `PO${200000 + i}`,
        buyer: buyers[Math.floor(Math.random() * buyers.length)],
        planta: plantas[Math.floor(Math.random() * plantas.length)],
        supplier: suppliersNames[Math.floor(Math.random() * suppliersNames.length)],
        line: `${Math.floor(Math.random() * 10) + 1}`,
        itemNumber: `ITEM${1000000 + i}`,
        item: `Cemento Tipo ${Math.floor(Math.random() * 5) + 1}`,
        qty: `${Math.floor(Math.random() * 100) + 1}`,
        lineStatus: 'created',
        estatus: estatus,
        needBy: needBy.toLocaleDateString('es-MX'),
        orderDate: orderDate.toLocaleDateString('es-MX'),
        change: 'false',
        estatusOrdenes: '',
        comments: '',
        acknowledgedAt: orderDate.toLocaleDateString('es-MX'),
        lastOpened: orderDate.toLocaleDateString('es-MX'),
        emailOpened: '',
        shipping: 'DAP',
        uom: 'each',
        inFullDeliveryDays: 'Stock'
      });
    }

    return sampleOrders;
  }

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'buyer' && loggedInUser.buyerName) {
      setSelectedBuyer(loggedInUser.buyerName);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedBuyer(undefined);
    setActiveTab('dashboard');
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('gcc_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('gcc_theme', 'light');
    }
  };

  const handleNavigateToOrders = (filter: 'En Tiempo' | 'Expeditar' | 'Atrasada') => {
    setStatusFilter(filter);
    setActiveTab('orders');
  };

  const handleUploadOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
  };

  const handleUpdateSuppliers = (updatedSuppliers: Supplier[]) => {
    setSuppliers(updatedSuppliers);
  };

  const generateReport = () => {
    const reportData = orders.map(order => ({
      'PO ID': order.poId,
      'Buyer': order.buyer,
      'Proveedor': order.supplier,
      'Planta': order.planta,
      'Estatus': order.estatus,
      'Fecha Límite': order.needBy,
      'Fecha Orden': order.orderDate,
      'Item': order.item,
      'Cantidad': order.qty
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte');
    XLSX.writeFile(workbook, `reporte_ordenes_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Obtener lista de buyers únicos y contar órdenes
  const uniqueBuyers = Array.from(new Set(orders.map(order => order.buyer))).sort();
  const buyerOrderCounts = uniqueBuyers.reduce((acc, buyer) => {
    acc[buyer] = orders.filter(o => o.buyer === buyer).length;
    return acc;
  }, {} as Record<string, number>);

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const NavButton = ({ icon: Icon, label, tab }: { icon: any; label: string; tab: typeof activeTab }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        setMobileMenuOpen(false);
        if (tab !== 'orders') setStatusFilter(undefined);
      }}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
        activeTab === tab
          ? 'bg-[#1e3a8a] text-white'
          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="size-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex">
      {/* Sidebar */}
      <div className={`${
        mobileMenuOpen ? 'fixed inset-0 z-50' : 'hidden'
      } lg:relative lg:flex lg:flex-col w-full lg:w-64 bg-white dark:bg-gray-800 shadow-lg`}>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img src={logoGCC} alt="GCC Logo" className="w-10 h-10 object-contain" />
              <span className="font-bold text-lg dark:text-white">Sistema GCC</span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-between">
            <div>
              <p className="font-medium dark:text-white">{user.name}</p>
              <p className="text-xs">{user.role === 'admin' ? 'Administrador' : 'Comprador'}</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title={isDark ? 'Modo claro' : 'Modo oscuro'}
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavButton icon={LayoutDashboard} label="Dashboard" tab="dashboard" />
          <NavButton icon={FileSpreadsheet} label="Órdenes" tab="orders" />
          <NavButton icon={Package} label="Subir Excel" tab="upload" />
          <NavButton icon={Users} label="Proveedores" tab="suppliers" />
          {user.role === 'admin' && (
            <NavButton icon={Users} label="Por Buyer" tab="buyers" />
          )}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
          <button
            onClick={generateReport}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <FileDown className="w-5 h-5" />
            <span>Generar Reporte</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-[#dc2626] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white dark:bg-gray-800 shadow-sm p-4 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="text-gray-700 dark:text-gray-300"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <img src={logoGCC} alt="GCC Logo" className="w-8 h-8 object-contain" />
            <span className="font-bold dark:text-white">Sistema GCC</span>
          </div>
          <div className="w-6" />
        </div>

        <div className="p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {activeTab === 'dashboard' && 'Dashboard de Órdenes'}
              {activeTab === 'orders' && 'Gestión de Órdenes'}
              {activeTab === 'upload' && 'Cargar Archivo Excel'}
              {activeTab === 'suppliers' && 'Gestión de Proveedores'}
              {activeTab === 'buyers' && 'Órdenes por Buyer'}
            </h1>
            {user.role === 'buyer' && (
              <p className="text-gray-600 dark:text-gray-400">Vista de {user.buyerName}</p>
            )}
          </div>

          {/* Content */}
          {activeTab === 'dashboard' && (
            <Dashboard orders={orders} buyerFilter={selectedBuyer} onNavigateToOrders={handleNavigateToOrders} />
          )}

          {activeTab === 'orders' && (
            <OrdersTable orders={orders} buyerFilter={selectedBuyer} initialStatusFilter={statusFilter} />
          )}

          {activeTab === 'upload' && (
            <ExcelUploader orders={orders} existingOrders={orders} onUpload={handleUploadOrders} />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersManager
              suppliers={suppliers}
              orders={orders}
              onUpdateSuppliers={handleUpdateSuppliers}
            />
          )}

          {activeTab === 'buyers' && user.role === 'admin' && (
            <div className="space-y-6">
              <BuyerSelector
                buyers={uniqueBuyers}
                selectedBuyer={selectedBuyer}
                onSelectBuyer={setSelectedBuyer}
                orderCounts={buyerOrderCounts}
              />
              <Dashboard orders={orders} buyerFilter={selectedBuyer} onNavigateToOrders={handleNavigateToOrders} />
              <OrdersTable orders={orders} buyerFilter={selectedBuyer} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}