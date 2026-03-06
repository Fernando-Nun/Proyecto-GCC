import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Order } from '../types';

interface ExcelUploaderProps {
  onUpload: (orders: Order[]) => void;
  existingOrders: Order[];
}

export function ExcelUploader({ onUpload, existingOrders }: ExcelUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; stats?: any } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const calculateStatus = (needBy: string, orderDate: string): 'En Tiempo' | 'Expeditar' | 'Atrasada' => {
    const today = new Date();
    const needByDate = new Date(needBy);
    const orderDateObj = new Date(orderDate);

    // Si ya pasó la fecha límite
    if (needByDate < today) {
      return 'Atrasada';
    }

    // Calcular días restantes
    const daysRemaining = Math.ceil((needByDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Si faltan menos de 5 días
    if (daysRemaining <= 5) {
      return 'Expeditar';
    }

    return 'En Tiempo';
  };

  const processFile = async (file: File) => {

    setUploading(true);
    setResult(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Mapear datos del Excel al formato de Order
      const newOrders: Order[] = jsonData.map((row: any) => ({
        idPo: String(row['ID PO'] || ''),
        poId: String(row['PO ID'] || ''),
        buyer: String(row['Buyer'] || ''),
        planta: String(row['Planta'] || ''),
        supplier: String(row['Supplier'] || ''),
        line: String(row['Line'] || ''),
        itemNumber: String(row['Item #'] || ''),
        item: String(row['Item'] || ''),
        qty: String(row['Qty'] || ''),
        lineStatus: String(row['Line Status'] || ''),
        estatus: row['Estatus'] || calculateStatus(row['Need By'], row['Order Date (Header)']),
        needBy: String(row['Need By'] || ''),
        orderDate: String(row['Order Date (Header)'] || ''),
        change: String(row['Change'] || ''),
        estatusOrdenes: String(row['Estatus Ordenes en Transito (Header)'] || ''),
        comments: String(row['Comments'] || ''),
        acknowledgedAt: String(row['Acknowledged At'] || ''),
        lastOpened: String(row['Last Opened'] || ''),
        emailOpened: String(row['Email Opened'] || ''),
        shipping: String(row['Shipping'] || ''),
        uom: String(row['UOM'] || ''),
        inFullDeliveryDays: String(row['In Full Delivery Days'] || '')
      }));

      // Comparar con órdenes existentes y actualizar solo los cambios
      const existingOrdersMap = new Map(existingOrders.map(order => [order.poId, order]));
      const updatedOrders: Order[] = [];
      const newOrdersCount: number[] = [];
      const updatedOrdersCount: number[] = [];

      newOrders.forEach(newOrder => {
        const existingOrder = existingOrdersMap.get(newOrder.poId);
        if (existingOrder) {
          // Actualizar solo si hay cambios
          if (JSON.stringify(existingOrder) !== JSON.stringify(newOrder)) {
            updatedOrders.push(newOrder);
            updatedOrdersCount.push(1);
          } else {
            updatedOrders.push(existingOrder);
          }
        } else {
          updatedOrders.push(newOrder);
          newOrdersCount.push(1);
        }
      });

      onUpload(updatedOrders);

      setResult({
        success: true,
        message: 'Archivo procesado correctamente',
        stats: {
          total: newOrders.length,
          new: newOrdersCount.length,
          updated: updatedOrdersCount.length
        }
      });
    } catch (error) {
      console.error('Error al procesar el archivo:', error);
      setResult({
        success: false,
        message: 'Error al procesar el archivo. Verifica que el formato sea correcto.'
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      await processFile(file);
    } else {
      setResult({
        success: false,
        message: 'Por favor, arrastra un archivo Excel válido (.xlsx o .xls)'
      });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Cargar Archivo Excel</h2>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
          isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-500'
        }`}
      >
        <FileSpreadsheet className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileUpload}
          className="hidden"
          id="excel-upload"
        />

        <label
          htmlFor="excel-upload"
          className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition"
        >
          <Upload className="w-5 h-5" />
          {uploading ? 'Procesando...' : 'Seleccionar Archivo Excel'}
        </label>

        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
          Soporta archivos .xlsx y .xls con el formato estándar de órdenes
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
          O arrastra y suelta el archivo aquí
        </p>
      </div>

      {result && (
        <div className={`mt-4 p-4 rounded-lg flex items-start gap-3 ${
          result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {result.success ? (
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <div>
            <p className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
              {result.message}
            </p>
            {result.stats && (
              <div className="mt-2 text-sm text-green-700 space-y-1">
                <p>Total de órdenes: {result.stats.total}</p>
                <p>Órdenes nuevas: {result.stats.new}</p>
                <p>Órdenes actualizadas: {result.stats.updated}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Formato del Excel:</h3>
        <p className="text-sm text-blue-800 dark:text-blue-200">
          El archivo debe contener las siguientes columnas: ID PO, PO ID, Buyer, Planta, Supplier,
          Line, Item #, Item, Qty, Line Status, Estatus, Need By, Order Date (Header), Change,
          Estatus Ordenes en Transito (Header), Comments, Acknowledged At, Last Opened, Email Opened,
          Shipping, UOM, In Full Delivery Days
        </p>
      </div>
    </div>
  );
}
