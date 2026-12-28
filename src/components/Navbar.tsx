import React, { useState } from 'react';
import { Menu, X, BookOpen, LayoutDashboard, User } from 'lucide-react';
import { useWebSettings } from '../context/WebSettingsContext';

interface UserData {
  name: string;
  role: 'admin' | 'petugas' | 'kontributor' | 'pengelola_perpus';
  username?: string;
}

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: () => void;
  currentUser: UserData | null;
  onGoToDashboard?: () => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenAuth,
  currentUser,
  onGoToDashboard
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { settings } = useWebSettings();

  const navItems = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'katalog', label: 'Katalog Koleksi' },
    { id: 'berita', label: 'Berita' },
    { id: 'profil', label: 'Profil' },
    { id: 'tentang', label: 'Infografis' },
  ];

  const getRoleLabel = (role: UserData['role']) => {
    if (role === 'pengelola_perpus') return 'Pengelola Perpus';
    return role;
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('beranda')}>
            <div className="p-2 rounded-xl" style={{ backgroundColor: settings.themeColor }}>
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-900 text-sm tracking-tight leading-tight">
                {settings.siteName}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {settings.districtName}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-7">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? ''
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                style={activeTab === item.id ? { color: settings.themeColor } : undefined}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Desktop Right Side (Auth / Profile Action) */}
          <div className="hidden md:flex items-center">
            {currentUser && onGoToDashboard ? (
              <button
                onClick={onGoToDashboard}
                className="flex items-center gap-2 pl-3 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
              >
                <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left flex flex-col">
                  <span className="text-[11px] font-extrabold text-slate-800 leading-none">{currentUser.name}</span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase mt-0.5 leading-none">
                    {getRoleLabel(currentUser.role)}
                  </span>
                </div>
                <LayoutDashboard className="w-4 h-4 text-slate-400 ml-2" />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: settings.themeColor }}
              >
                Sign In / Sign Up
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-slate-600 hover:text-slate-900 p-2"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-2 pb-4 space-y-1 shadow-lg absolute w-full">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-3 rounded-xl text-sm font-bold ${
                activeTab === item.id
                  ? 'bg-slate-100'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={activeTab === item.id ? { color: settings.themeColor } : undefined}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-4 mt-2 border-t border-slate-100">
            {currentUser && onGoToDashboard ? (
              <button
                onClick={() => {
                  onGoToDashboard();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left flex flex-col">
                    <span className="text-xs font-extrabold text-slate-800">{currentUser.name}</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {getRoleLabel(currentUser.role)}
                    </span>
                  </div>
                </div>
                <LayoutDashboard className="w-4 h-4 text-slate-400" />
              </button>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-white px-4 py-3 rounded-xl text-sm font-bold"
                style={{ backgroundColor: settings.themeColor }}
              >
                Sign In / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}