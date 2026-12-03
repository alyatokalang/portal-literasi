import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Catalog, { type Book } from './components/Catalog';
import AuthModal from './components/AuthModal';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import Berita from './components/Berita'; 
import TentangKami from './components/TentangKami';
import { useWebSettings, WebSettingsProvider } from './context/WebSettingsContext';
import { supabase } from './supabase';
import { 
  ChevronRight, Calendar, Award, TrendingUp, Eye, User, BookOpen 
} from 'lucide-react';

function MainApp() {
  const [activeTab, setActiveTab] = useState<string>('beranda');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; role: 'admin' | 'petugas' | 'kontributor' } | null>(null);
  const [viewMode, setViewMode] = useState<'portal' | 'dashboard'>('portal');
  
  // State Data Aktual dari Supabase
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [initialSearch, setInitialSearch] = useState('');
  const [initialCategory, setInitialCategory] = useState('semua');
  const [stats, setStats] = useState({
    totalFisik: 0,
    totalEbook: 0,
    totalKunjungan: 0
  });

  const { settings } = useWebSettings();

  const fetchPublicData = async () => {
    setIsLoadingBooks(true);
    try {
      // 1. Ambil koleksi buku fisik aktual yang diinput petugas
      const { data: fisikData } = await supabase
        .from('buku_fisik')
        .select('*')
        .order('id', { ascending: false });

      // 2. Ambil koleksi e-book yang sudah disetujui petugas
      const { data: ebookData } = await supabase
        .from('ebook')
        .select('*')
        .eq('status', 'Disetujui')
        .order('id', { ascending: false });

      // 3. Hitung kunjungan buku tamu
      const { count: tamuCount } = await supabase
        .from('buku_tamu')
        .select('*', { count: 'exact', head: true });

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

      const mappedEbook: Book[] = (ebookData || []).map((e: any) => ({
        id: `ebook-${e.id}`,
        title: e.judul || 'E-Book Digital',
        author: e.penulis || e.pengunggah || 'Kontributor Daerah',
        category: e.kategori === 'Lokal' ? 'lokal' : 'ebook',
        subCategory: e.kategori || 'Digital',
        rating: 4.9,
        pages: e.halaman || 120,
        year: new Date().getFullYear(),
        status: 'Digital',
        description: e.deskripsi || `Publikasi digital kategori ${e.kategori || 'Umum'} oleh ${e.pengunggah || 'Kontributor Perpustakaan'}.`,
        coverUrl: e.cover_url || '',
        coverGradient: 'from-emerald-900 to-teal-900',
        isPaid: Boolean(e.is_paid || (e.harga && e.harga > 0)),
        price: e.harga || 0,
        readCount: e.jumlah_baca || 0,
        downloadCount: e.jumlah_unduh || 0,
        contributor: {
          id: `c-${e.id}`,
          name: e.pengunggah || 'Kontributor Daerah',
          avatar: '',
          bio: 'Kontributor aktif Portal Literasi Daerah.',
          institution: 'Perpustakaan Daerah',
          totalWorks: 1,
          phone: e.no_wa || '6281234567890',
          comments: []
        }
      }));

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
        onLogout={() => {
          setCurrentUser(null);
          setViewMode('portal');
        }}
        onNavigateHome={() => setViewMode('portal')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenAuth={() => setIsAuthModalOpen(true)}
        currentUser={currentUser}
        onGoToDashboard={() => setViewMode('dashboard')}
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
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Koleksi Terbaru</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">Koleksi Buku & E-Book Pilihan</h2>
                  </div>
                  <button onClick={() => setActiveTab('katalog')} className="mt-4 md:mt-0 text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 hover:underline cursor-pointer">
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
                              {b.category === 'fisik' ? 'Buku Fisik' : b.category === 'lokal' ? 'Karya Lokal' : 'E-Book'}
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

            {/* PERINGKAT & PRESTASI LITERASI (DINAMIS DARI KOLEKSI AKTIF) */}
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
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3"/> {b.readCount} Pembaca</span>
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

            {/* BERITA & INFORMASI TERKINI */}
            <section className="py-14 bg-slate-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                  <div>
                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Kabar Daerah</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">Berita & Informasi Terkini</h2>
                  </div>
                  <button onClick={() => setActiveTab('berita')} className="mt-4 md:mt-0 text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 hover:underline cursor-pointer">
                    Lihat Semua Berita <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-medium">
                        <Calendar className="w-3.5 h-3.5" /><span>2026</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0f172a] mb-2">{settings.runningText}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{settings.tagline}</p>
                    </div>
                    <button onClick={() => setActiveTab('berita')} className="text-xs font-bold text-blue-700 mt-4 inline-flex items-center gap-1 hover:underline cursor-pointer">
                      Baca Artikel Utuh <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
      </main>

      <Footer onNavigate={(page) => setActiveTab(page)} />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setViewMode('dashboard'); 
        }}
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