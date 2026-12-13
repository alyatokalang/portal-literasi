import { useState } from 'react';
import { useWebSettings, type NewsItem } from '../context/WebSettingsContext';

export default function Berita() {
  const { newsList, settings } = useWebSettings();
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const publishedNews = newsList.filter((n) => n.status === 'Publikasi');
  const fallbackImg = 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {!selectedNews && (
          <div className="mb-12">
            <span className="inline-block py-1 px-3 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold mb-4 border border-yellow-200">
              Kabar & Pengumuman
            </span>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Berita Literasi Daerah</h1>
            <p className="text-lg text-gray-600">
              Informasi kegiatan dan perkembangan layanan {settings.siteName} {settings.districtName}.
            </p>
          </div>
        )}

        {selectedNews ? (
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => setSelectedNews(null)}
              className="mb-8 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
              Kembali ke Daftar Berita
            </button>
            
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">{selectedNews.judul}</h1>
            <p className="text-gray-500 mb-8 font-medium">{selectedNews.tanggal}</p>
            
            <img 
              src={selectedNews.gambar || fallbackImg} 
              alt={selectedNews.judul} 
              className="w-full h-auto max-h-[500px] object-cover rounded-2xl mb-10 shadow-lg"
            />
            
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-4">
              <p className="font-semibold text-slate-900">{selectedNews.ringkasan}</p>
              {selectedNews.konten && <p>{selectedNews.konten}</p>}
            </div>
          </div>
        ) : publishedNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publishedNews.map((news) => (
              <div key={news.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <img 
                  src={news.gambar || fallbackImg} 
                  alt={news.judul} 
                  className="w-full h-56 object-cover"
                />
                <div className="p-6 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 mb-2 font-medium">{news.tanggal}</p>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{news.judul}</h3>
                  <p className="text-gray-600 mb-6 flex-grow line-clamp-3">{news.ringkasan}</p>
                  
                  <button 
                    onClick={() => setSelectedNews(news)}
                    className="mt-auto text-left text-blue-600 font-semibold hover:text-blue-800 flex items-center transition-colors cursor-pointer"
                  >
                    Baca Selengkapnya 
                    <svg className="w-4 h-4 ml-1 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <p className="text-base font-bold text-slate-700">Belum ada berita yang diterbitkan.</p>
          </div>
        )}
      </div>
    </div>
  );
}