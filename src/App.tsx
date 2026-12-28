import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Catalog, { type Book } from './components/Catalog';
import AuthModal from './components/AuthModal';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import Berita from './components/Berita';
import TentangKami from './components/TentangKami';
import ProfilInstansi from './components/ProfilInstansi';
import { useWebSettings, WebSettingsProvider } from './context/WebSettingsContext';
import { supabase } from './supabase';
import {
  ChevronRight, Calendar, Award, TrendingUp, Eye, User, BookOpen, Wrench, Lock, X
} from 'lucide-react';

function MainApp() {
  const [activeTab, setActiveTab] = useState<string>('beranda');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: 'admin' | 'petugas' | 'kontributor' | 'pengelola_perpus';
    username?: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('portal_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [viewMode, setViewMode] = useState<'portal' | 'dashboard'>(() => {
    try {
      const savedView = localStorage.getItem('portal_view_mode');
      const savedUser = localStorage.getItem('portal_current_user');
      if (savedView === 'dashboard' && savedUser) return 'dashboard';
    } catch {}
    return 'portal';
  });

  const handleLoginSuccess = (user: {
    name: string;
    role: 'admin' | 'petugas' | 'kontributor' | 'pengelola_perpus';
    username?: string;
  }) => {
    setCurrentUser(user);
    setViewMode('dashboard');
    localStorage.setItem('portal_current_user', JSON.stringify(user));
    localStorage.setItem('portal_view_mode', 'dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setViewMode('portal');
    localStorage.removeItem('portal_current_user');
    localStorage.removeItem('portal_view_mode');
    setActiveTab('beranda');
  };

  const handleUpdateUser = (patch: Partial<{ name: string; username?: string }>) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem('portal_current_user', JSON.stringify(updated));
      return updated;
    });
  };

  const [books, setBooks] = useState<Book[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [dbNews, setDbNews] = useState<any[]>([]);
  const [isPopupOpen, setIsPopupOpen] = useState(true);
  const [initialSearch, setInitialSearch] = useState('');
  const [initialCategory, setInitialCategory] = useState('semua');
  const [stats, setStats] = useState({
    totalFisik: 0,
    totalEbook: 0,
    totalKunjungan: 0
  });

  const { settings } = useWebSettings();

  const popupData = (() => {
    try {
      const saved = localStorage.getItem('portal_popup_info');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      aktif: true,
      judul: 'Informasi Potret Perpustakaan Bone Bolango 2025–2026',
      isi: 'Tercatat 390 unit perpustakaan (205 ber-NPP, 185 belum ber-NPP) dengan 7.235 judul dan 20.496 eksemplar koleksi. Cek infografis lengkap pada menu Tentang Kami.'
    };
  })();

  const fetchPublicData = async () => {
    setIsLoadingBooks(true);
    try {
      const { data: fisikData } = await supabase
        .from('buku_fisik')
        .select('*')
        .order('id', { ascending: false });

      const { data: ebookData } = await supabase
        .from('ebook')
        .select('*')
        .eq('status', 'Disetujui')
        .order('id', { ascending: false });

      const { count: tamuCount } = await supabase
        .from('buku_tamu')
        .select('*', { count: 'exact', head: true });

      const { data: beritaData } = await supabase
        .from('berita')
        .select('*')
        .order('id', { ascending: false });

      if (beritaData) {
        setDbNews(
          beritaData.filter(
            (n: any) => !n.status || n.status.toLowerCase() === 'publikasi'
          )
        );
      }

      const mappedFisik: Book[] = (fisikData || []).map((b: any) => ({
        id: `fisik-${b.id}`,
        title: b.judul || 'Tanpa Judul',
        author: b.penulis || 'Penulis Anonim',
        category: 'fisik',
        subCategory: b.kategori || 'Umum',
        rating: 4.8,
        pages: 200,
        year: new Date().getFullYear(),
        status: (b.stok || 0) > 0 ? `Tersedia (${b.stok} unit)` : 'Sedang Dipinjam',
        description: `Koleksi buku cetak kategori ${b.kategori || 'Umum'} dengan kode barcode ${b.kode_barcode}. Tersedia di ${b.lokasi_rak || 'Rak Utama'}.`,
        location: b.lokasi_rak || 'Rak Utama',
        coverUrl: b.cover_url || '',
        coverGradient: 'from-slate-800 to-blue-950',
        isPaid: false,
        readCount: 0,
        downloadCount: 0
      }));

      const mappedEbook: Book[] = (ebookData || []).map((e: any) => {
        const isMuatanLokal = ['Lokal', 'Karya Lokal', 'Sejarah Daerah'].includes(e.kategori);
        return {
          id: `ebook-${e.id}`,
          title: e.judul || 'E-Book Digital',
          author: e.penulis || e.pengunggah || 'Kontributor Daerah',
          category: isMuatanLokal ? 'lokal' : 'ebook',
          subCategory: e.kategori || 'E-Book Umum',
          rating: 4.9,
          pages: e.halaman || 120,
          year: new Date().getFullYear(),
          status: 'Digital',
          description: e.deskripsi || `Publikasi digital kategori ${e.kategori || 'Umum'} oleh ${e.pengunggah || 'Kontributor Perpustakaan'}.`,
          coverUrl: e.cover_url || '',
          coverGradient: isMuatanLokal ? 'from-amber-900 to-orange-950' : 'from-emerald-900 to-teal-900',
          isPaid: Boolean(e.is_paid || (e.harga && e.harga > 0)),
          price: e.harga || 0,
          readCount: e.jumlah_baca || 0,
          downloadCount: e.jumlah_unduh || 0,
          contributor: {
            id: `c-${e.id}`,
            name: e.pengunggah || 'Kontributor Daerah',
            avatar: '',
            bio: 'Kontributor aktif SIMPEL-BONEBOL.',
            institution: 'Perpustakaan Daerah',
            totalWorks: 1,
            phone: e.no_wa || '6281234567890',
            comments: []
          }
        };
      });

      const combinedBooks = [...mappedFisik, ...mappedEbook];
      setBooks(combinedBooks);

      const totalStokFisik = (fisikData || []).reduce((sum: number, item: any) => sum + (Number(item.stok) || 0), 0);
      setStats({
        totalFisik: totalStokFisik,
        totalEbook: mappedEbook.length,
        totalKunjungan: tamuCount || 0
      });
    } catch (err) {
      console.error('Gagal memuat data portal publik:', err);
    } finally {
      setIsLoadingBooks(false);
    }
  };

  useEffect(() => {
    fetchPublicData();
  }, [viewMode]);

  const handleNavigateFromHero = (page: string, search = '', cat = 'semua') => {
    setInitialSearch(search);
    setInitialCategory(cat);
    setActiveTab(page);
  };

  if (currentUser && viewMode === 'dashboard') {
    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
        onUpdateUser={handleUpdateUser}
        onNavigateHome={() => {
          setViewMode('portal');
          localStorage.setItem('portal_view_mode', 'portal');
        }}
      />
    );
  }

  // TAMPILAN JIKA MODE PEMELIHARAAN AKTIF (UNTUK PENGUNJUNG UMUM)
  if (settings.isMaintenanceMode && !currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-6">
          <Wrench className="w-8 h-8 text-amber-400" />
        </div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">
          {settings.districtName}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold max-w-xl mb-3">
          {settings.siteName} Sedang Dalam Pemeliharaan
        </h1>
        <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-8">
          Kami sedang melakukan pembaruan sistem dan peningkatan kualitas layanan portal literasi. Silakan kunjungi kembali beberapa saat lagi.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors"
          >
            Hubungi Layanan CS ({settings.whatsapp})
          </a>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" /> Login Petugas / Admin
          </button>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        currentUser={currentUser}
        onGoToDashboard={() => {
          setViewMode('dashboard');
          localStorage.setItem('portal_view_mode', 'dashboard');
        }}
      />

      <main className="flex-grow">
        {activeTab === 'beranda' && (
          <>
            <Hero
              onNavigate={handleNavigateFromHero}
              stats={stats}
              featuredBook={books[0]}
            />

            {/* KOLEKSI BUKU & E-BOOK PILIHAN (AKTUAL DARI SUPABASE) */}
            <section className="py-14 bg-white border-b border-slate-200/60">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: settings.themeColor }}>
                      Koleksi Terbaru
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">Koleksi Buku & E-Book Pilihan</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('katalog')}
                    className="mt-4 md:mt-0 text-xs font-bold flex items-center gap-1 hover:underline cursor-pointer"
                    style={{ color: settings.themeColor }}
                  >
                    Lihat Selengkapnya di Katalog ({books.length} Koleksi) <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {isLoadingBooks ? (
                  <div className="grid md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : books.length > 0 ? (
                  <div className="grid md:grid-cols-3 gap-6">
                    {books.slice(0, 6).map((b) => (
                      <div key={b.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 hover:shadow-md transition-all flex flex-col justify-between">
                        <div>
                          <div className={`h-44 rounded-xl ${b.coverUrl ? 'bg-slate-900' : `bg-gradient-to-tr ${b.coverGradient}`} p-4 text-white flex flex-col justify-between mb-4 relative overflow-hidden`}>
                            {b.coverUrl && (
                              <img
                                src={b.coverUrl}
                                alt={b.title}
                                className="absolute inset-0 w-full h-full object-cover opacity-80"
                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-black/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full self-start z-10">
                              {b.subCategory || (b.category === 'fisik' ? 'Buku Fisik' : 'E-Book')}
                            </span>
                            <h3 className="font-bold text-sm line-clamp-2 z-10">{b.title}</h3>
                          </div>
                          <p className="text-xs font-semibold text-slate-700">{b.author}</p>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{b.description}</p>
                        </div>
                        <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-600">
                            {b.isPaid ? `Rp ${b.price?.toLocaleString('id-ID')}` : b.status}
                          </span>
                          <button onClick={() => setActiveTab('katalog')} className="text-xs font-bold text-slate-800 hover:underline cursor-pointer">
                            Detail Katalog →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                    <p className="text-sm font-bold text-slate-600">Belum ada koleksi buku yang dipublikasikan.</p>
                    <p className="text-xs text-slate-400 mt-1">Silakan tambahkan buku melalui Panel Petugas atau Panel Kontributor.</p>
                  </div>
                )}
              </div>
            </section>

            {/* PERINGKAT & PRESTASI LITERASI */}
            <section className="py-14 bg-slate-900 text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/30 px-3.5 py-1 rounded-full text-xs font-bold text-amber-400 mb-3">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Peringkat & Prestasi Literasi</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">Apresiasi Karya & Koleksi Terkini</h2>
                  <p className="text-xs text-slate-400 mt-2">Rekapitulasi penulis aktif dan koleksi bahan bacaan unggulan di {settings.districtName}.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700/80">
                    <h3 className="text-sm font-bold text-amber-400 mb-4 flex items-center gap-2">
                      <User className="w-4 h-4" /> Penulis & Kontributor Terdaftar
                    </h3>
                    <div className="space-y-3 text-xs">
                      {Array.from(new Set(books.map(b => b.author))).slice(0, 3).map((author, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-700">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-900 font-extrabold flex items-center justify-center text-[11px]">{idx + 1}</span>
                            <div>
                              <p className="font-bold text-white">{author}</p>
                              <p className="text-[10px] text-slate-400">{books.filter(b => b.author === author).length} Karya Terdaftar</p>
                            </div>
                          </div>
                          <span className="text-amber-400 font-bold">Aktif</span>
                        </div>
                      ))}
                      {books.length === 0 && <p className="text-slate-400">Belum ada data penulis.</p>}
                    </div>
                  </div>

                  <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700/80">
                    <h3 className="text-sm font-bold text-blue-400 mb-4 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" /> Koleksi Buku Fisik Terbaru
                    </h3>
                    <div className="space-y-3 text-xs">
                      {books.filter(b => b.category === 'fisik').slice(0, 3).map((b) => (
                        <div key={b.id} className="bg-slate-900/60 p-3 rounded-xl border border-slate-700">
                          <p className="font-bold text-white line-clamp-1">{b.title}</p>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2">
                            <span>{b.author}</span>
                            <span className="text-blue-400 font-bold">{b.location}</span>
                          </div>
                        </div>
                      ))}
                      {books.filter(b => b.category === 'fisik').length === 0 && <p className="text-slate-400">Belum ada koleksi buku fisik.</p>}
                    </div>
                  </div>

                  <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700/80">
                    <h3 className="text-sm font-bold text-emerald-400 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" /> E-Book Digital Terpublikasi
                    </h3>
                    <div className="space-y-3 text-xs">
                      {books.filter(b => b.category !== 'fisik').slice(0, 3).map((b) => (
                        <div key={b.id} className="bg-slate-900/60 p-3 rounded-xl border border-slate-700">
                          <p className="font-bold text-white line-clamp-1">{b.title}</p>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2">
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {b.readCount} Pembaca</span>
                            <span className="text-emerald-400 font-bold">{b.isPaid ? `Rp ${b.price?.toLocaleString('id-ID')}` : 'Gratis'}</span>
                          </div>
                        </div>
                      ))}
                      {books.filter(b => b.category !== 'fisik').length === 0 && <p className="text-slate-400">Belum ada E-Book yang disetujui.</p>}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* BERITA & INFORMASI TERKINI (TERSINKRON SUPABASE) */}
            <section className="py-14 bg-slate-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                  <div>
                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Kabar Daerah</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">Berita & Informasi Terkini</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('berita')}
                    className="mt-4 md:mt-0 text-xs font-bold flex items-center gap-1 hover:underline cursor-pointer"
                    style={{ color: settings.themeColor }}
                  >
                    Lihat Semua Berita ({dbNews.length}) <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dbNews.slice(0, 3).map((news) => (
                    <div key={news.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{news.tanggal_terbit || news.tanggal || '-'}</span>
                        </div>
                        <h3 className="text-base font-bold text-[#0f172a] mb-2 line-clamp-2">{news.judul}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{news.ringkasan}</p>
                      </div>
                      <button
                        onClick={() => setActiveTab('berita')}
                        className="text-xs font-bold mt-4 inline-flex items-center gap-1 hover:underline cursor-pointer"
                        style={{ color: settings.themeColor }}
                      >
                        Baca Artikel Utuh <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {dbNews.length === 0 && (
                    <p className="text-xs text-slate-400 col-span-full text-center py-8">
                      Belum ada berita yang diterbitkan.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'katalog' && (
          <Catalog
            filterCategory={initialCategory}
            initialSearch={initialSearch}
            customBooks={books}
          />
        )}

        {activeTab === 'berita' && <Berita />}

        {activeTab === 'tentang' && <TentangKami />}

        {activeTab === 'profil' && <ProfilInstansi />}
      </main>

      <Footer onNavigate={(page) => setActiveTab(page)} />

      {/* POP-UP KONSEP POSTER IKLAN (MURNI TEKS & DATA + ANIMASI) */}
      {popupData.aktif && isPopupOpen && activeTab === 'beranda' && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-[fadeIn_0.25s_ease-out]"
          onClick={() => setIsPopupOpen(false)}
        >
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes posterPop {
              0% { opacity: 0; transform: scale(0.88) translateY(20px); }
              100% { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes shimmerSweep {
              0% { transform: translateX(-120%) skewX(-20deg); }
              100% { transform: translateX(220%) skewX(-20deg); }
            }
            @keyframes floatSlow {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
          `}</style>

          <div
            className="relative w-full max-w-xl rounded-3xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(30,58,138,0.65)] border border-amber-400/30 bg-[#0b132b] animate-[posterPop_0.35s_cubic-bezier(0.16,1,0.3,1)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-400/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/25 rounded-full blur-3xl animate-pulse pointer-events-none" />

            <div className="relative h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-200 to-teal-400 overflow-hidden">
              <div className="absolute inset-0 w-1/3 bg-white/70 blur-sm animate-[shimmerSweep_2.6s_infinite]" />
            </div>

            <button
              onClick={() => setIsPopupOpen(false)}
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center border border-white/15 backdrop-blur-sm transition-all hover:rotate-90 cursor-pointer"
              aria-label="Tutup pengumuman"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 p-6 sm:p-8 text-white">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold uppercase tracking-widest mb-4">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Update Data 2025–2026</span>
              </div>

              <h3 className="text-2xl sm:text-[26px] font-black leading-tight tracking-tight mb-2.5 bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
                {popupData.judul}
              </h3>

              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed mb-5">
                {popupData.isi}
              </p>

              <div className="grid grid-cols-3 gap-2.5 mb-6 animate-[floatSlow_4s_ease-in-out_infinite]">
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3 text-center backdrop-blur-sm hover:bg-white/[0.1] transition-colors">
                  <p className="text-xl sm:text-2xl font-black text-amber-400 leading-none">390</p>
                  <p className="text-[10px] font-bold text-slate-300 mt-1.5">Unit Perpus</p>
                  <p className="text-[9px] text-emerald-300/90 mt-0.5">205 NPP • 185 Non</p>
                </div>

                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3 text-center backdrop-blur-sm hover:bg-white/[0.1] transition-colors">
                  <p className="text-xl sm:text-2xl font-black text-white leading-none">7.235</p>
                  <p className="text-[10px] font-bold text-slate-300 mt-1.5">Total Judul</p>
                  <p className="text-[9px] text-blue-300/90 mt-0.5">Koleksi Terdata</p>
                </div>

                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3 text-center backdrop-blur-sm hover:bg-white/[0.1] transition-colors">
                  <p className="text-xl sm:text-2xl font-black text-teal-300 leading-none">20.496</p>
                  <p className="text-[10px] font-bold text-slate-300 mt-1.5">Eksemplar</p>
                  <p className="text-[9px] text-teal-200/80 mt-0.5">Siap Layani</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setIsPopupOpen(false);
                    setActiveTab('tentang');
                  }}
                  className="relative overflow-hidden flex-1 min-w-[180px] py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black tracking-wide transition-all shadow-lg shadow-amber-500/25 hover:-translate-y-0.5 cursor-pointer"
                >
                  <span className="relative z-10">Lihat Infografis Lengkap →</span>
                  <div className="absolute inset-0 w-1/3 bg-white/50 animate-[shimmerSweep_3s_infinite]" />
                </button>

                <button
                  onClick={() => setIsPopupOpen(false)}
                  className="py-3 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-all cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <WebSettingsProvider>
      <MainApp />
    </WebSettingsProvider>
  );
}