
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, BedDouble, CalendarCheck, Users, Utensils, WashingMachine, 
  Wallet, LogOut, Plus, CheckCircle2, Clock, AlertCircle, Menu, X, Sparkles, 
  Trash2, Edit2, FileText, Printer, Hammer, SprayCan, Check, ChevronRight, 
  Loader2, Bell, Activity, CalendarDays, TrendingUp, ArrowUpRight, ArrowDownRight,
  Search, CreditCard, DollarSign, PieChart, Filter, Download, Receipt, History, Home,
  UserPlus, Mail, Phone, Globe, MapPin, Calendar, ClipboardList, Send
} from 'lucide-react';
import { 
  Room, RoomStatus, UserRole, Booking, Guest, Transaction, ServiceRequest, RoomType 
} from './types';
import { 
  INITIAL_ROOMS, INITIAL_BOOKINGS, INITIAL_GUESTS, INITIAL_TRANSACTIONS, INITIAL_SERVICE_REQUESTS 
} from './constants';
import { getBusinessInsights } from './geminiService';
import { 
  CartesianGrid, Tooltip, ResponsiveContainer, XAxis, YAxis, BarChart, Bar, Cell
} from 'recharts';
import { supabase, isSupabaseConfigured } from './supabaseClient';

// --- Shared UI Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-slate-800 text-yellow-500 font-semibold shadow-lg' 
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
    }`}
  >
    <Icon size={18} />
    <span className="text-sm">{label}</span>
  </button>
);

const StatsCard = ({ title, value, icon: Icon, color, subtitle, trend }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
        <h3 className="text-2xl font-black mt-1 text-slate-900 tracking-tight">{value}</h3>
        {subtitle && <p className="text-[10px] text-slate-400 mt-1">{subtitle}</p>}
        {trend !== undefined && (
          <div className={`mt-2 flex items-center text-[10px] font-bold ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {trend >= 0 ? <ArrowUpRight size={12} className="mr-1" /> : <ArrowDownRight size={12} className="mr-1" />}
            {Math.abs(trend)}% vs last month
          </div>
        )}
      </div>
      <div className={`p-3 rounded-2xl ${color} shadow-lg shadow-indigo-50 text-white`}>
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }: any) => {
  if (!onClose || !isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <h3 className="font-black text-xl text-slate-900 tracking-tight">{title}</h3>
          <button onClick={onClose} className="p-2.5 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X size={20}/></button>
        </div>
        <div className="p-8 max-h-[85vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default function App() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isLoading, setIsLoading] = useState(false);

  // Core State
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [guests, setGuests] = useState<Guest[]>(INITIAL_GUESTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(INITIAL_SERVICE_REQUESTS);

  // UI Control
  const [transactionSearch, setTransactionSearch] = useState('');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<'All' | 'Income' | 'Expense'>('All');
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [modalType, setModalType] = useState<string | null>(null);
  const [pendingBooking, setPendingBooking] = useState<Booking | null>(null);
  const [showReportSuccess, setShowReportSuccess] = useState(false);

  // --- Supabase Data Sync ---
  useEffect(() => {
    const fetchData = async () => {
      if (!isSupabaseConfigured()) return;
      setIsLoading(true);
      try {
        const [rRes, bRes, gRes, tRes, sRes] = await Promise.all([
          supabase.from('rooms').select('*'),
          supabase.from('bookings').select('*'),
          supabase.from('guests').select('*'),
          supabase.from('transactions').select('*'),
          supabase.from('service_requests').select('*')
        ]);

        if (rRes.data?.length) setRooms(rRes.data);
        if (bRes.data?.length) setBookings(bRes.data);
        if (gRes.data?.length) setGuests(gRes.data);
        if (tRes.data?.length) setTransactions(tRes.data);
        if (sRes.data?.length) setServiceRequests(sRes.data);
      } catch (err) {
        console.error("Supabase sync failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Daily Metrics Calculations ---
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const dailyReportData = useMemo(() => {
    const roomsBooked = bookings.filter(b => b.status === 'Confirmed' || b.status === 'CheckedIn').length;
    const amountPaid = transactions
      .filter(t => t.type === 'Income' && t.date === todayStr)
      .reduce((sum, t) => sum + t.amount, 0);
    const roomsAvailable = rooms.filter(r => r.status === RoomStatus.AVAILABLE).length;
    const checkIns = bookings.filter(b => b.status === 'CheckedIn' && b.checkIn === todayStr).length;
    const checkOuts = bookings.filter(b => b.status === 'CheckedOut' && b.checkOut === todayStr).length;

    return { roomsBooked, amountPaid, roomsAvailable, checkIns, checkOuts };
  }, [bookings, transactions, rooms, todayStr]);

  // --- Business Intelligence ---
  const occupancyRate = useMemo(() => {
    const occupied = rooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
    return Math.round((occupied / rooms.length) * 100);
  }, [rooms]);

  const financialMetrics = useMemo(() => {
    const income = transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
    const receivables = bookings
      .filter(b => b.paymentStatus !== 'Paid' && b.status !== 'Cancelled')
      .reduce((s, b) => s + b.totalPrice, 0);
    return { income, expenses, profit: income - expenses, receivables };
  }, [transactions, bookings]);

  const chartData = useMemo(() => {
    const daily: Record<string, { date: string, income: number, expense: number }> = {};
    transactions.forEach(t => {
      const d = t.date;
      if (!daily[d]) daily[d] = { date: d, income: 0, expense: 0 };
      if (t.type === 'Income') daily[d].income += t.amount;
      else daily[d].expense += t.amount;
    });
    return Object.values(daily).sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  }, [transactions]);

  // --- AI Hook ---
  useEffect(() => {
    if ((userRole === UserRole.ADMIN || userRole === UserRole.MANAGER) && !isLoading) {
      const fetchInsights = async () => {
        setIsLoadingInsights(true);
        const insights = await getBusinessInsights({ occupancy: occupancyRate, revenue: financialMetrics.income, bookings });
        setAiInsights(insights);
        setIsLoadingInsights(false);
      };
      fetchInsights();
    }
  }, [userRole, occupancyRate, financialMetrics.income, isLoading]);

  // --- Handlers ---

  const handleReviewBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const tempBooking: Booking = {
      id: 'B' + Math.random().toString(36).substr(2, 5).toUpperCase(),
      roomId: formData.get('roomId') as string,
      guestId: formData.get('guestId') as string,
      checkIn: formData.get('checkIn') as string,
      checkOut: formData.get('checkOut') as string,
      status: 'Confirmed',
      source: 'Walk-in',
      totalPrice: Number(formData.get('totalPrice')),
      paymentStatus: 'Unpaid'
    };
    setPendingBooking(tempBooking);
    setModalType('confirmBooking');
  };

  const finalizeBooking = async () => {
    if (!pendingBooking) return;
    if (isSupabaseConfigured()) {
      try {
        await supabase.from('bookings').insert([pendingBooking]);
        await supabase.from('rooms').update({ status: RoomStatus.BOOKED }).eq('id', pendingBooking.roomId);
      } catch (err) {
        console.error("Failed to finalize booking:", err);
      }
    }
    setBookings([pendingBooking, ...bookings]);
    setRooms(rooms.map(r => r.id === pendingBooking.roomId ? { ...r, status: RoomStatus.BOOKED } : r));
    setPendingBooking(null);
    setModalType(null);
  };

  const handleSendReport = () => {
    setIsLoading(true);
    // Simulate API call to send report
    setTimeout(() => {
      setIsLoading(false);
      setModalType(null);
      setShowReportSuccess(true);
      setTimeout(() => setShowReportSuccess(false), 3000);
    }, 1500);
  };

  const completeService = async (id: string) => {
    const sr = serviceRequests.find(s => s.id === id);
    if (!sr) return;
    const newTx: Transaction = {
      id: 'T' + Math.random().toString(36).substr(2, 5).toUpperCase(),
      bookingId: sr.bookingId,
      amount: sr.amount,
      type: 'Income',
      method: 'Cash',
      date: new Date().toISOString().split('T')[0],
      description: `Completed Service: ${sr.type} - ${sr.description}`
    };
    if (isSupabaseConfigured()) {
      await Promise.all([
        supabase.from('service_requests').update({ status: 'Completed' }).eq('id', id),
        supabase.from('transactions').insert([newTx])
      ]);
    }
    setServiceRequests(prev => prev.map(s => s.id === id ? { ...s, status: 'Completed' } : s));
    setTransactions([newTx, ...transactions]);
  };

  const checkIn = async (id: string) => {
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    if (isSupabaseConfigured()) {
      await Promise.all([
        supabase.from('bookings').update({ status: 'CheckedIn' }).eq('id', id),
        supabase.from('rooms').update({ status: RoomStatus.OCCUPIED }).eq('id', booking.roomId)
      ]);
    }
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'CheckedIn' } : b));
    setRooms(prev => prev.map(r => r.id === booking.roomId ? { ...r, status: RoomStatus.OCCUPIED } : r));
  };

  const checkOut = async (id: string) => {
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    if (isSupabaseConfigured()) {
      await Promise.all([
        supabase.from('bookings').update({ status: 'CheckedOut' }).eq('id', id),
        supabase.from('rooms').update({ status: RoomStatus.DIRTY }).eq('id', booking.roomId)
      ]);
    }
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'CheckedOut' } : b));
    setRooms(prev => prev.map(r => r.id === booking.roomId ? { ...r, status: RoomStatus.DIRTY } : r));
  };

  const toggleRoomStatus = async (roomId: string, nextStatus: RoomStatus) => {
    if (isSupabaseConfigured()) {
      await supabase.from('rooms').update({ status: nextStatus }).eq('id', roomId);
    }
    setRooms(rooms.map(r => r.id === roomId ? { ...r, status: nextStatus } : r));
  };

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    if (role === UserRole.ACCOUNTANT) setActiveTab('Financial Hub');
    else if (role === UserRole.RECEPTIONIST) setActiveTab('Operations');
    else setActiveTab('Dashboard');
  };

  if (!userRole) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="bg-slate-900 p-10 text-center relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent" />
             <h1 className="brand-font text-4xl text-white mb-2 relative">De Gracemanuel</h1>
             <p className="text-yellow-500 text-[10px] uppercase tracking-[0.4em] font-black opacity-80 relative">Terrace Management System</p>
          </div>
          <div className="p-10 space-y-4">
            <h2 className="text-sm font-black text-center text-slate-400 uppercase tracking-widest mb-6">Select Access Portal</h2>
            {[UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ACCOUNTANT].map(role => (
              <button key={role} onClick={() => handleLogin(role)}
                className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-slate-100 rounded-[1.5rem] transition-all group border border-transparent hover:border-slate-200">
                <div className="flex items-center space-x-4">
                   <div className="p-3 bg-slate-900 text-white rounded-2xl group-hover:scale-110 transition-transform"><Activity size={20}/></div>
                   <span className="font-black text-slate-900 text-sm">{role}</span>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#fbfcfd]">
      <aside className="hidden lg:flex w-72 flex-col bg-slate-900 h-screen sticky top-0 overflow-hidden">
        <div className="p-8">
          <h1 className="brand-font text-2xl text-white">De Gracemanuel</h1>
          <p className="text-yellow-500 text-[9px] uppercase font-black tracking-[0.3em] mt-1 opacity-80">Terrace Ops</p>
        </div>
        <nav className="flex-1 px-6 py-4 space-y-2">
          {userRole === UserRole.ADMIN && (
            <>
              <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
              <SidebarItem icon={Wallet} label="Financial Hub" active={activeTab === 'Financial Hub'} onClick={() => setActiveTab('Financial Hub')} />
              <SidebarItem icon={Activity} label="Operations" active={activeTab === 'Operations'} onClick={() => setActiveTab('Operations')} />
              <SidebarItem icon={CalendarDays} label="Tape Chart" active={activeTab === 'TapeChart'} onClick={() => setActiveTab('TapeChart')} />
              <SidebarItem icon={Users} label="Guests" active={activeTab === 'Guests'} onClick={() => setActiveTab('Guests')} />
              <SidebarItem icon={BedDouble} label="Units" active={activeTab === 'Rooms'} onClick={() => setActiveTab('Rooms')} />
            </>
          )}
          {(userRole === UserRole.RECEPTIONIST || userRole === UserRole.ACCOUNTANT) && (
            <>
              {userRole === UserRole.RECEPTIONIST && (
                <>
                  <SidebarItem icon={Activity} label="Operations" active={activeTab === 'Operations'} onClick={() => setActiveTab('Operations')} />
                  <SidebarItem icon={WashingMachine} label="Services" active={activeTab === 'Services'} onClick={() => setActiveTab('Services')} />
                  <SidebarItem icon={SprayCan} label="Housekeeping" active={activeTab === 'Housekeeping'} onClick={() => setActiveTab('Housekeeping')} />
                </>
              )}
              {userRole === UserRole.ACCOUNTANT && (
                <SidebarItem icon={Wallet} label="Financial Hub" active={activeTab === 'Financial Hub'} onClick={() => setActiveTab('Financial Hub')} />
              )}
              <SidebarItem icon={BedDouble} label="Units" active={activeTab === 'Rooms'} onClick={() => setActiveTab('Rooms')} />
              <SidebarItem icon={Users} label="Guests" active={activeTab === 'Guests'} onClick={() => setActiveTab('Guests')} />
              <div className="pt-4 mt-4 border-t border-slate-800/50">
                <button 
                  onClick={() => setModalType('dailyReport')}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300"
                >
                  <ClipboardList size={18} />
                  <span className="text-sm font-bold">End-of-Day Report</span>
                </button>
              </div>
            </>
          )}
        </nav>
        <div className="p-6 border-t border-slate-800/50">
          <button onClick={() => setUserRole(null)} className="w-full flex items-center justify-center space-x-2 p-4 text-red-400 hover:bg-red-500/10 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest">
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="flex-shrink-0 bg-white border-b border-slate-100 px-10 py-5 flex justify-between items-center z-10">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">{activeTab}</h2>
            {showReportSuccess && (
              <div className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border border-emerald-100 animate-in fade-in slide-in-from-top-4">
                Daily Report Sent to Admin Successfully
              </div>
            )}
          </div>
          <div className="flex items-center space-x-6">
             {!isSupabaseConfigured() && (
               <div className="flex items-center space-x-2 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                 <AlertCircle size={14} className="text-amber-600" />
                 <span className="text-[9px] font-black text-amber-600 uppercase">Local Mode</span>
               </div>
             )}
             <div className="text-right">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Role</p>
                <p className="text-xs font-black text-indigo-600 tracking-tighter uppercase">{userRole}</p>
             </div>
             <div className="h-10 w-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400"><Bell size={18}/></div>
          </div>
        </header>

        <div className="p-10 flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center h-full text-slate-400 space-x-3">
              <Loader2 className="animate-spin" size={24} />
              <span className="font-black text-xs uppercase tracking-widest">Processing Data...</span>
            </div>
          )}

          {!isLoading && activeTab === 'Dashboard' && (
            <div className="space-y-10 animate-in fade-in duration-700">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatsCard title="Gross Earnings" value={`GHS ${financialMetrics.income.toLocaleString()}`} icon={Wallet} color="bg-indigo-600" trend={12} />
                <StatsCard title="Capacity Util" value={`${occupancyRate}%`} icon={BedDouble} color="bg-amber-500" trend={-4} />
                <StatsCard title="Pending Services" value={serviceRequests.filter(s => s.status === 'Pending').length} icon={WashingMachine} color="bg-rose-500" />
                <StatsCard title="Patron Registry" value={guests.length} icon={Users} color="bg-emerald-600" />
              </div>
              <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none transform translate-x-1/4 -translate-y-1/4"><Sparkles size={300} /></div>
                <h4 className="text-2xl font-black mb-6 flex items-center">Hospitality AI Insights {isLoadingInsights && <Loader2 className="ml-4 w-5 h-5 animate-spin text-indigo-400" />}</h4>
                <div className="text-slate-400 leading-relaxed text-sm whitespace-pre-line bg-white/5 p-8 rounded-[2rem] border border-white/5 backdrop-blur-sm min-h-[150px]">
                  {aiInsights || "Consultant is reviewing property metrics..."}
                </div>
              </div>
            </div>
          )}

          {!isLoading && activeTab === 'Financial Hub' && (
            <div className="space-y-10 animate-in fade-in duration-700">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <StatsCard title="Cash on Hand" value={`GHS ${financialMetrics.profit.toLocaleString()}`} icon={Wallet} color="bg-indigo-600" />
                  <StatsCard title="Receivables" value={`GHS ${financialMetrics.receivables.toLocaleString()}`} icon={Clock} color="bg-amber-600" />
                  <StatsCard title="Op-Burn (Expenses)" value={`GHS ${financialMetrics.expenses.toLocaleString()}`} icon={ArrowDownRight} color="bg-rose-600" />
                  <div className="flex items-center space-x-3">
                    <button onClick={() => setModalType('expense')} className="w-full h-full p-6 bg-slate-900 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2">
                      <Plus size={16} /> <span>Add Expense</span>
                    </button>
                  </div>
               </div>
               <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest mb-10">Cashflow Velocity (Last 7 Entries)</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{fill: '#94a3b8', fontSize: 10}} />
                        <YAxis tick={{fill: '#94a3b8', fontSize: 10}} />
                        <Tooltip />
                        <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
               </div>
            </div>
          )}

          {!isLoading && activeTab === 'Operations' && (
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center">
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Resident Lifecycle</h3>
                <button onClick={() => setModalType('booking')} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Manual Reservation</button>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[9px] font-black uppercase text-slate-400">
                  <tr><th className="px-10 py-5">Patron / Unit</th><th className="px-10 py-5">Stay Window</th><th className="px-10 py-5 text-right">Command</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {bookings.filter(b => b.status !== 'CheckedOut' && b.status !== 'Cancelled').map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-10 py-6">
                        <div className="font-bold text-slate-900">{guests.find(g => g.id === b.guestId)?.name}</div>
                        <div className="text-[9px] text-slate-400 font-black uppercase">Unit {rooms.find(r => r.id === b.roomId)?.number}</div>
                      </td>
                      <td className="px-10 py-6 text-[10px] font-black text-slate-500">{b.checkIn} — {b.checkOut}</td>
                      <td className="px-10 py-6 text-right">
                        {b.status === 'Confirmed' ? (
                          <button onClick={() => checkIn(b.id)} className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase">Check-In</button>
                        ) : (
                          <button onClick={() => checkOut(b.id)} className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase">Check-Out</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && activeTab === 'Services' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {serviceRequests.filter(sr => sr.status === 'Pending').map(sr => (
                <div key={sr.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="flex justify-between mb-4">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase">{sr.type}</span>
                    <span className="font-black text-rose-600">GHS {sr.amount}</span>
                  </div>
                  <p className="text-slate-900 font-bold mb-6 text-sm">"{sr.description}"</p>
                  <button onClick={() => completeService(sr.id)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[9px] uppercase tracking-widest">Mark as Completed</button>
                </div>
              ))}
            </div>
          )}

          {!isLoading && activeTab === 'Guests' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Patron Registry</h3>
                <button onClick={() => setModalType('guest')} className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center space-x-2">
                  <UserPlus size={16} /> <span>New Guest</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {guests.map(g => (
                  <div key={g.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-xl group-hover:scale-110 transition-transform">{g.name.charAt(0)}</div>
                      <div>
                        <h4 className="font-black text-slate-900 text-lg leading-tight">{g.name}</h4>
                        <div className="flex items-center text-[9px] text-slate-400 font-black uppercase mt-1">
                          <MapPin size={10} className="mr-1" /> {g.country}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 pt-4 border-t border-slate-50">
                      <div className="flex items-center text-xs text-slate-500"><Mail size={12} className="mr-2" /> {g.email}</div>
                      <div className="flex items-center text-xs text-slate-500"><Phone size={12} className="mr-2" /> {g.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isLoading && activeTab === 'Rooms' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {rooms.map(room => (
                <div key={room.id} className="bg-white rounded-[3rem] overflow-hidden shadow-sm border border-slate-100">
                  <div className="p-10">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Unit {room.number}</h4>
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        room.status === RoomStatus.AVAILABLE ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                      }`}>{room.status}</span>
                    </div>
                    <p className="text-indigo-600 text-[10px] font-black uppercase tracking-widest mb-6">{room.type}</p>
                    <div className="flex flex-wrap gap-2 mb-8">
                      {room.amenities.map((a, i) => <span key={i} className="bg-slate-50 text-slate-500 px-3.5 py-1.5 rounded-xl text-[9px] font-black border border-slate-100">{a}</span>)}
                    </div>
                    <div className="pt-6 border-t border-slate-50">
                      <span className="font-black text-lg text-slate-900">GHS {room.price.toLocaleString()} <span className="text-[10px] text-slate-400 uppercase font-black">/ Night</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && activeTab === 'Housekeeping' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {rooms.filter(r => [RoomStatus.DIRTY, RoomStatus.CLEANING, RoomStatus.AVAILABLE].includes(r.status)).map(room => (
                <div key={room.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                    <h4 className="text-xl font-black text-slate-900 uppercase">Unit {room.number}</h4>
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase ${
                      room.status === RoomStatus.AVAILABLE ? 'bg-emerald-50 text-emerald-600' : 
                      room.status === RoomStatus.CLEANING ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'
                    }`}>{room.status}</span>
                  </div>
                  {room.status === RoomStatus.DIRTY && (
                    <button onClick={() => toggleRoomStatus(room.id, RoomStatus.CLEANING)} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black text-[9px] uppercase">Start Cleaning</button>
                  )}
                  {room.status === RoomStatus.CLEANING && (
                    <button onClick={() => toggleRoomStatus(room.id, RoomStatus.AVAILABLE)} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-black text-[9px] uppercase">Mark Ready</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {!isLoading && activeTab === 'TapeChart' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden h-[600px] flex flex-col">
              <div className="p-10 border-b border-slate-50"><h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Occupancy Matrix</h3></div>
              <div className="flex-1 overflow-auto p-10">
                <div className="min-w-[1000px]">
                  <div className="grid grid-cols-8 gap-1 mb-4">
                    <div className="p-4 font-black text-[10px] uppercase text-slate-400">Unit ID</div>
                    {Array.from({length: 7}).map((_, i) => {
                      const d = new Date(); d.setDate(d.getDate() + i);
                      return <div key={i} className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 font-black text-slate-900">{d.getDate()}</div>
                    })}
                  </div>
                  {rooms.map(room => (
                    <div key={room.id} className="grid grid-cols-8 gap-1 mb-1">
                      <div className="p-4 font-black text-sm text-indigo-600 bg-slate-50/50 rounded-l-2xl">Unit {room.number}</div>
                      {Array.from({length: 7}).map((_, i) => {
                        const d = new Date(); d.setDate(d.getDate() + i);
                        const dateStr = d.toISOString().split('T')[0];
                        const isBooked = bookings.some(b => b.roomId === room.id && dateStr >= b.checkIn && dateStr < b.checkOut && b.status !== 'Cancelled' && b.status !== 'CheckedOut');
                        return <div key={i} className={`h-16 rounded-lg ${isBooked ? 'bg-indigo-600' : 'bg-slate-50'}`} />
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={!!modalType} onClose={() => {setModalType(null); setPendingBooking(null);}} title={
        modalType === 'expense' ? 'Record Expenditure' : 
        modalType === 'booking' ? 'Manual Reservation' : 
        modalType === 'confirmBooking' ? 'Review & Confirm Booking' : 
        modalType === 'dailyReport' ? 'End-of-Day Operations Summary' : 'Register New Patron'
      }>
        {modalType === 'expense' && (
          <form onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newTx: Transaction = {
              id: 'T' + Math.random().toString(36).substr(2, 5).toUpperCase(),
              amount: Number(formData.get('amount')),
              type: 'Expense',
              method: formData.get('method') as any,
              date: new Date().toISOString().split('T')[0],
              description: formData.get('description') as string,
            };
            if (isSupabaseConfigured()) await supabase.from('transactions').insert([newTx]);
            setTransactions([newTx, ...transactions]);
            setModalType(null);
          }} className="space-y-6">
            <input required name="description" placeholder="Narration (e.g., Laundry Detergent)" className="w-full p-4 bg-slate-50 border rounded-2xl font-black text-sm" />
            <input required name="amount" type="number" placeholder="Amount (GHS)" className="w-full p-4 bg-slate-50 border rounded-2xl font-black text-sm" />
            <select name="method" className="w-full p-4 bg-slate-50 border rounded-2xl font-black text-sm">
              <option value="Cash">Cash</option><option value="Mobile Money">Mobile Money</option>
            </select>
            <button type="submit" className="w-full py-5 bg-rose-600 text-white font-black text-[10px] uppercase rounded-2xl">Log Expense</button>
          </form>
        )}
        {modalType === 'guest' && (
          <form onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const newGuest: Guest = {
              id: 'G' + Math.random().toString(36).substr(2, 5).toUpperCase(),
              name: formData.get('name') as string,
              email: formData.get('email') as string,
              phone: formData.get('phone') as string,
              country: formData.get('country') as string,
            };
            if (isSupabaseConfigured()) await supabase.from('guests').insert([newGuest]);
            setGuests([newGuest, ...guests]);
            setModalType(null);
          }} className="space-y-6">
            <input required name="name" placeholder="Full Name" className="w-full p-4 bg-slate-50 border rounded-2xl" />
            <input required name="email" type="email" placeholder="Email Address" className="w-full p-4 bg-slate-50 border rounded-2xl" />
            <input required name="phone" placeholder="Phone Number" className="w-full p-4 bg-slate-50 border rounded-2xl" />
            <input required name="country" placeholder="Country" className="w-full p-4 bg-slate-50 border rounded-2xl" />
            <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black text-[10px] uppercase rounded-2xl">Create Patron Profile</button>
          </form>
        )}
        {modalType === 'booking' && (
          <form onSubmit={handleReviewBooking} className="space-y-6">
             <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Select Registered Guest</label>
              <select required name="guestId" className="w-full p-4 bg-slate-50 border rounded-2xl font-black text-xs outline-none focus:ring-2 ring-indigo-500">
                <option value="">Choose a guest...</option>
                {guests.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Select Living Unit</label>
              <select required name="roomId" className="w-full p-4 bg-slate-50 border rounded-2xl font-black text-xs outline-none focus:ring-2 ring-indigo-500">
                <option value="">Choose a unit...</option>
                {rooms.map(r => <option key={r.id} value={r.id}>Unit {r.number} ({r.type})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Arrival Date</label>
                <input required name="checkIn" type="date" className="w-full p-4 bg-slate-50 border rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-500" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Departure Date</label>
                <input required name="checkOut" type="date" className="w-full p-4 bg-slate-50 border rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-500" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Total Stay Value (GHS)</label>
              <input required name="totalPrice" type="number" placeholder="Enter quote..." className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:ring-2 ring-indigo-500" />
            </div>
            <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black text-[10px] uppercase rounded-2xl shadow-xl hover:bg-indigo-700 transition-all">Review Summary</button>
          </form>
        )}
        {modalType === 'confirmBooking' && pendingBooking && (
          <div className="space-y-8">
            <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
              <div className="flex items-center space-x-4">
                <div className="p-4 bg-indigo-600 text-white rounded-2xl"><Users size={24} /></div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Patron Name</p>
                  <p className="font-black text-slate-900 text-lg">{guests.find(g => g.id === pendingBooking.guestId)?.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                   <BedDouble size={18} className="text-slate-400" />
                   <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase">Unit</p>
                     <p className="font-bold text-sm text-slate-900">Unit {rooms.find(r => r.id === pendingBooking.roomId)?.number}</p>
                   </div>
                </div>
                <div className="flex items-center space-x-3">
                   <Wallet size={18} className="text-slate-400" />
                   <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase">Total Value</p>
                     <p className="font-bold text-sm text-indigo-600">GHS {pendingBooking.totalPrice.toLocaleString()}</p>
                   </div>
                </div>
              </div>
            </div>
            <div className="flex space-x-4">
              <button onClick={() => {setModalType('booking'); setPendingBooking(null);}} className="flex-1 py-5 bg-slate-100 text-slate-500 font-black text-[10px] uppercase rounded-2xl hover:bg-slate-200 transition-all">Go Back</button>
              <button onClick={finalizeBooking} className="flex-[2] py-5 bg-slate-900 text-white font-black text-[10px] uppercase rounded-2xl shadow-2xl hover:bg-slate-800 transition-all">Confirm & Save Reservation</button>
            </div>
          </div>
        )}
        {modalType === 'dailyReport' && (
          <div className="space-y-8">
            <div className="text-center mb-6">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Review for</p>
               <h4 className="text-xl font-black text-slate-900">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase">Units Booked</p>
                <p className="text-xl font-black text-indigo-600">{dailyReportData.roomsBooked}</p>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase">Settlements Recv.</p>
                <p className="text-xl font-black text-emerald-600">GHS {dailyReportData.amountPaid.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase">Units Available</p>
                <p className="text-xl font-black text-amber-600">{dailyReportData.roomsAvailable}</p>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase">Total Capacity</p>
                <p className="text-xl font-black text-slate-900">{rooms.length}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex items-center space-x-4">
                 <ArrowUpRight className="text-indigo-600" size={24} />
                 <div>
                    <p className="text-[9px] font-black text-indigo-400 uppercase">Check-Ins</p>
                    <p className="text-xl font-black text-indigo-700">{dailyReportData.checkIns}</p>
                 </div>
              </div>
              <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100 flex items-center space-x-4">
                 <ArrowDownRight className="text-rose-600" size={24} />
                 <div>
                    <p className="text-[9px] font-black text-rose-400 uppercase">Check-Outs</p>
                    <p className="text-xl font-black text-rose-700">{dailyReportData.checkOuts}</p>
                 </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100">
               <button 
                 onClick={handleSendReport}
                 className="w-full py-5 bg-indigo-600 text-white font-black text-[11px] uppercase rounded-2xl shadow-xl flex items-center justify-center space-x-3 hover:bg-indigo-700 transition-all"
               >
                 <Send size={18} />
                 <span>Transmit Daily Report to Admin</span>
               </button>
               <p className="text-center text-[8px] text-slate-400 font-medium mt-4 uppercase tracking-widest">A copy of this report will be archived in the system ledger.</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
