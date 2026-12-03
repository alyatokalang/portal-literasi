import { useState } from 'react';

// 1. Data Dummy Berita (Bisa diganti dengan data dari Supabase nanti)
const dummyNews = [
  {
    id: 1,
    title: "Peresmian Pojok Baca Digital di Suwawa",
    date: "12 Oktober 2026",
    image: "https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=800&q=80",
    summary: "Dinas Perpustakaan Bone Bolango meresmikan pojok baca digital baru untuk mempermudah akses literasi masyarakat hingga ke pelosok desa.",
    content: "Dinas Perpustakaan dan Kearsipan Kabupaten Bone Bolango secara resmi membuka Pojok Baca Digital (POCADI) di kawasan Suwawa. Fasilitas ini dilengkapi dengan tablet, komputer, dan akses internet gratis untuk menjangkau pemustaka dari kalangan pelajar hingga masyarakat umum. Kepala Dinas menyampaikan bahwa inisiatif ini merupakan langkah strategis dalam meningkatkan indeks literasi daerah, serta mendukung program digitalisasi pendidikan."
  },
  {
    id: 2,
    title: "Program Magang Portal Literasi 2026 Dimulai",
    date: "28 Oktober 2026",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    summary: "Mahasiswa dari berbagai universitas turut serta dalam pengembangan sistem portal literasi terpadu berbasis web.",
    content: "Program magang yang melibatkan talenta-talenta muda dari berbagai perguruan tinggi resmi dimulai. Para peserta magang difokuskan pada pengembangan UI/UX dan integrasi sistem database perpustakaan menggunakan teknologi terkini. Diharapkan hasil dari program kolaborasi ini dapat segera dirilis dan dinikmati oleh seluruh masyarakat Bone Bolango untuk mempermudah pencarian katalog koleksi dan e-book."
  },
  {
    id: 3,
    title: "Bazar Buku Murah Akhir Tahun di Kantor Dinas",
    date: "01 November 2026",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
    summary: "Ratusan buku fisik dijual dengan harga terjangkau di pelataran kantor Dinas Perpustakaan Bone Bolango.",
    content: "Menjelang akhir tahun, Dinas Perpustakaan Bone Bolango menggelar bazar buku murah selama satu minggu penuh. Berbagai genre buku mulai dari fiksi, buku pelajaran, hingga buku sejarah lokal tersedia di sini. Antusiasme warga sangat tinggi terlihat dari antrean yang sudah mengular sejak pagi hari. Program ini bertujuan menumbuhkan kembali minat beli dan baca buku fisik di era gempuran media sosial."
  }
];

export default function Berita() {
  // State untuk menyimpan data berita yang sedang diklik/dibaca
  const [selectedNews, setSelectedNews] = useState<any>(null);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* 
        BIARKAN BAGIAN INI SESUAI DESAIN ASLI ANDA. 
        Ini adalah teks "Kabar & Pengumuman", "Berita Literasi Daerah", dll.
      */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {!selectedNews && (
          <div className="mb-12">
            <span className="inline-block py-1 px-3 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold mb-4 border border-yellow-200">
              Kabar & Pengumuman
            </span>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Berita Literasi Daerah</h1>
            <p className="text-lg text-gray-600">Informasi kegiatan dan perkembangan layanan perpustakaan Bone Bolango.</p>
          </div>
        )}

        {/* LOGIKA TAMPILAN: Jika ada berita yang dipilih, tampilkan Detail. Jika tidak, tampilkan Daftar. */}
        {selectedNews ? (
          // ==================== HALAMAN DETAIL BERITA ====================
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => setSelectedNews(null)}
              className="mb-8 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
              Kembali ke Daftar Berita
            </button>
            
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">{selectedNews.title}</h1>
            <p className="text-gray-500 mb-8 font-medium">{selectedNews.date}</p>
            
            <img 
              src={selectedNews.image} 
              alt={selectedNews.title} 
              className="w-full h-auto max-h-[500px] object-cover rounded-2xl mb-10 shadow-lg"
            />
            
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
              <p>{selectedNews.content}</p>
            </div>
          </div>
        ) : (
          // ==================== HALAMAN DAFTAR BERITA ====================
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {dummyNews.map((news) => (
              <div key={news.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <img 
                  src={news.image} 
                  alt={news.title} 
                  className="w-full h-56 object-cover"
                />
                <div className="p-6 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 mb-2 font-medium">{news.date}</p>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{news.title}</h3>
                  <p className="text-gray-600 mb-6 flex-grow line-clamp-3">{news.summary}</p>
                  
                  <button 
                    onClick={() => setSelectedNews(news)}
                    className="mt-auto text-left text-blue-600 font-semibold hover:text-blue-800 flex items-center transition-colors"
                  >
                    Baca Selengkapnya 
                    <svg className="w-4 h-4 ml-1 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}