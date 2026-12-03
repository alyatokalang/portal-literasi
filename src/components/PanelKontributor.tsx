import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Upload, FileText, Settings, CheckCircle,
  Clock, XCircle, BookOpen, Eye, Trash2, Send, AlertCircle,
  Sparkles, DollarSign, Phone, Image as ImageIcon, Link as LinkIcon, RefreshCw
} from 'lucide-react';
import { supabase } from '../supabase';

interface PanelKontributorProps {
  activeMenu: string;
  user: { name: string; role: 'admin' | 'petugas' | 'kontributor'; username?: string };
}

export default function PanelKontributor({ activeMenu, user }: PanelKontributorProps) {
  const [karyaList, setKaryaList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('semua');

  // State Form Ajukan E-Book Baru
  const [formKarya, setFormKarya] = useState({
    judul: '',
    kategori: 'E-Book',
    halaman: '60',
    deskripsi: '',
    coverUrl: '',
    fileUrl: '',
    isPaid: false,
    harga: '',
    noWa: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // State Profil Kontributor
  const [profilForm, setProfilForm] = useState({
    nama: user.name,
    instansi: 'Kontributor Literasi Bone Bolango',
    wa: '081234567890',
    bio: 'Penulis dan pegiat literasi daerah Kabupaten Bone Bolango.'
  });
  const [profilSaved, setProfilSaved] = useState(false);

  const fetchMyKarya = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('ebook')
        .select('*')
        .eq('pengunggah', user.name)
        .order('id', { ascending: false });

      if (!error && data) {
        setKaryaList(data);
      }
    } catch (err) {
      console.error('Gagal mengambil daftar karya:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyKarya();
  }, [activeMenu, user.name]);

  // Upload file ke Supabase Storage (opsional jika bucket 'ebooks' tersedia, atau fallback URL)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'coverUrl' | 'fileUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const folder = field === 'coverUrl' ? 'covers' : 'pdfs';

    const { error: uploadError } = await supabase.storage
      .from('ebooks')
      .upload(`${folder}/${fileName}`, file);

    if (uploadError) {
      alert('Info: Storage bucket belum dikonfigurasi, silakan tempelkan tautan Google Drive / URL langsung pada kolom input.');
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from('ebooks')
      .getPublicUrl(`${folder}/${fileName}`);

    if (publicUrlData?.publicUrl) {
      setFormKarya((prev) => ({ ...prev, [field]: publicUrlData.publicUrl }));
    }
  };

  const handleAjukanKarya = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    setIsSubmitting(true);

    const payload = {
      judul: formKarya.judul.trim(),
      penulis: user.name,
      pengunggah: user.name,
      kategori: formKarya.kategori,
      halaman: Number(formKarya.halaman) || 50,
      deskripsi: formKarya.deskripsi.trim(),
      cover_url: formKarya.coverUrl.trim() || null,
      file_url: formKarya.fileUrl.trim() || null,
      is_paid: formKarya.isPaid,
      harga: formKarya.isPaid ? Number(formKarya.harga) || 0 : 0,
      no_wa: formKarya.noWa.trim() || profilForm.wa,
      status: 'Pending'
    };

    const { error } = await supabase.from('ebook').insert([payload]);
    setIsSubmitting(false);

    if (error) {
      setSubmitMessage({ type: 'error', text: 'Gagal mengajukan karya: ' + error.message });
    } else {
      setSubmitMessage({
        type: 'success',
        text: 'Karya berhasil diajukan! Naskah Anda kini masuk ke antrean Moderasi Petugas Perpustakaan.'
      });
      setFormKarya({
        judul: '',
        kategori: 'E-Book',
        halaman: '60',
        deskripsi: '',
        coverUrl: '',
        fileUrl: '',
        isPaid: false,
        harga: '',
        noWa: ''
      });
      fetchMyKarya();
    }
  };

  const handleHapusKarya = async (id: number) => {
    if (!window.confirm('Yakin ingin membatalkan dan menghapus pengajuan karya ini?')) return;
    await supabase.from('ebook').delete().eq('id', id);
    fetchMyKarya();
  };

  const totalDisetujui = karyaList.filter((k) => k.status === 'Disetujui').length;
  const totalPending = karyaList.filter((k) => k.status === 'Pending').length;
  const totalDitolak = karyaList.filter((k) => k.status === 'Ditolak').length;

  const filteredKarya = karyaList.filter((k) =>
    filterStatus === 'semua' ? true : k.status?.toLowerCase() === filterStatus.toLowerCase()
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* 1. RINGKASAN (OVERVIEW) */}
      {activeMenu === 'overview-kontributor' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-900 to-blue-950 rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Portal Kontributor Literasi
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold">Selamat Datang, {user.name}</h2>
              <p className="text-xs text-slate-300 mt-1">
                Publikasikan karya tulis, modul, atau arsip kebudayaan daerah untuk dibaca masyarakat luas.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-3 text-xs shrink-0">
              <p className="text-slate-300">Status Akun</p>
              <p className="font-extrabold text-emerald-400 text-sm mt-0.5">Kontributor Terverifikasi</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Karya Terpublikasi</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{totalDisetujui}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Menunggu Moderasi</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">{totalPending}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Perlu Revisi / Ditolak</p>
                <p className="text-2xl font-extrabold text-rose-600 mt-1">{totalDitolak}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-sm font-extrabold text-slate-900 mb-4">Riwayat Pengajuan Terbaru</h3>
            {karyaList.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                Belum ada karya yang diajukan. Pilih menu <strong>Ajukan E-Book Baru</strong> di sebelah kiri untuk mulai menerbitkan karya.
              </div>
            ) : (
              <div className="space-y-3">
                {karyaList.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.judul}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Kategori: {item.kategori} • {item.is_paid ? `Berbayar (Rp ${Number(item.harga).toLocaleString('id-ID')})` : 'Gratis untuk Umum'}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      item.status === 'Disetujui'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.status === 'Ditolak'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. AJUKAN E-BOOK BARU */}
      {activeMenu === 'ajukan' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-600" /> Ajukan E-Book / Karya Baru
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lengkapi detail naskah di bawah ini. Karya akan diverifikasi oleh Petugas Perpustakaan sebelum tayang di Katalog Publik.
            </p>
          </div>

          {submitMessage && (
            <div className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              submitMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitMessage.text}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-3xl">
            <form onSubmit={handleAjukanKarya} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Buku / Karya Tulis *</label>
                <input
                  type="text"
                  required
                  value={formKarya.judul}
                  onChange={(e) => setFormKarya({ ...formKarya, judul: e.target.value })}
                  placeholder="Contoh: Sejarah Perjuangan Masyarakat Suwawa"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori Koleksi *</label>
                  <select
                    value={formKarya.kategori}
                    onChange={(e) => setFormKarya({ ...formKarya, kategori: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-600"
                  >
                    <option value="E-Book">E-Book Umum / Pendidikan</option>
                    <option value="Lokal">Karya Lokal / Budaya Daerah</option>
                    <option value="Jurnal">Modul / Jurnal Penelitian</option>
                    <option value="Sastra">Sastra / Cerita Rakyat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah Halaman</label>
                  <input
                    type="number"
                    min={1}
                    value={formKarya.halaman}
                    onChange={(e) => setFormKarya({ ...formKarya, halaman: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sinopsis / Ringkasan Isi Karya *</label>
                <textarea
                  rows={4}
                  required
                  value={formKarya.deskripsi}
                  onChange={(e) => setFormKarya({ ...formKarya, deskripsi: e.target.value })}
                  placeholder="Tuliskan ringkasan materi, tujuan penulisan, dan manfaat buku bagi pembaca..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-blue-600" /> URL Sampul / Cover Buku
                  </label>
                  <input
                    type="url"
                    value={formKarya.coverUrl}
                    onChange={(e) => setFormKarya({ ...formKarya, coverUrl: e.target.value })}
                    placeholder="https://... (tautan gambar cover)"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'coverUrl')}
                    className="mt-1.5 text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <LinkIcon className="w-3.5 h-3.5 text-blue-600" /> Tautan / File PDF Naskah *
                  </label>
                  <input
                    type="url"
                    required
                    value={formKarya.fileUrl}
                    onChange={(e) => setFormKarya({ ...formKarya, fileUrl: e.target.value })}
                    placeholder="https://drive.google.com/... atau link PDF"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                  />
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileUpload(e, 'fileUrl')}
                    className="mt-1.5 text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
              </div>

              {/* OPSI LISENSI: GRATIS ATAU BERBAYAR */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-600" /> Model Akses Publikasi
                    </p>
                    <p className="text-[11px] text-slate-500">Pilih apakah E-Book dapat diunduh gratis atau berbayar langsung ke penulis.</p>
                  </div>
                  <select
                    value={formKarya.isPaid ? 'berbayar' : 'gratis'}
                    onChange={(e) => setFormKarya({ ...formKarya, isPaid: e.target.value === 'berbayar' })}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                  >
                    <option value="gratis">Gratis (Akses Terbuka)</option>
                    <option value="berbayar">Berbayar (Preview 3 Halaman)</option>
                  </select>
                </div>

                {formKarya.isPaid && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Harga Karya (Rp) *</label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={formKarya.harga}
                        onChange={(e) => setFormKarya({ ...formKarya, harga: e.target.value })}
                        placeholder="Contoh: 35000"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" /> No. WhatsApp Pemesanan *
                      </label>
                      <input
                        type="text"
                        required
                        value={formKarya.noWa}
                        onChange={(e) => setFormKarya({ ...formKarya, noWa: e.target.value })}
                        placeholder="6281234567890"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Mengirim Naskah...' : 'Kirim Pengajuan ke Moderasi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. DAFTAR KARYA SAYA */}
      {activeMenu === 'karya' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Daftar Karya Saya
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Pantau status verifikasi dan publikasi seluruh E-Book yang telah Anda ajukan.</p>
            </div>
            <button
              onClick={fetchMyKarya}
              className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 hover:bg-slate-50 w-max cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Segarkan Status
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {['semua', 'Pending', 'Disetujui', 'Ditolak'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  filterStatus === st
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st === 'semua' ? `Semua (${karyaList.length})` : st}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-bold">Judul Karya</th>
                    <th className="px-6 py-4 font-bold">Kategori</th>
                    <th className="px-6 py-4 font-bold">Lisensi / Harga</th>
                    <th className="px-6 py-4 font-bold">Status Moderasi</th>
                    <th className="px-6 py-4 font-bold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKarya.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                        Belum ada data karya pada kategori status ini.
                      </td>
                    </tr>
                  ) : (
                    filteredKarya.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900">{item.judul}</p>
                          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{item.deskripsi || '-'}</p>
                        </td>
                        <td className="px-6 py-4 font-medium">{item.kategori}</td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          {item.is_paid ? `Rp ${Number(item.harga).toLocaleString('id-ID')}` : 'Gratis'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            item.status === 'Disetujui'
                              ? 'bg-emerald-100 text-emerald-700'
                              : item.status === 'Ditolak'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 flex items-center justify-center gap-2">
                          {item.file_url && (
                            <a
                              href={item.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="Lihat File PDF"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                          )}
                          {item.status !== 'Disetujui' && (
                            <button
                              onClick={() => handleHapusKarya(item.id)}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="Hapus Pengajuan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. PROFIL & PENGATURAN */}
      {activeMenu === 'profil' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-600" /> Profil & Pengaturan Penulis
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Informasi profil ini ditampilkan pada detail karya E-Book Anda di katalog publik.</p>
          </div>

          {profilSaved && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold max-w-2xl">
              Profil kontributor berhasil diperbarui!
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setProfilSaved(true);
                setTimeout(() => setProfilSaved(false), 3000);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pena / Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profilForm.nama}
                  onChange={(e) => setProfilForm({ ...profilForm, nama: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instansi / Afiliasi</label>
                  <input
                    type="text"
                    value={profilForm.instansi}
                    onChange={(e) => setProfilForm({ ...profilForm, instansi: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp Default</label>
                  <input
                    type="text"
                    value={profilForm.wa}
                    onChange={(e) => setProfilForm({ ...profilForm, wa: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Biografi Singkat Penulis</label>
                <textarea
                  rows={3}
                  value={profilForm.bio}
                  onChange={(e) => setProfilForm({ ...profilForm, bio: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Simpan Profil
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}