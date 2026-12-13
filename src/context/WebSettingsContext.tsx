import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../supabase';

export interface NewsItem {
  id: number;
  judul: string;
  ringkasan: string;
  konten?: string;
  gambar?: string;
  tanggal: string;
  status: 'Publikasi' | 'Draft';
}

export const defaultSettings = {
  siteName: 'Dinas Perpustakaan & Kearsipan',
  districtName: 'Kabupaten Bone Bolango',
  tagline: 'Mewujudkan Masyarakat Bone Bolango yang Cerdas, Literat, dan Berdaya Saing',
  address: 'Jl. Nani Wartabone, Kompleks Perkantoran Pemda, Kab. Bone Bolango',
  email: 'perpustakaan@bonebolangokab.go.id',
  phone: '(0435) 821-234',
  whatsapp: '081234567890',
  themeColor: '#1e3a8a',
  heroBannerUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1200',
  runningText: 'Selamat datang di Portal Resmi Perpustakaan Daerah Kabupaten Bone Bolango. Akses ratusan E-Book gratis sekarang!',
  jamSeninKamis: '08.00 – 16.00 WITA',
  jamJumat: '08.00 – 15.00 WITA',
  jamSabtuMinggu: 'Tutup (Akses Online 24/7)',
  isMaintenanceMode: false,
  allowKontributorReg: true,
  showRunningText: true,
};

export const defaultNews: NewsItem[] = [
  {
    id: 1,
    judul: 'Peresmian Pojok Baca Digital di Suwawa',
    tanggal: '12 Oktober 2026',
    gambar: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=800&q=80',
    ringkasan: 'Dinas Perpustakaan Bone Bolango meresmikan pojok baca digital baru untuk mempermudah akses literasi masyarakat hingga ke pelosok desa.',
    konten: 'Dinas Perpustakaan dan Kearsipan Kabupaten Bone Bolango secara resmi membuka Pojok Baca Digital (POCADI) di kawasan Suwawa. Fasilitas ini dilengkapi dengan tablet, komputer, dan akses internet gratis untuk menjangkau pemustaka dari kalangan pelajar hingga masyarakat umum.',
    status: 'Publikasi'
  },
  {
    id: 2,
    judul: 'Program Magang Portal Literasi 2026 Dimulai',
    tanggal: '28 Oktober 2026',
    gambar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    ringkasan: 'Mahasiswa dari berbagai universitas turut serta dalam pengembangan sistem portal literasi terpadu berbasis web.',
    konten: 'Program magang yang melibatkan talenta-talenta muda dari berbagai perguruan tinggi resmi dimulai. Para peserta magang difokuskan pada pengembangan UI/UX dan integrasi sistem database perpustakaan menggunakan teknologi terkini.',
    status: 'Publikasi'
  },
  {
    id: 3,
    judul: 'Bazar Buku Murah Akhir Tahun di Kantor Dinas',
    tanggal: '01 November 2026',
    gambar: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80',
    ringkasan: 'Ratusan buku fisik dijual dengan harga terjangkau di pelataran kantor Dinas Perpustakaan Bone Bolango.',
    konten: 'Menjelang akhir tahun, Dinas Perpustakaan Bone Bolango menggelar bazar buku murah selama satu minggu penuh. Berbagai genre buku mulai dari fiksi, buku pelajaran, hingga buku sejarah lokal tersedia di sini.',
    status: 'Publikasi'
  }
];

const WebSettingsContext = createContext({
  settings: defaultSettings,
  updateSettings: (_newSettings: Partial<typeof defaultSettings>) => {},
  newsList: defaultNews,
  updateNewsList: (_newNews: NewsItem[]) => {},
  refreshPublicContent: async () => {},
});

export const WebSettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('portal_web_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [newsList, setNewsList] = useState<NewsItem[]>(() => {
    try {
      const saved = localStorage.getItem('portal_web_news');
      return saved ? JSON.parse(saved) : defaultNews;
    } catch {
      return defaultNews;
    }
  });

  const refreshPublicContent = async () => {
    try {
      // 1. Sinkronisasi Pengaturan Website dari Supabase
      const { data: dbSettings } = await supabase
        .from('web_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (dbSettings) {
        const mappedSettings = {
          siteName: dbSettings.site_name || defaultSettings.siteName,
          districtName: dbSettings.district_name || defaultSettings.districtName,
          tagline: dbSettings.tagline || defaultSettings.tagline,
          address: dbSettings.address || defaultSettings.address,
          email: dbSettings.email || defaultSettings.email,
          phone: dbSettings.phone || defaultSettings.phone,
          whatsapp: dbSettings.whatsapp || defaultSettings.whatsapp,
          themeColor: dbSettings.theme_color || defaultSettings.themeColor,
          heroBannerUrl: dbSettings.hero_banner_url || defaultSettings.heroBannerUrl,
          runningText: dbSettings.show_running_text === false ? '' : (dbSettings.running_text ?? defaultSettings.runningText),
          jamSeninKamis: dbSettings.jam_senin_kamis || defaultSettings.jamSeninKamis,
          jamJumat: dbSettings.jam_jumat || defaultSettings.jamJumat,
          jamSabtuMinggu: dbSettings.jam_sabtu_minggu || defaultSettings.jamSabtuMinggu,
          isMaintenanceMode: Boolean(dbSettings.is_maintenance_mode),
          allowKontributorReg: dbSettings.allow_kontributor_reg ?? true,
          showRunningText: dbSettings.show_running_text ?? true,
        };
        setSettings(mappedSettings);
        try {
          localStorage.setItem('portal_web_settings', JSON.stringify(mappedSettings));
        } catch {}
      }

      // 2. Sinkronisasi Berita dari Supabase
      const { data: dbNews } = await supabase
        .from('berita')
        .select('*')
        .order('id', { ascending: false });

      if (dbNews && dbNews.length > 0) {
        const mappedNews: NewsItem[] = dbNews.map((n: any) => ({
          id: n.id,
          judul: n.judul,
          ringkasan: n.ringkasan || '',
          konten: n.konten || n.ringkasan || '',
          gambar: n.gambar || 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80',
          tanggal: n.tanggal,
          status: n.status === 'Draft' ? 'Draft' : 'Publikasi',
        }));
        setNewsList(mappedNews);
        try {
          localStorage.setItem('portal_web_news', JSON.stringify(mappedNews));
        } catch {}
      }
    } catch (err) {
      console.error('Gagal menyinkronkan pengaturan & berita dari Supabase:', err);
    }
  };

  useEffect(() => {
    refreshPublicContent();
  }, []);

  const updateSettings = (newSettings: Partial<typeof defaultSettings>) => {
    setSettings((prev: typeof defaultSettings) => {
      const merged = { ...prev, ...newSettings };
      try {
        localStorage.setItem('portal_web_settings', JSON.stringify(merged));
      } catch {}
      return merged;
    });
  };

  const updateNewsList = (newNews: NewsItem[]) => {
    setNewsList(newNews);
    try {
      localStorage.setItem('portal_web_news', JSON.stringify(newNews));
    } catch {}
  };

  return (
    <WebSettingsContext.Provider value={{ settings, updateSettings, newsList, updateNewsList, refreshPublicContent }}>
      {children}
    </WebSettingsContext.Provider>
  );
};

export const useWebSettings = () => useContext(WebSettingsContext);