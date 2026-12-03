import { 
  Building2, Target, BookOpen, Users, 
  MapPin, Library, MonitorSmartphone, Truck,
  BookMarked
} from 'lucide-react';

export default function TentangKami() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans pb-20">
      
      {/* 1. HEADER & TAGLINE */}
      <section className="pt-12 pb-8 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-center text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <Building2 className="w-12 h-12 text-amber-400 mx-auto mb-4" />
              <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Dinas Perpustakaan & Kearsipan</h1>
              <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Mewujudkan Masyarakat Bone Bolango yang Cerdas, Literat, dan Berdaya Saing melalui akses informasi tanpa batas.
              </p>
            </div>
            {/* Background aksen dekoratif */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </section>

      {/* 2. SAMBUTAN & PROFIL KEPALA DINAS */}
      <section className="py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm flex flex-col md:flex-row gap-8 items-center">
            <div className="w-full md:w-1/3 flex justify-center">
              <div className="w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-slate-100 shadow-md">
                <img 
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400" 
                  alt="Kepala Dinas" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="w-full md:w-2/3 text-center md:text-left">
              <div className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold mb-4">Sambutan Kepala Dinas</div>
              <h2 className="text-2xl font-bold text-[#0f172a] mb-2">Mesalina Vivi Saputra, SE, M.Si</h2>
              <p className="text-slate-600 leading-relaxed italic mb-4">
                "Selamat datang di Portal Literasi Bone Bolango. Kami terus berkomitmen untuk menghadirkan bahan bacaan berkualitas dan layanan digital yang mudah diakses oleh seluruh lapisan masyarakat. Mari jadikan membaca sebagai budaya untuk membangun generasi Bone Bolango yang unggul dan berprestasi."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STATISTIK & PENCAPAIAN */}
      <section className="py-10 bg-slate-900 text-white mt-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-700">
            <div className="p-4">
              <div className="flex justify-center mb-3"><BookMarked className="w-8 h-8 text-amber-400" /></div>
              <h3 className="text-4xl font-extrabold mb-1">15.420+</h3>
              <p className="text-slate-400 text-sm font-medium">Total Koleksi Buku Fisik</p>
            </div>
            <div className="p-4">
              <div className="flex justify-center mb-3"><MonitorSmartphone className="w-8 h-8 text-blue-400" /></div>
              <h3 className="text-4xl font-extrabold mb-1">2.850+</h3>
              <p className="text-slate-400 text-sm font-medium">Koleksi E-Book Digital</p>
            </div>
            <div className="p-4">
              <div className="flex justify-center mb-3"><Users className="w-8 h-8 text-emerald-400" /></div>
              <h3 className="text-4xl font-extrabold mb-1">24.500+</h3>
              <p className="text-slate-400 text-sm font-medium">Pengunjung Tahunan</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VISI & MISI */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-amber-100 rounded-xl text-amber-600"><Target className="w-6 h-6"/></div>
              <h3 className="text-xl font-bold text-[#0f172a]">Visi Kami</h3>
            </div>
            <p className="text-slate-600 leading-relaxed font-medium">
              "Terwujudnya penyelenggaraan perpustakaan dan kearsipan yang inovatif, inklusif, dan berbasis digital untuk mendukung masyarakat Bone Bolango yang Cerdas, Literat, dan Berdaya Saing."
            </p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-100 rounded-xl text-blue-600"><Target className="w-6 h-6"/></div>
              <h3 className="text-xl font-bold text-[#0f172a]">Misi Kami</h3>
            </div>
            <ul className="space-y-3 text-slate-600 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold mt-0.5">•</span>
                <span>Meningkatkan akses dan kualitas layanan perpustakaan bagi seluruh lapisan masyarakat.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold mt-0.5">•</span>
                <span>Mengembangkan koleksi bahan bacaan cetak dan digital secara berkelanjutan.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold mt-0.5">•</span>
                <span>Membangun sinergi pengembangan literasi di tingkat kecamatan hingga desa.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold mt-0.5">•</span>
                <span>Melestarikan khazanah arsip dan sejarah lokal daerah.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. FASILITAS & LAYANAN UTAMA */}
      <section className="py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center text-[#0f172a] mb-10">Fasilitas & Layanan Utama</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <BookOpen className="w-10 h-10 text-amber-500 mx-auto mb-4" />
              <h4 className="font-bold text-slate-800 mb-2">Ruang Baca & Referensi</h4>
              <p className="text-xs text-slate-500">Area baca nyaman dengan koleksi buku fisik terlengkap dan ruang diskusi terbuka.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <MonitorSmartphone className="w-10 h-10 text-blue-500 mx-auto mb-4" />
              <h4 className="font-bold text-slate-800 mb-2">Pojok Baca Digital (POCADI)</h4>
              <p className="text-xs text-slate-500">Fasilitas komputer dan tablet dengan akses internet gratis untuk membaca e-book.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <Truck className="w-10 h-10 text-emerald-500 mx-auto mb-4" />
              <h4 className="font-bold text-slate-800 mb-2">Perpustakaan Keliling</h4>
              <p className="text-xs text-slate-500">Armada mobil yang rutin menjangkau sekolah dan desa-desa di pelosok Bone Bolango.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <Users className="w-10 h-10 text-purple-500 mx-auto mb-4" />
              <h4 className="font-bold text-slate-800 mb-2">Area Ramah Anak (Kids Corner)</h4>
              <p className="text-xs text-slate-500">Ruangan khusus anak dengan buku dongeng, permainan edukatif, dan area mewarnai.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. STRUKTUR ORGANISASI (Bentuk List Sederhana) */}
      <section className="py-12 bg-white border-y border-slate-200 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-[#0f172a] mb-8">Struktur Organisasi</h2>
          <div className="max-w-3xl mx-auto bg-slate-50 rounded-2xl p-6 border border-slate-200">
            <div className="mb-4 pb-4 border-b border-slate-300">
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Pimpinan</span>
              <span className="font-bold text-lg text-slate-800">Kepala Dinas Perpustakaan & Kearsipan</span>
            </div>
            <div className="mb-6 pb-4 border-b border-slate-300">
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Sekretariat</span>
              <span className="font-bold text-slate-800">Sekretaris Dinas</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="font-bold text-blue-700">Bidang Perpustakaan</span>
                <ul className="text-xs text-slate-600 mt-2 space-y-1">
                  <li>- Seksi Layanan & Otomasi</li>
                  <li>- Seksi Pengembangan Koleksi</li>
                </ul>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="font-bold text-amber-700">Bidang Kearsipan</span>
                <ul className="text-xs text-slate-600 mt-2 space-y-1">
                  <li>- Seksi Pengelolaan Arsip Dinamis</li>
                  <li>- Seksi Akuisisi & Preservasi Arsip</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LOKASI & DAFTAR UNIT PERPUSTAKAAN */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <div className="mb-8 border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-[#0f172a]">Lokasi & Daftar Unit Perpustakaan Daerah</h3>
              <p className="text-sm text-slate-500 mt-1">Jaringan perpustakaan pusat, kecamatan, hingga sudut baca desa di Kabupaten Bone Bolango.</p>
            </div>

            {/* Lokasi Pusat */}
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 mb-8">
              <div className="flex items-start gap-3">
                <MapPin className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg text-blue-900 mb-1">Perpustakaan Umum Daerah (Pusat)</h4>
                  <p className="text-blue-800/80 text-sm mb-2">Jl. Nani Wartabone, Kompleks Perkantoran Pemda, Suwawa, Kab. Bone Bolango, Gorontalo 96511.</p>
                  <p className="text-xs text-blue-700 font-medium">Menyediakan seluruh layanan utama, referensi lengkap, dan pusat digitalisasi data.</p>
                </div>
              </div>
            </div>

            {/* Grid Daftar Perpustakaan Cabang/Desa */}
            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Library className="w-5 h-5 text-slate-500" /> Unit Layanan Perpustakaan Lainnya
            </h4>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Perpustakaan Kec. Kabila</h5>
                <p className="text-xs text-slate-500">Layanan sirkulasi buku dasar & ruang baca warga.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Perpustakaan Kec. Tapa</h5>
                <p className="text-xs text-slate-500">Pojok literasi & buku referensi pendidikan.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Sudut Baca Desa Bongo</h5>
                <p className="text-xs text-slate-500">Buku bacaan ringan & majalah edukasi anak.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Sudut Baca Desa Toto Utara</h5>
                <p className="text-xs text-slate-500">Fokus pada literasi pertanian dan kewirausahaan.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Mobil Keliling (Rute Timur)</h5>
                <p className="text-xs text-slate-500">Beroperasi Selasa & Kamis di wilayah timur Bone Bolango.</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h5 className="font-bold text-slate-800 mb-1">Mobil Keliling (Rute Barat)</h5>
                <p className="text-xs text-slate-500">Beroperasi Senin & Rabu di wilayah barat Bone Bolango.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}