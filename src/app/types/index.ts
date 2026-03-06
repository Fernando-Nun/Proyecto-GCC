export interface Order {
  idPo: string;
  poId: string;
  buyer: string;
  planta: string;
  supplier: string;
  line: string;
  itemNumber: string;
  item: string;
  qty: string;
  lineStatus: string;
  estatus: 'En Tiempo' | 'Expeditar' | 'Atrasada';
  needBy: string;
  orderDate: string;
  change: string;
  estatusOrdenes: string;
  comments: string;
  acknowledgedAt: string;
  lastOpened: string;
  emailOpened: string;
  shipping: string;
  uom: string;
  inFullDeliveryDays: string;
}

export interface Supplier {
  id: string;
  name: string;
  rating: number;
  onTimeDeliveryRate: number;
  totalOrders: number;
  lateOrders: number;
  contactEmail: string;
  contactPhone: string;
  notes: string;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'buyer';
  buyerName?: string;
}
