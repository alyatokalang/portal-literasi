import { BookOpenCheck, MapPin, Mail, MessageCircle, Code } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0f172a] text-white border-t border-slate-800 pt-16 pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#1e3a8a] rounded-xl flex items-center justify-center text-white border border-slate-700">
                <BookOpenCheck className="w-5 h-5 text-amber-400" />
              </div>
              <span className="font-bold text-lg text-white">Portal Literasi Bone Bolango</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Layanan portal informasi perbukuan, koleksi digital, dan literasi publik resmi di bawah naungan Pemerintah Kabupaten Bone Bolango, Provinsi Gorontalo.
            </p>
            <div className="space-y-2 pt-2 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>Jl. Nani Wartabone, Kompleks Perkantoran Suwawa, Kab. Bone Bolango, Gorontalo 96511</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>perpustakaan@bonebolangokab.go.id</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Tautan Cepat</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><button onClick={() => { onNavigate('beranda'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">Beranda Utama</button></li>
              <li><button onClick={() => { onNavigate('katalog'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">Katalog Buku Fisik</button></li>
              <li><button onClick={() => { onNavigate('ebook'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">Perpustakaan Digital</button></li>
              <li><button onClick={() => { onNavigate('berita'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">Berita & Kegiatan</button></li>
              <li><button onClick={() => { onNavigate('tentang'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">Profil Perpustakaan</button></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Jam Operasional Layanan</h4>
            <div className="bg-[#1e293b] p-3.5 rounded-xl border border-slate-700/80 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Senin - Kamis:</span>
                <span className="font-semibold text-white">08.00 - 16.00 WITA</span>
              </div>
              <div className="flex justify-between text-slate-300 border-t border-slate-700/60 pt-2">
                <span>Jumat:</span>
                <span className="font-semibold text-white">08.00 - 15.00 WITA</span>
              </div>
              <div className="flex justify-between text-amber-400 border-t border-slate-700/60 pt-2 font-medium">
                <span>Sabtu - Minggu:</span>
                <span>Tutup (Akses Online 24/7)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Layanan Bantuan & WhatsApp</h4>
            <p className="text-xs text-slate-400">Butuh bantuan pencarian buku atau informasi pendaftaran anggota?</p>
            <a href="https://wa.me/6281234567890?text=Halo%20Admin%20Portal%20Literasi" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-md">
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Petugas (WhatsApp)</span>
            </a>
          </div>

        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Pemerintah Kabupaten Bone Bolango. Hak Cipta Dilindungi.</p>
          <div className="flex items-center gap-2 bg-[#1e293b] border border-slate-700 px-3 py-1.5 rounded-lg text-slate-300">
            <Code className="w-3.5 h-3.5 text-amber-400" />
            <span>Dikembangkan untuk Program Magang Portal Literasi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}