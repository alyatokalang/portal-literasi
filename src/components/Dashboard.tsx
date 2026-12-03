import React, { useState, useEffect } from 'react';
import { 
  UserCheck, Users, Newspaper, Settings, LayoutDashboard, 
  BookOpen, CheckCircle, Upload, FileText, LogOut, Menu, 
  ArrowRightLeft, User
} from 'lucide-react';
import PanelAdmin from './PanelAdmin';
import PanelPetugas from './PanelPetugas';
import PanelKontributor from './PanelKontributor';

interface DashboardProps {
  user: { name: string; role: 'admin' | 'petugas' | 'kontributor' };
  onLogout: () => void;
  onNavigateHome: () => void;
}

export default function Dashboard({ user, onLogout, onNavigateHome }: DashboardProps) {
  const defaultMenu = user.role === 'admin' 
    ? 'persetujuan' 
    : user.role === 'petugas' 
    ? 'overview' 
    : 'overview-kontributor';
    
  const [activeMenu, setActiveMenu] = useState(defaultMenu);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Otomatis reset menu saat berganti role login
  useEffect(() => {
    const newDefaultMenu = user.role === 'admin' 
      ? 'persetujuan' 
      : user.role === 'petugas' 
      ? 'overview' 
      : 'overview-kontributor';
    setActiveMenu(newDefaultMenu);
  }, [user.role]);

  const renderSidebarMenu = () => {
    if (user.role === 'admin') {
      return (
        <>
          <button onClick={() => { setActiveMenu('persetujuan'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'persetujuan' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <UserCheck className="w-5 h-5" /> Persetujuan Pendaftar
          </button>
          <button onClick={() => { setActiveMenu('akun'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'akun' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Users className="w-5 h-5" /> Manajemen Akun
          </button>
          <button onClick={() => { setActiveMenu('berita'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'berita' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Newspaper className="w-5 h-5" /> Kelola Berita & Artikel
          </button>
          <button onClick={() => { setActiveMenu('pengaturan'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'pengaturan' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Settings className="w-5 h-5" /> Pengaturan Web
          </button>
        </>
      );
    }

    if (user.role === 'petugas') {
      return (
        <>
          <button onClick={() => { setActiveMenu('overview'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'overview' ? 'bg-amber-500 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}>
            <LayoutDashboard className="w-5 h-5" /> Ringkasan
          </button>
          <button onClick={() => { setActiveMenu('sirkulasi'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'sirkulasi' ? 'bg-amber-500 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}>
            <ArrowRightLeft className="w-5 h-5" /> Sirkulasi & Buku Tamu
          </button>
          <button onClick={() => { setActiveMenu('moderasi'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'moderasi' ? 'bg-amber-500 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}>
            <CheckCircle className="w-5 h-5" /> Moderasi E-Book
          </button>
          <button onClick={() => { setActiveMenu('katalog'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'katalog' ? 'bg-amber-500 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}>
            <BookOpen className="w-5 h-5" /> Katalog & Laporan
          </button>
          <button onClick={() => { setActiveMenu('pengaturan-akun'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'pengaturan-akun' ? 'bg-amber-500 text-slate-900' : 'text-slate-300 hover:bg-slate-800'}`}>
            <User className="w-5 h-5" /> Pengaturan Akun
          </button>
        </>
      );
    }

    if (user.role === 'kontributor') {
      return (
        <>
          <button onClick={() => { setActiveMenu('overview-kontributor'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'overview-kontributor' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <LayoutDashboard className="w-5 h-5" /> Ringkasan
          </button>
          <button onClick={() => { setActiveMenu('ajukan'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'ajukan' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Upload className="w-5 h-5" /> Ajukan E-Book Baru
          </button>
          <button onClick={() => { setActiveMenu('karya'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'karya' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <FileText className="w-5 h-5" /> Daftar Karya Saya
          </button>
          <button onClick={() => { setActiveMenu('profil'); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeMenu === 'profil' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Settings className="w-5 h-5" /> Profil & Pengaturan
          </button>
        </>
      );
    }
  };

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-xl font-extrabold text-white">Portal CMS</h2>
        <p className="text-xs text-slate-400 mt-1 capitalize">{user.role} Panel</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {renderSidebarMenu()}
      </div>
      <div className="p-4 border-t border-slate-800 space-y-2">
        <button onClick={onNavigateHome} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700">
          Lihat Publik
        </button>
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-lg text-xs font-bold hover:bg-red-500/20">
          <LogOut className="w-4 h-4" /> Keluar Akun
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 z-20 shrink-0">
        <SidebarContent />
      </aside>

      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setIsMobileSidebarOpen(false)}></div>
          <aside className="relative flex flex-col w-64 h-full bg-slate-900 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-600" onClick={() => setIsMobileSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 capitalize">{activeMenu.replace('-', ' ')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">{user.name}</p>
              <p className="text-[10px] text-slate-500 uppercase">{user.role}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 shadow-sm flex items-center justify-center text-slate-600 font-bold">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 relative">
          {user.role === 'admin' && <PanelAdmin activeMenu={activeMenu} />}
          {user.role === 'petugas' && <PanelPetugas activeMenu={activeMenu} user={user} />}
          {user.role === 'kontributor' && <PanelKontributor activeMenu={activeMenu} user={user} />}
        </div>
      </main>
    </div>
  );
}