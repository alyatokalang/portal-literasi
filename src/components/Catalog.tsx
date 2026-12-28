import React, { useState, useEffect } from 'react';
import {
  Search, BookOpen, Lock, Eye, X, ChevronLeft, ChevronRight,
  Star, MessageCircle, MapPin, FileText, Download, CheckCircle2
} from 'lucide-react';
import { supabase } from '../supabase';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  subCategory?: string;
  rating: number;
  pages: number;
  year: number;
  status: string;
  description: string;
  location?: string;
  coverGradient?: string;
  coverUrl?: string;
  isPaid: boolean;
  price?: number;
  readCount: number;
  downloadCount: number;
  sellsCount?: number;
  maxPreviewPages?: number;
  contributor?: {
    id: string;
    name: string;
    avatar: string;
    bio: string;
    institution: string;
    totalWorks: number;
    phone?: string;
    comments: { id: string; user: string; text: string; date: string }[];
  };
}

interface CatalogProps {
  filterCategory?: string;
  initialSearch?: string;
  customBooks: Book[];
}

// Helper mengambil ID angka dari book.id (aman untuk format "12", "fisik-12", atau "ebook-12")
const extractNumericId = (rawId: string): number | null => {
  const match = String(rawId).match(/\d+/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isFinite(num) && num > 0 ? num : null;
};

export default function Catalog({ filterCategory = 'semua', initialSearch = '', customBooks }: CatalogProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(filterCategory);
  const [selectedSubCategory, setSelectedSubCategory] = useState('semua');

  useEffect(() => {
    setSearchTerm(initialSearch);
    setSelectedCategory(filterCategory);
    setSelectedSubCategory('semua');
  }, [initialSearch, filterCategory]);

  // State Modal Detail & Pembaca
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // State Real-Time Viewers & Rating Interaktif (update instan di UI)
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [hoverStar, setHoverStar] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [ratingMessage, setRatingMessage] = useState('');

  const getDisplayViews = (book: Book) => viewCounts[book.id] ?? book.readCount ?? 0;
  const getDisplayRating = (book: Book) => {
    const userStar = userRatings[book.id];
    if (userStar && (!book.rating || book.rating === 0)) return userStar;
    return book.rating ?? 0;
  };

  const availableSubCategories = Array.from(
    new Set(customBooks.map((b) => b.subCategory).filter(Boolean))
  ) as string[];

  // Filter Buku berdasarkan Search, Kategori Utama, & Genre/Sub-Kategori
  const filteredBooks = customBooks.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'semua' || book.category === selectedCategory;
    const matchesSub = selectedSubCategory === 'semua' || book.subCategory === selectedSubCategory;
    return matchesSearch && matchesCategory && matchesSub;
  });

  const handleOpenBook = async (book: Book) => {
    setSelectedBook(book);
    setIsModalOpen(true);
    setIsReading(false);
    setCurrentPage(1);
    setHoverStar(0);

    // Muat status rating dari localStorage jika browser ini pernah menilai
    try {
      const savedRating = localStorage.getItem(`rated_${book.id}`);
      if (savedRating) {
        setUserRatings((prev) => ({ ...prev, [book.id]: Number(savedRating) }));
        setRatingMessage(`Anda memberi rating ${savedRating}/5 bintang`);
      } else {
        setRatingMessage('');
      }
    } catch {
      setRatingMessage('');
    }

    // Catat viewer baru ke Supabase (anti-spam 1 kali per sesi tab)
    const viewKey = `viewed_${book.id}`;
    const alreadyViewed = (() => {
      try {
        return sessionStorage.getItem(viewKey) === '1';
      } catch {
        return false;
      }
    })();

    if (!alreadyViewed) {
      const nextCount = getDisplayViews(book) + 1;
      setViewCounts((prev) => ({ ...prev, [book.id]: nextCount }));
      try {
        sessionStorage.setItem(viewKey, '1');
      } catch {}

      const numericId = extractNumericId(book.id);
      if (numericId) {
        const tableName = book.category === 'fisik' ? 'buku_fisik' : 'ebook';
        const { error } = await supabase.rpc('increment_book_view', {
          table_name: tableName,
          row_id: numericId,
        });
        if (error) {
          console.warn('increment_book_view note:', error.message);
        }
      }
    }
  };

  const handleRateBook = async (book: Book, stars: number) => {
    if (isSubmittingRating) return;
    const ratingKey = `rated_${book.id}`;
    try {
      if (localStorage.getItem(ratingKey)) {
        setRatingMessage('Anda sudah memberikan rating untuk koleksi ini.');
        return;
      }
    } catch {}

    setIsSubmittingRating(true);
    setUserRatings((prev) => ({ ...prev, [book.id]: stars }));
    try {
      localStorage.setItem(ratingKey, String(stars));
    } catch {}

    const numericId = extractNumericId(book.id);
    if (numericId) {
      const tableName = book.category === 'fisik' ? 'buku_fisik' : 'ebook';
      const { error } = await supabase.rpc('submit_book_rating', {
        table_name: tableName,
        row_id: numericId,
        stars,
      });
      if (error) {
        console.warn('submit_book_rating note:', error.message);
      }
    }

    setRatingMessage(`Terima kasih! Rating ${stars}/5 bintang tersimpan.`);
    setIsSubmittingRating(false);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBook(null);
    setIsReading(false);
    setCurrentPage(1);
    setHoverStar(0);
    setRatingMessage('');
  };

  const handleBeliWhatsApp = (book: Book) => {
    const namaKontributor = book.contributor?.name || 'Penulis';
    const judulBuku = book.title;
    const pesan = `Hei ${namaKontributor}, aku ingin membeli file lengkap karya dengan judul *${judulBuku}*.`;
    const nomorWA = book.contributor?.phone || '6281234567890';
    const waUrl = `https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`;
    window.open(waUrl, '_blank');
  };

  const limitPages = selectedBook?.maxPreviewPages || 3;
  const isLockedPage = selectedBook?.isPaid && currentPage > limitPages;
  const isBukuFisik = selectedBook?.category === 'fisik';
  const hasUserRated = selectedBook ? Boolean(userRatings[selectedBook.id]) : false;

  return (
    <section className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HEADER & PENCARIAN */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">Katalog Perpustakaan & E-Book</h1>
            <p className="text-xs text-slate-500 mt-1">Temukan buku fisik, karya lokal, dan e-book digital Kabupaten Bone Bolango.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari judul buku atau penulis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600 shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* TAB KATEGORI UTAMA */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
          {['semua', 'ebook', 'lokal', 'fisik'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedSubCategory('semua');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat === 'semua' ? `Semua Koleksi (${customBooks.length})` : cat === 'fisik' ? 'Buku Fisik' : cat === 'lokal' ? 'Karya Lokal' : 'E-Book'}
            </button>
          ))}
        </div>

        {/* FILTER GENRE / SUB-KATEGORI DINAMIS */}
        {availableSubCategories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-4 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 mr-1 shrink-0">Genre:</span>
            <button
              onClick={() => setSelectedSubCategory('semua')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedSubCategory === 'semua'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua Genre
            </button>
            {availableSubCategories.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubCategory(sub)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedSubCategory === sub
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* GRID DAFTAR BUKU */}
        {filteredBooks.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((b) => (
              <div
                key={b.id}
                onClick={() => handleOpenBook(b)}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:shadow-lg transition-all flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div
                    className={`h-52 rounded-xl ${b.coverUrl ? 'bg-slate-900' : b.coverGradient ? `bg-gradient-to-tr ${b.coverGradient}` : 'bg-slate-800'} p-4 text-white flex flex-col justify-between mb-4 relative overflow-hidden shadow-inner`}
                  >
                    {b.coverUrl && (
                      <img
                        src={b.coverUrl}
                        alt={b.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-black/30" />

                    <div className="flex justify-between items-center z-10 gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-black/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full truncate">
                        {b.subCategory || (b.category === 'fisik' ? 'Fisik' : b.category)}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-bold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full shrink-0">
                        <Star className="w-3 h-3 fill-slate-900" /> {getDisplayRating(b)}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm line-clamp-2 z-10 drop-shadow">{b.title}</h3>
                  </div>

                  <p className="text-xs font-semibold text-slate-800">{b.author}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">{b.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className={`text-xs font-extrabold ${b.isPaid ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {b.isPaid ? `Rp ${b.price?.toLocaleString('id-ID')}` : 'Gratis'}
                    </span>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Eye className="w-3 h-3" /> {getDisplayViews(b)} dilihat
                    </p>
                  </div>

                  <button className="px-3 py-1.5 bg-slate-900 group-hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shrink-0">
                    Lihat Detail
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-sm font-bold text-slate-700">Tidak ada buku yang cocok dengan pencarian Anda.</p>
            <p className="text-xs text-slate-400 mt-1">Coba kata kunci lain atau pilih kategori "Semua Koleksi".</p>
          </div>
        )}
      </div>

      {/* MODAL POP-UP (DETAIL BUKU & PDF READER) */}
      {isModalOpen && selectedBook && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={handleCloseModal}></div>

          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden z-10">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-white z-20 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                {isReading ? <FileText className="w-4 h-4 text-blue-600" /> : <BookOpen className="w-4 h-4 text-blue-600" />}
                {isReading ? `PDF Reader: ${selectedBook.title}` : 'Detail & Informasi Koleksi'}
              </h3>
              <button onClick={handleCloseModal} className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-full transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {isReading ? (
              <div className="flex-1 flex flex-col bg-[#525659] relative overflow-hidden">
                <div className="bg-[#323639] h-10 w-full flex justify-between items-center px-4 shadow-md z-10 shrink-0">
                  <span className="text-white text-xs truncate max-w-[200px]">{selectedBook.title}.pdf</span>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="text-white hover:bg-white/20 p-1 rounded disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-white text-xs">
                      <input type="text" value={currentPage} readOnly className="w-8 text-center bg-black/30 border border-black/50 rounded-sm outline-none mr-1" />
                      / {selectedBook.pages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => p + 1)}
                      disabled={currentPage === selectedBook.pages || isLockedPage}
                      className="text-white hover:bg-white/20 p-1 rounded disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-white hover:bg-white/20 p-1 rounded"><Download className="w-4 h-4" /></button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex justify-center items-start">
                  {isLockedPage ? (
                    <div className="w-full max-w-2xl bg-white shadow-2xl p-12 text-center flex flex-col items-center justify-center my-auto">
                      <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-6">
                        <Lock className="w-8 h-8" />
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900 mb-2">Pratinjau Dokumen Berakhir</h4>
                      <p className="text-slate-600 mb-8 text-sm max-w-md leading-relaxed">
                        Anda telah membaca {limitPages} halaman pratinjau gratis. Silakan hubungi kontributor untuk melakukan pembelian dan mendapatkan akses file PDF seutuhnya.
                      </p>
                      <button
                        onClick={() => handleBeliWhatsApp(selectedBook)}
                        className="bg-emerald-500 text-white font-extrabold px-8 py-3.5 rounded-xl text-sm flex items-center gap-2 hover:bg-emerald-600 shadow-lg transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5" /> Hubungi Penulis via WhatsApp
                      </button>
                    </div>
                  ) : (
                    <div className="w-full max-w-2xl bg-white shadow-2xl min-h-[800px] p-12 relative">
                      <div className="text-slate-800 text-sm leading-loose text-justify font-serif">
                        <h2 className="text-2xl font-bold text-center mb-10">{selectedBook.title}</h2>
                        <p className="font-bold text-lg mb-4">Bab {currentPage}: Ringkasan Isi</p>
                        <p className="mb-4">{selectedBook.description}</p>
                        <p className="text-slate-400 mt-10">
                          (Pratinjau dokumen digital {selectedBook.title} oleh {selectedBook.author}.)
                        </p>
                      </div>
                      <div className="absolute bottom-8 left-0 right-0 text-center text-xs text-slate-400 font-sans">
                        - {currentPage} -
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-white">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className={`w-full md:w-56 h-80 rounded-2xl ${selectedBook.coverUrl ? 'bg-slate-900' : selectedBook.coverGradient ? `bg-gradient-to-tr ${selectedBook.coverGradient}` : 'bg-slate-800'} p-5 text-white flex flex-col justify-between shrink-0 shadow-xl relative overflow-hidden`}>
                    {selectedBook.coverUrl && (
                      <img
                        src={selectedBook.coverUrl}
                        alt={selectedBook.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/30" />
                    <span className="text-xs font-extrabold uppercase tracking-wider bg-black/50 px-3 py-1 rounded-full self-start z-10 backdrop-blur-sm">
                      {selectedBook.subCategory || selectedBook.category}
                    </span>
                    <h4 className="font-bold text-lg z-10">{selectedBook.title}</h4>
                  </div>

                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span className={`px-3 py-1 text-xs font-bold uppercase rounded-lg ${isBukuFisik ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'}`}>
                        {isBukuFisik ? 'Buku Cetak Fisik' : 'E-Book Digital'}
                      </span>
                      {selectedBook.isPaid && (
                        <span className="text-sm font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                          Rp {selectedBook.price?.toLocaleString('id-ID')}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                        <Eye className="w-3.5 h-3.5 text-slate-500" /> {getDisplayViews(selectedBook)} kali dilihat
                      </span>
                    </div>

                    <h2 className="text-3xl font-extrabold text-slate-900 mb-2 leading-tight">{selectedBook.title}</h2>
                    <p className="text-sm font-bold text-slate-500 mb-5">Penulis: <span className="text-slate-800">{selectedBook.author}</span></p>

                    {isBukuFisik && (
                      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-5 flex items-start gap-3">
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600 shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-indigo-900 text-sm">Lokasi Tersedia di Perpustakaan</h5>
                          <p className="text-indigo-700 text-xs mt-1">
                            Buku cetak ini dapat dibaca dan dipinjam langsung. Lokasi: <strong className="text-indigo-900">{selectedBook.location || 'Rak Umum'}</strong> ({selectedBook.status}).
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-center mb-5">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Kategori</p>
                        <p className="font-extrabold text-slate-800 mt-1 text-xs">{selectedBook.subCategory || selectedBook.category}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Terbit</p>
                        <p className="font-extrabold text-slate-800 mt-1 text-xs">{selectedBook.year}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Rating</p>
                        <p className="font-extrabold text-slate-800 mt-1 text-xs flex items-center justify-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {getDisplayRating(selectedBook)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Dilihat</p>
                        <p className="font-extrabold text-blue-700 mt-1 text-xs">{getDisplayViews(selectedBook)}</p>
                      </div>
                    </div>

                    {/* WIDGET RATING INTERAKTIF */}
                    <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-slate-800">Beri Rating Koleksi Ini</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          {hasUserRated ? (
                            <span className="text-emerald-700 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {ratingMessage}
                            </span>
                          ) : (
                            ratingMessage || 'Klik bintang (1–5) untuk memberi penilaian Anda'
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = (hoverStar || userRatings[selectedBook.id] || 0) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              disabled={hasUserRated || isSubmittingRating}
                              onMouseEnter={() => !hasUserRated && setHoverStar(star)}
                              onMouseLeave={() => setHoverStar(0)}
                              onClick={() => handleRateBook(selectedBook, star)}
                              className={`p-1 transition-transform ${hasUserRated ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
                              aria-label={`Beri ${star} bintang`}
                            >
                              <Star
                                className={`w-5 h-5 transition-colors ${
                                  active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 mb-2">Sinopsis & Informasi Koleksi</h4>
                    <p className="text-sm text-slate-600 leading-relaxed mb-8">
                      {selectedBook.description}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-auto">
                      {!isBukuFisik ? (
                        <>
                          <button
                            onClick={() => setIsReading(true)}
                            className="bg-slate-900 text-white px-6 py-3.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-md cursor-pointer"
                          >
                            <FileText className="w-4 h-4" />
                            {selectedBook.isPaid ? 'Baca File Preview (Gratis)' : 'Buka PDF E-Book'}
                          </button>

                          {selectedBook.isPaid && (
                            <button
                              onClick={() => handleBeliWhatsApp(selectedBook)}
                              className="bg-emerald-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-md cursor-pointer"
                            >
                              <MessageCircle className="w-5 h-5" /> Beli via WhatsApp
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          onClick={() => setIsReading(true)}
                          className="bg-slate-100 text-slate-700 border border-slate-200 px-6 py-3.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-200 transition-all cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" /> Lihat Ringkasan Buku
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}