import React, { createContext, useState, useContext } from 'react';

// Struktur data pengaturan web
export const defaultSettings = {
  siteName: 'Dinas Perpustakaan & Kearsipan',
  districtName: 'Kabupaten Bone Bolango',
  tagline: 'Mewujudkan Masyarakat Bone Bolango yang Cerdas, Literat, dan Berdaya Saing',
  address: 'Jl. Nani Wartabone, Kompleks Perkantoran Pemda, Kab. Bone Bolango',
  email: 'perpustakaan@bonebolangokab.go.id',
  phone: '(0435) 821-234',
  whatsapp: '0812-3456-7890',
  themeColor: 'navy',
  heroBannerUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1200',
  runningText: 'Selamat datang di Portal Resmi Perpustakaan Daerah Kabupaten Bone Bolango. Akses ratusan E-Book gratis sekarang!'
};

const WebSettingsContext = createContext({
  settings: defaultSettings,
  updateSettings: (newSettings: typeof defaultSettings) => {}
});

export const WebSettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState(defaultSettings);

  const updateSettings = (newSettings: typeof defaultSettings) => {
    setSettings(newSettings);
  };

  return (
    <WebSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </WebSettingsContext.Provider>
  );
};

export const useWebSettings = () => useContext(WebSettingsContext);