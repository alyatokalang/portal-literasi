import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, Newspaper, Settings, LayoutDashboard,
  BookOpen, CheckCircle, Upload, FileText, LogOut, Menu,
  ArrowRightLeft, User, ShieldCheck, Building2, MapPin, BarChart3,
  Bell, Layers, MessageSquarePlus, UserCheck
} from 'lucide-react';
import { supabase } from '../supabase';
import PanelAdmin from './PanelAdmin';
import PanelPetugas from './PanelPetugas';
import PanelKontributor from './PanelKontributor';
import PanelPengelolaPerpus from './PanelPengelolaPerpus';
import NotificationCenter from './NotificationCenter';

interface DashboardProps {
  user: { name: string; role: 'admin' | 'petugas' | 'kontributor' | 'pengelola_perpus'; username?: string };
  onLogout: () => void;
  onNavigateHome: () => void;
  onUpdateUser?: (patch: Partial<{ name: string; username?: string }>) => void;
}

export default function Dashboard({ user, onLogout, onNavigateHome, onUpdateUser }: DashboardProps) {
  const getDefaultMenu = (role: DashboardProps['user']['role']) => {
    if (role === 'admin') return 'ringkasan-admin';
    if (role === 'petugas') return 'overview';
    if (role === 'pengelola_perpus') return 'overview-pengelola';
    return 'overview-kontributor';
  };

  const [activeMenu, setActiveMenu] = useState(getDefaultMenu(user.role));
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setActiveMenu(getDefaultMenu(user.role));
  }, [user.role]);

  const fetchUnreadCount = useCallback(async () => {
    try {
      let query = supabase
        .from('notifikasi')
        .select('id', { count: 'exact', head: true })
        .eq('target_role', user.role)
        .eq('is_read', false);

      if (user.username) {
        query = query.or(`target_username.is.null,target_username.eq.${user.username}`);
      }

      const { count } = await query;
      setUnreadCount(count || 0);
    } catch {
      setUnreadCount(0);
    }
  }, [user.role, user.username]);

  useEffect(() => {
    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 20000);
    return () => clearInterval(timer);
  }, [fetchUnreadCount, activeMenu]);

  const getHeaderTitle = () => {
    const titles: Record<string, string> = {
      'ringkasan-admin': 'Dashboard Operator Web (Master Admin)',
      'akun': 'Manajemen Akun Petugas & Pengelola',
      'berita': 'Kelola Berita & Artikel (CMS Supabase)',
      'pengaturan': 'Pengaturan Identitas & Pop-up Website',
      'overview': 'Ringkasan Operasional Perpustakaan',
      'katalog': 'Katalog Buku Fisik & Ekspor Laporan',
      'sirkulasi': 'Sirkulasi Peminjaman & Buku Tamu',
      'ebook': 'Manajemen & Moderasi E-Book',
      'kontributor': 'Manajemen Kontributor Karya Digital',
      'pengelola': 'Pengelola Perpustakaan & Log Aktivitas',
      'pengaturan-akun': 'Pengaturan Akun Petugas',
      'overview-kontributor': 'Ringkasan Kontributor',
      'ajukan': 'Ajukan E-Book Baru',
      'karya': 'Daftar Karya Saya',
      'profil': 'Profil & Pengaturan',
      'overview-pengelola': 'Ringkasan Unit Perpustakaan',
      'profil-unit': 'Profil Unit & Status NPP',
      'koleksi-unit': 'Data Koleksi Unit (Kelas DDC)',
      'laporan-pemustaka': 'Laporan Pemustaka Bulanan',
      'usulan-dinas': 'Usulan Bantuan & Jadwal Pusling',
      'pengaturan-pengelola': 'Pengaturan Akun Pengelola',
      'notifikasi': 'Pusat Notifikasi',
    };
    return titles[activeMenu] || activeMenu.replace('-', ' ');
  };

  const handleSelectMenu = (menu: string) => {
    setActiveMenu(menu);
    setIsMobileSidebarOpen(false);
    if (menu === 'notifikasi') {
      setTimeout(fetchUnreadCount, 800);
    }
  };

  const renderNotifButton = (activeColorClass: string) => (
    <button
      onClick={() => handleSelectMenu('notifikasi')}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
        activeMenu === 'notifikasi' ? activeColorClass : 'text-slate-300 hover:bg-slate-800'
      }`}
    >
      <span className="flex items-center gap-3">
        <Bell className="w-5 h-5" /> Notifikasi
      </span>
      {unreadCount > 0 && (
        <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
          {unreadCount}
        </span>
      )}
    </button>
  );

  const renderSidebarMenu = () => {
    if (user.role === 'admin') {
      return (
        <>
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-purple-400">
            Admin Portal & Umum
          </div>
          <button onClick={() => handleSelectMenu('ringkasan-admin')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'ringkasan-admin' ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40' : 'text-slate-300 hover:bg-slate-800'}`}>
            <ShieldCheck className="w-5 h-5" /> Ringkasan Portal
          </button>
          <button onClick={() => handleSelectMenu('berita')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'berita' ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Newspaper className="w-5 h-5" /> Kelola Berita & Artikel
          </button>
          <button onClick={() => handleSelectMenu('akun')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'akun' ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Users className="w-5 h-5" /> Manajemen Akun
          </button>
          <button onClick={() => handleSelectMenu('pengaturan')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'pengaturan' ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Settings className="w-5 h-5" /> Pengaturan Web
          </button>
          {renderNotifButton('bg-purple-600 text-white shadow-md shadow-purple-950/40')}
        </>
      );
    }

    if (user.role === 'petugas') {
      return (
        <>
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
            Bidang Perpustakaan
          </div>
          <button onClick={() => handleSelectMenu('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'overview' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <LayoutDashboard className="w-5 h-5" /> Ringkasan
          </button>
          <button onClick={() => handleSelectMenu('katalog')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'katalog' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <BookOpen className="w-5 h-5" /> Katalog & Laporan
          </button>
          <button onClick={() => handleSelectMenu('sirkulasi')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'sirkulasi' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <ArrowRightLeft className="w-5 h-5" /> Sirkulasi & Buku Tamu
          </button>

          <div className="px-3 pt-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Moderasi & Binaan
          </div>
          <button onClick={() => handleSelectMenu('ebook')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'ebook' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <CheckCircle className="w-5 h-5" /> Manajemen E-Book
          </button>
          <button onClick={() => handleSelectMenu('kontributor')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'kontributor' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <UserCheck className="w-5 h-5" /> Kontributor
          </button>
          <button onClick={() => handleSelectMenu('pengelola')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'pengelola' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Building2 className="w-5 h-5" /> Pengelola Perpus
          </button>
          {renderNotifButton('bg-amber-500 text-slate-900 shadow-md')}
          <button onClick={() => handleSelectMenu('pengaturan-akun')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'pengaturan-akun' ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <User className="w-5 h-5" /> Pengaturan Akun
          </button>
        </>
      );
    }

    if (user.role === 'pengelola_perpus') {
      return (
        <>
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-400">
            Pengelola Perpustakaan
          </div>
          <button onClick={() => handleSelectMenu('overview-pengelola')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'overview-pengelola' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Building2 className="w-5 h-5" /> Ringkasan Unit
          </button>
          <button onClick={() => handleSelectMenu('profil-unit')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'profil-unit' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <MapPin className="w-5 h-5" /> Profil & Status NPP
          </button>
          <button onClick={() => handleSelectMenu('koleksi-unit')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'koleksi-unit' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Layers className="w-5 h-5" /> Data Koleksi (DDC)
          </button>
          <button onClick={() => handleSelectMenu('laporan-pemustaka')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'laporan-pemustaka' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <BarChart3 className="w-5 h-5" /> Laporan Pemustaka
          </button>
          <button onClick={() => handleSelectMenu('usulan-dinas')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'usulan-dinas' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <MessageSquarePlus className="w-5 h-5" /> Usulan & Pusling
          </button>
          {renderNotifButton('bg-teal-600 text-white shadow-md')}
          <button onClick={() => handleSelectMenu('pengaturan-pengelola')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'pengaturan-pengelola' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Settings className="w-5 h-5" /> Pengaturan Akun
          </button>
        </>
      );
    }

    return (
      <>
        <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-400">
          Area Kontributor
        </div>
        <button onClick={() => handleSelectMenu('overview-kontributor')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'overview-kontributor' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
          <LayoutDashboard className="w-5 h-5" /> Ringkasan
        </button>
        <button onClick={() => handleSelectMenu('ajukan')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'ajukan' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
          <Upload className="w-5 h-5" /> Ajukan E-Book Baru
        </button>
        <button onClick={() => handleSelectMenu('karya')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'karya' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
          <FileText className="w-5 h-5" /> Daftar Karya Saya
        </button>
        {renderNotifButton('bg-blue-600 text-white')}
        <button onClick={() => handleSelectMenu('profil')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${activeMenu === 'profil' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
          <Settings className="w-5 h-5" /> Profil & Pengaturan
        </button>
      </>
    );
  };

  const roleBadgeClass =
    user.role === 'admin'
      ? 'bg-purple-100 text-purple-800'
      : user.role === 'petugas'
      ? 'bg-amber-100 text-amber-800'
      : user.role === 'pengelola_perpus'
      ? 'bg-teal-100 text-teal-800'
      : 'bg-blue-100 text-blue-800';

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-xl font-extrabold text-white">Portal CMS</h2>
        <p className="text-xs text-slate-400 mt-1 capitalize">
          {user.role === 'admin'
            ? 'Master Admin Panel'
            : user.role === 'pengelola_perpus'
            ? 'Pengelola Perpus Panel'
            : `${user.role} Panel`}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {renderSidebarMenu()}
      </div>
      <div className="p-4 border-t border-slate-800 space-y-2">
        <button onClick={onNavigateHome} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 cursor-pointer">
          Lihat Publik
        </button>
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-lg text-xs font-bold hover:bg-red-500/20 cursor-pointer">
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
            <h1 className="text-lg font-bold text-slate-900">{getHeaderTitle()}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSelectMenu('notifikasi')}
              className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              aria-label="Buka notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">{user.name}</p>
              <span className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${roleBadgeClass}`}>
                {user.role === 'admin'
                  ? 'Master Admin'
                  : user.role === 'pengelola_perpus'
                  ? 'Pengelola Perpus'
                  : user.role}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center font-bold ${roleBadgeClass}`}>
              {(user.name || 'U').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 relative">
          {activeMenu === 'notifikasi' ? (
            <div className="max-w-4xl mx-auto">
              <NotificationCenter role={user.role} username={user.username} />
            </div>
          ) : (
            <>
              {user.role === 'admin' && <PanelAdmin activeMenu={activeMenu} onNavigateMenu={setActiveMenu} />}
              {user.role === 'petugas' && (
                <PanelPetugas activeMenu={activeMenu} user={user} onNavigateMenu={setActiveMenu} />
              )}
              {user.role === 'pengelola_perpus' && (
                <PanelPengelolaPerpus activeMenu={activeMenu} user={user} />
              )}
              {user.role === 'kontributor' && (
                <PanelKontributor activeMenu={activeMenu} user={user} onUpdateUser={onUpdateUser} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}