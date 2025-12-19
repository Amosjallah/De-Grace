
export enum RoomType {
  SINGLE = 'Single Room',
  DELUXE = 'Deluxe Room',
  FAMILY = 'Family Room'
}

export enum RoomStatus {
  AVAILABLE = 'Available',
  BOOKED = 'Booked',
  OCCUPIED = 'Occupied',
  MAINTENANCE = 'Under Maintenance',
  DIRTY = 'Dirty',
  CLEANING = 'Cleaning'
}

export enum UserRole {
  ADMIN = 'Admin',
  RECEPTIONIST = 'Receptionist',
  ACCOUNTANT = 'Accountant',
  MANAGER = 'Manager'
}

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  price: number;
  status: RoomStatus;
  amenities: string[];
  lastCleaned?: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
}

export interface Booking {
  id: string;
  roomId: string;
  guestId: string;
  checkIn: string;
  checkOut: string;
  status: 'Pending' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  source: 'Walk-in' | 'Online' | 'Airbnb' | 'Vrbo';
  reference?: string;
  totalPrice: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
}

export interface ServiceRequest {
  id: string;
  bookingId: string;
  type: 'Laundry' | 'Gazebo' | 'Maintenance' | 'Other';
  description: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Completed';
}

export interface KitchenOrder {
  id: string;
  bookingId: string;
  items: string;
  amount: number;
  status: 'Preparing' | 'Served' | 'Paid';
  timestamp: string;
}

export interface Transaction {
  id: string;
  bookingId?: string;
  amount: number;
  type: 'Income' | 'Expense';
  method: 'Cash' | 'Mobile Money' | 'Card';
  date: string;
  description: string;
}
