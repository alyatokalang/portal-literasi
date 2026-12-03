import React, { useState, useEffect } from 'react';
import { 
  UserCheck, Users, FileText, Settings, Plus, 
  CheckCircle, XCircle, Edit, Trash2, Key, AlertTriangle, Info,
  RefreshCw, MessageCircle, X
} from 'lucide-react';
import { useWebSettings } from '../context/WebSettingsContext';
import { supabase } from '../supabase';

interface PanelAdminProps {
  activeMenu?: string;
  user?: { name: string; role: 'admin' | 'petugas' | 'kontributor' };
}

type ModalConfig = {
  isOpen: boolean;
  type: 'alert' | 'confirm';
  title: string;
  message: string;
  waLink?: string;
  onConfirm?: () => void;
};

export default function PanelAdmin({ activeMenu = 'persetujuan' }: PanelAdminProps) {
  const [akunTab, setAkunTab] = useState<'petugas' | 'kontributor'>('petugas');
  const { settings, updateSettings } = useWebSettings();
  const [isLoading, setIsLoading] = useState(false);

  // State Form Pengaturan Web
  const [siteName, setSiteName] = useState(settings.siteName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [email, setEmail] = useState(settings.email);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [runningText, setRunningText] = useState(settings.runningText);

  // State Modal Custom
  const [modal, setModal] = useState<ModalConfig>({
    isOpen: false,
    type: 'alert',
    title: '',
    message: ''
  });

  // State Modal Tambah Petugas Baru
  const [isAddPetugasOpen, setIsAddPetugasOpen] = useState(false);
  const [newPetugas, setNewPetugas] = useState({
    nama: '',
    username: '',
    password: '',
    email: '',
    wa: ''
  });

  // State Data Aktual dari Supabase
  const [dataPersetujuan, setDataPersetujuan] = useState<any[]>([]);
  const [dataUsers, setDataUsers] = useState<any[]>([]);
  const [dataBerita, setDataBerita] = useState([
    { id: 1, judul: 'Kegiatan Literasi Digital di Desa Molutabu', tanggal: '12 Okt 2026', status: 'Publikasi' },
    { id: 2, judul: 'Pelatihan Jurnalistik: Teknik Wawancara', tanggal: '10 Okt 2026', status: 'Draft' },
  ]);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const { data: pengajuan } = await supabase
        .from('pengajuan_kontributor')
        .select('*')
        .eq('status', 'Pending')
        .order('id', { ascending: false });
      if (pengajuan) setDataPersetujuan(pengajuan);

      const { data: users } = await supabase
        .from('users_cms')
        .select('*')
        .order('id', { ascending: false });
      if (users) setDataUsers(users);
    } catch (err) {
      console.error('Error fetch admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeMenu]);

  const showModal = (config: Omit<ModalConfig, 'isOpen'>) => {
    setModal({ ...config, isOpen: true });
  };
  const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

  // Helper format nomor WA ke 62...
  const formatWaNumber = (wa: string) => {
    const clean = wa.replace(/\D/g, '');
    if (clean.startsWith('0')) return '62' + clean.slice(1);
    return clean;
  };

  // --- AKSI PERSETUJUAN KONTRIBUTOR (SIMPAN KE SUPABASE) ---
  const aksiSetujuiKontributor = (item: any) => {
    showModal({
      type: 'confirm',
      title: 'Setujui & Buat Akun Kontributor',
      message: `Setujui pengajuan dari ${item.nama}? Sistem akan membuat username & password otomatis di database.`,
      onConfirm: async () => {
        const baseName = item.nama.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'penulis';
        const randomNum = Math.floor(100 + Math.random() * 900);
        const generatedUsername = `knt_${baseName}${randomNum}`;
        const generatedPassword = `Pass${Math.floor(1000 + Math.random() * 9000)}`;

        // 1. Buat akun di users_cms
        const { error: insertErr } = await supabase.from('users_cms').insert([
          {
            username: generatedUsername,
            password: generatedPassword,
            nama: item.nama,
            email: item.email,
            wa: item.wa,
            role: 'kontributor',
            status: 'Aktif'
          }
        ]);

        if (insertErr) {
          showModal({ type: 'alert', title: 'Gagal Membuat Akun', message: insertErr.message });
          return;
        }

        // 2. Tandai pengajuan sudah disetujui
        await supabase
          .from('pengajuan_kontributor')
          .update({ status: 'Disetujui' })
          .eq('id', item.id);

        fetchAdminData();

        const pesanWa = `Halo *${item.nama}*, permohonan akun Kontributor Anda di *${settings.siteName}* telah DISETUJUI.\n\nBerikut kredensial login Anda:\n• Peran: Kontributor\n• Username: *${generatedUsername}*\n• Password: *${generatedPassword}*\n\nSilakan login melalui portal untuk mulai menerbitkan karya.`;
        const waUrl = `https://wa.me/${formatWaNumber(item.wa)}?text=${encodeURIComponent(pesanWa)}`;

        setTimeout(() => {
          showModal({
            type: 'alert',
            title: 'Akun Kontributor Aktif!',
            message: `Username: ${generatedUsername} | Password: ${generatedPassword}. Klik tombol di bawah untuk langsung mengirim akun ke WhatsApp ${item.nama}.`,
            waLink: waUrl
          });
        }, 250);
      }
    });
  };

  const aksiTolakKontributor = (id: number) => {
    showModal({
      type: 'confirm',
      title: 'Tolak Pengajuan',
      message: 'Apakah Anda yakin ingin menolak pengajuan ini?',
      onConfirm: async () => {
        await supabase.from('pengajuan_kontributor').update({ status: 'Ditolak' }).eq('id', id);
        fetchAdminData();
      }
    });
  };

  // --- AKSI TAMBAH PETUGAS BARU (SIMPAN KE SUPABASE) ---
  const handleCreatePetugas = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('users_cms').insert([
      {
        nama: newPetugas.nama.trim(),
        username: newPetugas.username.trim(),
        password: newPetugas.password.trim(),
        email: newPetugas.email.trim(),
        wa: newPetugas.wa.trim(),
        role: 'petugas',
        status: 'Aktif'
      }
    ]);

    if (error) {
      showModal({ type: 'alert', title: 'Gagal Menambah Petugas', message: error.message });
    } else {
      setIsAddPetugasOpen(false);
      setNewPetugas({ nama: '', username: '', password: '', email: '', wa: '' });
      fetchAdminData();
      showModal({
        type: 'alert',
        title: 'Petugas Berhasil Ditambahkan',
        message: `Akun petugas "${newPetugas.nama}" telah tersimpan di database dan langsung bisa digunakan untuk login.`
      });
    }
  };

  const aksiResetPassword = (item: any) => {
    showModal({
      type: 'confirm',
      title: 'Reset Password Akun',
      message: `Buat password baru secara acak untuk akun ${item.username}?`,
      onConfirm: async () => {
        const newPass = `Reset${Math.floor(1000 + Math.random() * 9000)}`;
        const { error } = await supabase
          .from('users_cms')
          .update({ password: newPass })
          .eq('id', item.id);

        if (error) {
          showModal({ type: 'alert', title: 'Gagal Reset', message: error.message });
          return;
        }

        const waUrl = item.wa && item.wa !== '-' 
          ? `https://wa.me/${formatWaNumber(item.wa)}?text=${encodeURIComponent(`Halo ${item.nama}, password akun *${item.username}* Anda telah direset menjadi: *${newPass}*`)}`
          : undefined;

        setTimeout(() => {
          showModal({
            type: 'alert',
            title: 'Password Berhasil Direset',
            message: `Password baru untuk ${item.username} adalah: ${newPass}`,
            waLink: waUrl
          });
        }, 250);
      }
    });
  };

  const aksiHapusAkun = (id: number) => {
    showModal({
      type: 'confirm',
      title: 'Hapus Akun',
      message: 'Yakin ingin menghapus akun ini secara permanen dari database?',
      onConfirm: async () => {
        await supabase.from('users_cms').delete().eq('id', id);
        fetchAdminData();
      }
    });
  };

  const aksiHapusBerita = (id: number) => {
    showModal({
      type: 'confirm',
      title: 'Hapus Berita',
      message: 'Yakin ingin menghapus berita ini secara permanen?',
      onConfirm: () => {
        setDataBerita(prev => prev.filter(item => item.id !== id));
      }
    });
  };

  const aksiSimpanPengaturan = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      siteName,
      tagline,
      email,
      whatsapp,
      runningText
    });
    showModal({
      type: 'alert',
      title: 'Tersimpan',
      message: 'Pengaturan website berhasil disimpan dan diperbarui ke halaman publik!'
    });
  };

  const CustomModal = () => {
    if (!modal.isOpen) return null;

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              {modal.type === 'alert' && <Info className="w-6 h-6 text-blue-500" />}
              {modal.type === 'confirm' && <AlertTriangle className="w-6 h-6 text-amber-500" />}
              <h3 className="text-lg font-bold text-slate-900">{modal.title}</h3>
            </div>
            
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">{modal.message}</p>

            <div className="flex flex-wrap justify-end gap-2.5">
              {modal.waLink && (
                <a
                  href={modal.waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Kirim Akun ke WhatsApp
                </a>
              )}
              {modal.type !== 'alert' && (
                <button 
                  onClick={closeModal}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
              )}
              <button 
                onClick={() => {
                  closeModal();
                  if (modal.onConfirm) modal.onConfirm();
                }}
                className={`px-4 py-2 text-xs font-bold text-white rounded-lg transition-colors cursor-pointer ${
                  modal.type === 'confirm' && modal.title.includes('Hapus') 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {modal.type === 'alert' ? 'Tutup' : 'Konfirmasi'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const filteredUsers = dataUsers.filter(u => u.role === akunTab);

  return (
    <div className="max-w-6xl mx-auto">
      <CustomModal />

      {/* MODAL TAMBAH PETUGAS BARU */}
      {isAddPetugasOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button onClick={() => setIsAddPetugasOpen(false)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">Buat Akun Petugas Baru</h3>
            <p className="text-xs text-slate-500 mb-4">Akun akan langsung aktif dan dapat digunakan petugas untuk login.</p>

            <form onSubmit={handleCreatePetugas} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Petugas *</label>
                <input
                  type="text"
                  required
                  value={newPetugas.nama}
                  onChange={(e) => setNewPetugas({ ...newPetugas, nama: e.target.value })}
                  placeholder="Contoh: Siti Rahmawati, S.I.Pust"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={newPetugas.username}
                    onChange={(e) => setNewPetugas({ ...newPetugas, username: e.target.value })}
                    placeholder="petugas_siti"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password Awal *</label>
                  <input
                    type="text"
                    required
                    value={newPetugas.password}
                    onChange={(e) => setNewPetugas({ ...newPetugas, password: e.target.value })}
                    placeholder="Min. 6 karakter"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={newPetugas.email}
                    onChange={(e) => setNewPetugas({ ...newPetugas, email: e.target.value })}
                    placeholder="petugas@domain.com"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp</label>
                  <input
                    type="text"
                    value={newPetugas.wa}
                    onChange={(e) => setNewPetugas({ ...newPetugas, wa: e.target.value })}
                    placeholder="081234567890"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl mt-2 cursor-pointer">
                Simpan & Aktifkan Akun Petugas
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 1. PERSETUJUAN PENDAFTAR */}
      {activeMenu === 'persetujuan' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-purple-600" /> Menunggu Persetujuan Kontributor
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Daftar pengajuan akun penulis dari form pendaftaran publik.</p>
            </div>
            <button onClick={fetchAdminData} className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer">
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Nama & Gelar</th>
                    <th className="px-6 py-4 font-semibold">Instansi / Bidang</th>
                    <th className="px-6 py-4 font-semibold">Kontak</th>
                    <th className="px-6 py-4 font-semibold">Alasan Pengajuan</th>
                    <th className="px-6 py-4 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {dataPersetujuan.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-xs">Tidak ada pengajuan baru yang menunggu persetujuan.</td></tr>
                  ) : (
                    dataPersetujuan.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-slate-900">{item.nama}</td>
                        <td className="px-6 py-4">{item.instansi}</td>
                        <td className="px-6 py-4">
                          <div className="text-xs">{item.email}</div>
                          <div className="text-xs text-slate-400">WA: {item.wa}</div>
                        </td>
                        <td className="px-6 py-4 max-w-xs text-xs">{item.alasan}</td>
                        <td className="px-6 py-4 flex items-center justify-center gap-2">
                          <button onClick={() => aksiSetujuiKontributor(item)} className="p-2 text-green-600 hover:bg-green-100 rounded-lg cursor-pointer" title="Setujui & Buat Akun">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button onClick={() => aksiTolakKontributor(item.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg cursor-pointer" title="Tolak">
                            <XCircle className="w-5 h-5" />
                          </button>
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

      {/* 2. MANAJEMEN AKUN */}
      {(activeMenu === 'akun' || activeMenu === 'manajemen-akun') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" /> Manajemen Akun Sistem
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Kelola akun Petugas Perpustakaan dan Kontributor aktif di database.</p>
            </div>
            {akunTab === 'petugas' && (
              <button onClick={() => setIsAddPetugasOpen(true)} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-purple-700 cursor-pointer">
                <Plus className="w-4 h-4" /> Tambah Petugas Baru
              </button>
            )}
          </div>
          
          <div className="flex space-x-1 bg-slate-200/70 p-1 rounded-lg w-max">
            <button 
              onClick={() => setAkunTab('petugas')}
              className={`px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${akunTab === 'petugas' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Akun Petugas ({dataUsers.filter(u => u.role === 'petugas').length})
            </button>
            <button 
              onClick={() => setAkunTab('kontributor')}
              className={`px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${akunTab === 'kontributor' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Akun Kontributor ({dataUsers.filter(u => u.role === 'kontributor').length})
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Username</th>
                    <th className="px-6 py-4 font-semibold">Nama Lengkap</th>
                    <th className="px-6 py-4 font-semibold">Kontak</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                     <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-xs">Belum ada akun {akunTab} terdaftar di database.</td></tr>
                  ) : (
                    filteredUsers.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-slate-900 font-mono text-xs">{item.username}</td>
                        <td className="px-6 py-4 font-semibold">{item.nama}</td>
                        <td className="px-6 py-4">
                          <div className="text-xs">{item.email || '-'}</div>
                          <div className="text-xs text-slate-400">WA: {item.wa || '-'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">{item.status}</span>
                        </td>
                        <td className="px-6 py-4 flex items-center justify-center gap-2">
                          <button onClick={() => aksiResetPassword(item)} className="p-2 text-amber-600 hover:bg-amber-100 rounded-lg cursor-pointer" title="Reset Password">
                            <Key className="w-4 h-4" />
                          </button>
                          <button onClick={() => aksiHapusAkun(item.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg cursor-pointer" title="Hapus Akun">
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* 3. KELOLA BERITA & ARTIKEL */}
      {activeMenu === 'berita' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" /> Kelola Berita & Artikel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Publikasikan kabar kegiatan dan pengumuman resmi perpustakaan.</p>
            </div>
            <button onClick={() => showModal({type:'alert', title:'Info', message:'Form tulis berita dapat dihubungkan ke tabel berita Supabase.'})} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-purple-700 cursor-pointer">
              <Plus className="w-4 h-4" /> Tulis Baru
            </button>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold">Judul Artikel</th>
                  <th className="px-6 py-4 font-semibold">Tanggal</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {dataBerita.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.judul}</td>
                    <td className="px-6 py-4">{item.tanggal}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.status === 'Publikasi' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-center gap-2">
                      <button onClick={() => showModal({type:'alert', title:'Edit Berita', message:`Mengedit berita: ${item.judul}`})} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => aksiHapusBerita(item.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. PENGATURAN WEB */}
      {activeMenu === 'pengaturan' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Settings className="w-5 h-5 text-purple-600" /> Pengaturan Website Publik
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Perubahan pada form ini akan langsung memperbarui informasi di halaman depan portal.</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm max-w-2xl">
            <form onSubmit={aksiSimpanPengaturan} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Website / Instansi</label>
                <input 
                  type="text" 
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-purple-500 focus:border-purple-500" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Teks Pengumuman Beranda (Headline)</label>
                <input 
                  type="text" 
                  value={runningText}
                  onChange={(e) => setRunningText(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-purple-500 focus:border-purple-500" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tagline / Deskripsi Singkat</label>
                <textarea 
                  rows={3} 
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-purple-500 focus:border-purple-500" 
                  required
                ></textarea>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Kontak</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-purple-500 focus:border-purple-500" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp CS</label>
                  <input 
                    type="text" 
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-purple-500 focus:border-purple-500" 
                    required 
                  />
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" className="bg-purple-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors cursor-pointer">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}