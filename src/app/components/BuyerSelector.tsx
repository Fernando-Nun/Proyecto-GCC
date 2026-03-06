import { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';

interface BuyerSelectorProps {
  buyers: string[];
  selectedBuyer: string | undefined;
  onSelectBuyer: (buyer: string | undefined) => void;
  orderCounts: Record<string, number>;
}

export function BuyerSelector({ buyers, selectedBuyer, onSelectBuyer, orderCounts }: BuyerSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBuyers = useMemo(() => {
    if (!searchTerm) return buyers;
    return buyers.filter(buyer =>
      buyer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [buyers, searchTerm]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Seleccionar Buyer</h2>

      {/* Buscador */}
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar buyer por nombre..."
          className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Opción "Todos" */}
      <div className="mb-4">
        <button
          onClick={() => onSelectBuyer(undefined)}
          className={`w-full p-4 rounded-lg border-2 transition text-left ${
            selectedBuyer === undefined
              ? 'border-[#1e3a8a] bg-blue-50 dark:bg-blue-900/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
          }`}
        >
          <div className="flex justify-between items-center">
            <p className="font-semibold text-gray-900 dark:text-white">Todos los Buyers</p>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              selectedBuyer === undefined
                ? 'bg-[#1e3a8a] text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}>
              {Object.values(orderCounts).reduce((a, b) => a + b, 0)} órdenes
            </span>
          </div>
        </button>
      </div>

      {/* Lista de buyers */}
      <div className="max-h-[500px] overflow-y-auto space-y-2">
        {filteredBuyers.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            No se encontraron buyers con ese nombre
          </p>
        ) : (
          filteredBuyers.map((buyer) => (
            <button
              key={buyer}
              onClick={() => onSelectBuyer(buyer)}
              className={`w-full p-3 rounded-lg border transition text-left ${
                selectedBuyer === buyer
                  ? 'border-[#1e3a8a] bg-blue-50 dark:bg-blue-900/30 border-2'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="flex justify-between items-center">
                <p className={`font-medium ${
                  selectedBuyer === buyer
                    ? 'text-[#1e3a8a] dark:text-blue-400'
                    : 'text-gray-900 dark:text-white'
                }`}>
                  {buyer}
                </p>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  selectedBuyer === buyer
                    ? 'bg-[#1e3a8a] text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}>
                  {orderCounts[buyer] || 0} órdenes
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {searchTerm && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          Mostrando {filteredBuyers.length} de {buyers.length} buyers
        </p>
      )}
    </div>
  );
}
