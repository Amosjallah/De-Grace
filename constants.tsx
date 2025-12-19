
import { Room, RoomType, RoomStatus, Guest, Booking, Transaction, ServiceRequest } from './types';

export const INITIAL_ROOMS: Room[] = [
  { id: '1', number: '101', type: RoomType.SINGLE, price: 350, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC'] },
  { id: '2', number: '102', type: RoomType.DELUXE, price: 550, status: RoomStatus.OCCUPIED, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Mini Fridge'] },
  { id: '3', number: '103', type: RoomType.SINGLE, price: 350, status: RoomStatus.MAINTENANCE, amenities: ['Wi-Fi', 'DSTV'] },
  { id: '4', number: '104', type: RoomType.DELUXE, price: 550, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Balcony'] },
  { id: '5', number: '105', type: RoomType.SINGLE, price: 350, status: RoomStatus.DIRTY, amenities: ['Wi-Fi', 'DSTV', 'AC'] },
  { id: '6', number: '201', type: RoomType.FAMILY, price: 800, status: RoomStatus.BOOKED, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Kitchenette'] },
  { id: '7', number: '202', type: RoomType.DELUXE, price: 550, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Balcony'] },
  { id: '8', number: '203', type: RoomType.DELUXE, price: 550, status: RoomStatus.OCCUPIED, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Mini Fridge'] },
  { id: '9', number: '204', type: RoomType.FAMILY, price: 850, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Kitchenette', 'Extra Bed'] },
  { id: '10', number: '205', type: RoomType.SINGLE, price: 350, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC'] },
  { id: '11', number: '301', type: RoomType.DELUXE, price: 600, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Premium View'] },
  { id: '12', number: '302', type: RoomType.DELUXE, price: 600, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Premium View'] },
  { id: '13', number: '303', type: RoomType.FAMILY, price: 950, status: RoomStatus.OCCUPIED, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Full Kitchen', 'Terrace Access'] },
  { id: '14', number: '304', type: RoomType.SINGLE, price: 400, status: RoomStatus.AVAILABLE, amenities: ['Wi-Fi', 'DSTV', 'AC'] },
  { id: '15', number: '305', type: RoomType.DELUXE, price: 650, status: RoomStatus.MAINTENANCE, amenities: ['Wi-Fi', 'DSTV', 'AC', 'Jacuzzi'] },
];

export const INITIAL_GUESTS: Guest[] = [
  { id: 'g1', name: 'Kwame Mensah', email: 'kwame@example.com', phone: '0240001111', country: 'Ghana' },
  { id: 'g2', name: 'John Doe', email: 'john@example.com', phone: '0501112222', country: 'USA' },
  { id: 'g3', name: 'Abena Osei', email: 'abena@example.com', phone: '0273334444', country: 'Ghana' },
  { id: 'g4', name: 'Sarah Jenkins', email: 'sarah.j@example.com', phone: '0559998888', country: 'UK' },
  { id: 'g5', name: 'Kofi Annan Jr.', email: 'kofi@example.com', phone: '0207776666', country: 'Ghana' },
  { id: 'g6', name: 'Elena Rodriguez', email: 'elena@example.com', phone: '0545554444', country: 'Spain' },
  { id: 'g7', name: 'David Smith', email: 'david.s@example.com', phone: '0241112222', country: 'Canada' },
  { id: 'g8', name: 'Amina Bello', email: 'amina@example.com', phone: '0504445555', country: 'Nigeria' },
  { id: 'g9', name: 'Yuki Tanaka', email: 'yuki@example.com', phone: '0572223333', country: 'Japan' },
  { id: 'g10', name: 'Ama Boateng', email: 'ama.b@example.com', phone: '0248887777', country: 'Ghana' },
];

// Helper to get dates relative to today for better demo
const today = new Date();
const formatDate = (days: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 'b1', roomId: '2', guestId: 'g1', checkIn: formatDate(-5), checkOut: formatDate(2), status: 'CheckedIn', source: 'Airbnb', reference: 'AIR123', totalPrice: 3850, paymentStatus: 'Paid' },
  { id: 'b2', roomId: '8', guestId: 'g3', checkIn: formatDate(-2), checkOut: formatDate(3), status: 'CheckedIn', source: 'Walk-in', totalPrice: 2750, paymentStatus: 'Paid' },
  { id: 'b3', roomId: '6', guestId: 'g2', checkIn: formatDate(3), checkOut: formatDate(7), status: 'Confirmed', source: 'Vrbo', reference: 'VRB456', totalPrice: 3200, paymentStatus: 'Partial' },
  { id: 'b4', roomId: '13', guestId: 'g8', checkIn: formatDate(-3), checkOut: formatDate(4), status: 'CheckedIn', source: 'Online', totalPrice: 6650, paymentStatus: 'Paid' },
  { id: 'b5', roomId: '1', guestId: 'g5', checkIn: formatDate(8), checkOut: formatDate(12), status: 'Confirmed', source: 'Walk-in', totalPrice: 1400, paymentStatus: 'Unpaid' },
  { id: 'b6', roomId: '11', guestId: 'g6', checkIn: formatDate(1), checkOut: formatDate(5), status: 'Confirmed', source: 'Airbnb', reference: 'AIR789', totalPrice: 2400, paymentStatus: 'Paid' },
  { id: 'b7', roomId: '12', guestId: 'g7', checkIn: formatDate(5), checkOut: formatDate(10), status: 'Confirmed', source: 'Online', totalPrice: 3000, paymentStatus: 'Unpaid' },
  { id: 'b8', roomId: '10', guestId: 'g9', checkIn: formatDate(0), checkOut: formatDate(2), status: 'Confirmed', source: 'Vrbo', reference: 'VRB012', totalPrice: 700, paymentStatus: 'Paid' },
  { id: 'b9', roomId: '4', guestId: 'g4', checkIn: formatDate(14), checkOut: formatDate(20), status: 'Confirmed', source: 'Walk-in', totalPrice: 3300, paymentStatus: 'Unpaid' },
  { id: 'b10', roomId: '7', guestId: 'g10', checkIn: formatDate(-10), checkOut: formatDate(-5), status: 'CheckedOut', source: 'Airbnb', totalPrice: 2750, paymentStatus: 'Paid' },
  { id: 'b11', roomId: '5', guestId: 'g2', checkIn: formatDate(-4), checkOut: formatDate(-1), status: 'CheckedOut', source: 'Online', totalPrice: 1050, paymentStatus: 'Paid' },
  { id: 'b12', roomId: '2', guestId: 'g4', checkIn: formatDate(10), checkOut: formatDate(15), status: 'Confirmed', source: 'Online', totalPrice: 2750, paymentStatus: 'Unpaid' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', bookingId: 'b1', amount: 3850, type: 'Income', method: 'Mobile Money', date: formatDate(-5), description: 'Full Payment for Booking B1' },
  { id: 't2', amount: 150, type: 'Expense', method: 'Cash', date: formatDate(-4), description: 'Cleaning Supplies - Bleach and Soaps' },
  { id: 't3', bookingId: 'b2', amount: 2750, type: 'Income', method: 'Card', date: formatDate(-2), description: 'Unit 202 Stay Payment' },
  { id: 't4', amount: 500, type: 'Expense', method: 'Mobile Money', date: formatDate(-3), description: 'ECG Electricity Token' },
  { id: 't5', amount: 200, type: 'Expense', method: 'Cash', date: formatDate(-1), description: 'Garden Maintenance' },
  { id: 't6', bookingId: 'b4', amount: 6650, type: 'Income', method: 'Mobile Money', date: formatDate(-3), description: 'Family Suite Advance' },
  { id: 't7', amount: 120, type: 'Expense', method: 'Cash', date: formatDate(-1), description: 'Replacement DSTV Remote' },
  { id: 't8', bookingId: 'b3', amount: 1000, type: 'Income', method: 'Mobile Money', date: formatDate(0), description: 'Deposit for June Stay' },
  { id: 't9', amount: 300, type: 'Expense', method: 'Mobile Money', date: formatDate(0), description: 'Water Bill Payment' },
  { id: 't10', bookingId: 'b10', amount: 2750, type: 'Income', method: 'Card', date: formatDate(-10), description: 'Settlement for Stay b10' },
];

export const INITIAL_SERVICE_REQUESTS: ServiceRequest[] = [
  { id: 'SR1', bookingId: 'b1', type: 'Laundry', description: 'Wash and press 10 shirts and 2 suits', amount: 150, date: formatDate(-2), status: 'Completed' },
  { id: 'SR2', bookingId: 'b2', type: 'Other', description: 'Gazebo lunch setup for 4 people', amount: 200, date: formatDate(-1), status: 'Completed' },
  { id: 'SR3', bookingId: 'b4', type: 'Laundry', description: 'Daily towel refresh and laundry for family', amount: 80, date: formatDate(0), status: 'Pending' },
  { id: 'SR4', bookingId: 'b1', type: 'Maintenance', description: 'Check AC remote battery', amount: 0, date: formatDate(1), status: 'Pending' },
  { id: 'SR5', bookingId: 'b8', type: 'Other', description: 'Extra pillows and airport shuttle arrangement', amount: 120, date: formatDate(0), status: 'Pending' },
];

export const BRAND_COLORS = {
  primary: '#1E293B', 
  secondary: '#D4AF37', 
  accent: '#0F172A', 
};

export const CONTACT_INFO = {
  phone: '0245 13 80 11 / 0244 42 62 38',
  email: 'degracemanuel@gmail.com',
  address: 'Weija Gbawe, Accra – Ghana'
};
