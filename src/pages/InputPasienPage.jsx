import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  IdentificationCard,
  FileText,
  WarningCircle,
  FloppyDiskBack,
  ArrowCounterClockwise,
  CalendarBlank,
  Buildings,
  Phone,
  MapPin,
  ClockAfternoon,
  Info,
  Camera,
  Trash,
  UploadSimple,
  User,
  CaretDown,
  Check
} from '@phosphor-icons/react';
import Sidebar from '../components/Sidebar';
import Toast from '../components/Toast';
import { usePatients } from '../context/PatientContext';
import { desaBuleleng, kecamatanList, getAllDesaBuleleng } from '../data/bulelengData';
import '../styles/design-system.css';
import '../styles/input-pasien.css';

const INSTANSI_RUJUKAN_LIST = [
  {
    name: 'Klinik Pratama BNNK Buleleng',
    kabupaten: 'Buleleng',
    defaultStatus: 'Rawat Jalan Klinik Pratama BNNK Buleleng',
  },
  {
    name: 'UPTD. Rumah Sakit Jiwa Provinsi Bali Cq. Poli Psikiatri Rumah Sakit Jiwa Provinsi Bali',
    kabupaten: 'Bangli',
    defaultStatus: 'Rawat Inap RSJ Bangli',
  },
  {
    name: 'Kepala Badan Narkotika Nasional Provinsi Bali Cq. Kepala Bidang Rehabilitasi',
    kabupaten: 'Denpasar',
    defaultStatus: 'Rawat Jalan BNNP Bali',
  },
  {
    name: 'Balai Besar Rehabilitasi BNN Lido, Bogor',
    kabupaten: 'Bogor',
    defaultStatus: 'Rawat Inap Balai Lido',
  },
  {
    name: 'Balai Rehabilitasi BNN Badoka, Makassar',
    kabupaten: 'Makassar',
    defaultStatus: 'Rawat Inap Balai Badoka',
  },
  {
    name: 'Balai Rehabilitasi BNN Tanah Merah, Samarinda',
    kabupaten: 'Samarinda',
    defaultStatus: 'Rawat Inap Balai Tanah Merah',
  },
  {
    name: 'Loka Rehabilitasi BNN Batam',
    kabupaten: 'Batam',
    defaultStatus: 'Rawat Inap Loka Batam',
  },
];

const PEKERJAAN_LIST = [
  'Tidak Bekerja',
  'Buruh',
  'Wiraswasta',
  'Swasta',
  'Petani / Pekebun',
  'Pedagang',
  'Pegawai Negeri Sipil (PNS)',
  'TNI / POLRI',
  'Pelajar / Mahasiswa',
  'Ibu Rumah Tangga',
  'Lainnya',
];

export default function InputPasienPage() {
  const navigate = useNavigate();
  const { patients, addPatient } = usePatients();

  // 1. Identitas Klien
  const [nik, setNik] = useState('');
  const [nama, setNama] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [umur, setUmur] = useState('-');
  const [gender, setGender] = useState('laki');
  const [telepon, setTelepon] = useState('');
  const [pekerjaan, setPekerjaan] = useState('Tidak Bekerja');
  const [kecamatan, setKecamatan] = useState('buleleng');
  const [desa, setDesa] = useState('Banyuasri');
  const [desaInput, setDesaInput] = useState('Banyuasri');
  const [isDesaOpen, setIsDesaOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const desaWrapperRef = useRef(null);
  const desaListRef = useRef(null);
  const [kabupatenAsal, setKabupatenAsal] = useState('Buleleng');
  const [alamat, setAlamat] = useState('');

  const todayStr = useMemo(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  // 2. Administrasi & Rujukan
  const [nomorSurat, setNomorSurat] = useState('');
  const [tglKedatanganDate, setTglKedatanganDate] = useState(todayStr);
  const [tahunRehab, setTahunRehab] = useState('2026');
  const [kepada, setKepada] = useState('Klinik Pratama BNNK Buleleng');
  const [kabupatenRujukan, setKabupatenRujukan] = useState('Buleleng');
  const [statusRawat, setStatusRawat] = useState('Rawat Jalan Klinik Pratama BNNK Buleleng');
  const [keterangan, setKeterangan] = useState('');

  // Validasi & Toast
  const [fieldErrors, setFieldErrors] = useState({});
  const [toastShow, setToastShow] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastIsError, setToastIsError] = useState(false);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'SIM-REHAB | Input Pasien Baru - BNNK Buleleng';
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg, isErr = false, duration = 3000) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    setToastIsError(isErr);
    setToastShow(true);
    toastTimerRef.current = setTimeout(() => setToastShow(false), duration);
  };

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const INPUT_RULES = {
    digits: { strip: /[^0-9]/g, allowKey: /[0-9]/ },
    letters: { strip: /[^a-zA-Z\s]/g, allowKey: /[a-zA-Z\s]/ },
    desa: { strip: /[^a-zA-Z\s-]/g, allowKey: /[a-zA-Z\s-]/ },
    address: { strip: /[^a-zA-Z0-9\s.,/-]/g, allowKey: /[a-zA-Z0-9\s.,/-]/ },
    letterNum: { strip: /[^a-zA-Z0-9\s./-]/g, allowKey: /[a-zA-Z0-9\s./-]/ },
    notes: { strip: /[^a-zA-Z0-9\s.,/():;!?'\"-]/g, allowKey: /[a-zA-Z0-9\s.,/():;!?'\"-]/ },
  };

  const guardKeyDown = (ruleKey) => (e) => {
    const rule = INPUT_RULES[ruleKey];
    if (
      rule &&
      e.key.length === 1 &&
      !rule.allowKey.test(e.key) &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
    }
  };

  const sanitizeInput = (value, ruleKey, maxLen) => {
    const rule = INPUT_RULES[ruleKey];
    let cleaned = String(value || '');
    if (rule) cleaned = cleaned.replace(rule.strip, '');
    if (maxLen) cleaned = cleaned.slice(0, maxLen);
    return cleaned;
  };

  const handleKepadaChange = (val) => {
    setKepada(val);
    const match = INSTANSI_RUJUKAN_LIST.find((item) => item.name === val);
    if (match) {
      setKabupatenRujukan(match.kabupaten);
      setStatusRawat(match.defaultStatus);
    }
  };

  // Deteksi Relapse
  const existingHistory = useMemo(() => {
    const trimmedNik = nik.trim();
    const trimmedNama = nama.trim().toLowerCase();

    if (!trimmedNik && !trimmedNama) return [];

    return patients.filter((p) => {
      const matchNik =
        trimmedNik.length >= 8 &&
        String(p.nik || '').trim() === trimmedNik;
      const matchNama =
        trimmedNama.length >= 3 &&
        String(p.nama || '').trim().toLowerCase() === trimmedNama;
      return matchNik || matchNama;
    });
  }, [patients, nik, nama]);

  const isRelapse = existingHistory.length > 0;

  // Hitung Umur Otomatis
  useEffect(() => {
    if (!tglLahir) {
      setUmur('-');
      return;
    }
    const birthDate = new Date(tglLahir);
    if (isNaN(birthDate.getTime())) {
      setUmur('-');
      return;
    }
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    setUmur(age >= 0 ? `${age} Tahun` : '-');
  }, [tglLahir]);

  // Handler klik di luar dropdown untuk menutup popover saran
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (desaWrapperRef.current && !desaWrapperRef.current.contains(e.target)) {
        setIsDesaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Master 148 Desa/Kelurahan Resmi Buleleng
  const allDesaList = useMemo(() => getAllDesaBuleleng(), []);

  // Filter saran Desa/Kelurahan berdasarkan kueri ketikan user (misal: "BAN")
  const filteredDesaSuggestions = useMemo(() => {
    const query = (desaInput || '').trim().toLowerCase();

    // Desa yang termasuk dalam kecamatan terpilih saat ini
    const currentKecDesa = (desaBuleleng[kecamatan] || []).map((name) => ({
      name,
      kecamatanKey: kecamatan,
      kecamatanLabel:
        kecamatanList.find((k) => k.val === kecamatan)?.label || kecamatan,
      isCurrentKec: true,
    }));

    if (!query) {
      return currentKecDesa;
    }

    // Desa di kecamatan terpilih yang mengandung kata kunci
    const inCurrentKec = currentKecDesa.filter((item) =>
      item.name.toLowerCase().includes(query)
    );

    // Desa di kecamatan lain se-Buleleng yang juga mengandung kata kunci
    const outsideKec = allDesaList
      .filter(
        (item) =>
          item.kecamatanKey !== kecamatan &&
          item.name.toLowerCase().includes(query)
      )
      .map((item) => ({ ...item, isCurrentKec: false }));

    return [...inCurrentKec, ...outsideKec];
  }, [desaInput, kecamatan, allDesaList]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredDesaSuggestions]);

  useEffect(() => {
    if (isDesaOpen && desaListRef.current) {
      const activeEl = desaListRef.current.children[highlightedIndex];
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isDesaOpen]);

  const handleDesaKeyDown = (e) => {
    if (!isDesaOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        setIsDesaOpen(true);
        e.preventDefault();
        return;
      }
      guardKeyDown('desa')(e);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredDesaSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredDesaSuggestions.length - 1
      );
    } else if (e.key === 'Enter') {
      if (filteredDesaSuggestions[highlightedIndex]) {
        e.preventDefault();
        const selected = filteredDesaSuggestions[highlightedIndex];
        setDesa(selected.name);
        setDesaInput(selected.name);
        clearFieldError('desaInput');
        if (selected.kecamatanKey !== kecamatan) {
          setKecamatan(selected.kecamatanKey);
          clearFieldError('kecamatan');
        }
        setIsDesaOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsDesaOpen(false);
    } else {
      guardKeyDown('desa')(e);
    }
  };

  const handleKecamatanChange = (newKec) => {
    setKecamatan(newKec);
    const currentList = desaBuleleng[newKec] || [];
    // Jika desa saat ini tidak ada di kecamatan baru, perbarui ke desa pertama
    if (!currentList.includes(desa)) {
      const firstDesa = currentList[0] || '';
      setDesa(firstDesa);
      setDesaInput(firstDesa);
    }
  };

  const handleResetForm = () => {
    setNik('');
    setNama('');
    setTglLahir('');
    setUmur('-');
    setGender('laki');
    setTelepon('');
    setPekerjaan('Tidak Bekerja');
    setKecamatan('buleleng');
    setDesa('Banyuasri');
    setDesaInput('Banyuasri');
    setIsDesaOpen(false);
    setKabupatenAsal('Buleleng');
    setAlamat('');
    setNomorSurat('');
    setTahunRehab('2026');
    setKepada('Klinik Pratama BNNK Buleleng');
    setKabupatenRujukan('Buleleng');
    setStatusRawat('Rawat Jalan Klinik Pratama BNNK Buleleng');
    setKeterangan('');
    setFieldErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const errors = {};
    const cleanNik = nik.trim();
    const cleanNama = nama.trim();
    const cleanTelepon = telepon.trim();
    const cleanDesa = (desaInput || '').trim();
    const cleanAlamat = alamat.trim();
    const cleanNomorSurat = nomorSurat.trim();
    const cleanKeterangan = keterangan.trim();

    if (!cleanNik) errors.nik = 'NIK wajib diisi (16 digit angka).';
    else if (!/^\d{16}$/.test(cleanNik)) errors.nik = 'NIK harus tepat 16 digit angka.';

    if (!cleanNama) errors.nama = 'Nama lengkap pasien wajib diisi.';
    else if (!/^[a-zA-Z\s]+$/.test(cleanNama) || cleanNama.replace(/\s+/g, '').length < 3) {
      errors.nama = 'Nama hanya boleh berisi huruf (minimal 3 huruf).';
    }

    if (!tglLahir || umur === '-') errors.tglLahir = 'Tanggal lahir wajib diisi.';
    else if (tglLahir > todayStr) errors.tglLahir = 'Tanggal lahir tidak boleh melebihi hari ini.';

    if (!gender) errors.gender = 'Jenis kelamin wajib dipilih.';

    if (!cleanTelepon) errors.telepon = 'Nomor telepon / WhatsApp wajib diisi.';
    else if (!/^\d{10,15}$/.test(cleanTelepon)) errors.telepon = 'Nomor telepon harus 10–15 digit angka.';

    if (!pekerjaan) errors.pekerjaan = 'Pekerjaan wajib dipilih.';
    if (!kecamatan) errors.kecamatan = 'Kecamatan wajib dipilih.';

    if (!cleanDesa) errors.desaInput = 'Desa / Kelurahan wajib diisi.';
    else if (!/^[a-zA-Z\s-]+$/.test(cleanDesa) || cleanDesa.replace(/[^a-zA-Z]/g, '').length < 3) {
      errors.desaInput = 'Nama desa hanya boleh berisi huruf (minimal 3 huruf).';
    }

    if (!cleanAlamat) errors.alamat = 'Alamat lengkap / dusun / banjar wajib diisi.';
    else if (!/[a-zA-Z]/.test(cleanAlamat) || cleanAlamat.length < 5) {
      errors.alamat = 'Alamat wajib diisi lengkap (minimal 5 karakter dengan huruf).';
    }

    if (!cleanNomorSurat) errors.nomorSurat = 'Nomor surat / register wajib diisi (isi - jika belum ada).';

    if (!tglKedatanganDate) errors.tglKedatanganDate = 'Tanggal kedatangan wajib diisi.';
    else if (tglKedatanganDate > todayStr) {
      errors.tglKedatanganDate = 'Tanggal kedatangan tidak boleh melebihi hari ini.';
    }

    if (!tahunRehab) errors.tahunRehab = 'Tahun program wajib dipilih.';
    if (!kepada) errors.kepada = 'Instansi tujuan rujukan wajib dipilih.';
    if (!statusRawat) errors.statusRawat = 'Status rawatan wajib dipilih.';

    if (!cleanKeterangan) errors.keterangan = 'Catatan asesmen / konseling awal wajib diisi.';
    else if (!/[a-zA-Z]/.test(cleanKeterangan) || cleanKeterangan.length < 5) {
      errors.keterangan = 'Catatan asesmen wajib diisi jelas (minimal 5 karakter dengan huruf).';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      const targetId = firstKey === 'tglKedatanganDate' ? 'tglKedatangan' : firstKey;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      showToast('Periksa kembali formulir: pastikan seluruh kolom terisi dengan format yang benar!', true, 3500);
      return;
    }

    setFieldErrors({});

    const kecLabel =
      kecamatanList.find((k) => k.val === kecamatan)?.label || kecamatan;
    const desaLabel = (desaInput || desa || '-').trim();

    let dateFormatted = tglKedatanganDate;
    if (tglKedatanganDate) {
      const parts = tglKedatanganDate.split('-');
      if (parts.length === 3) {
        dateFormatted = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    }

    let rawatType = 'Rawat Jalan\n(Klinik BNNK)';
    if (statusRawat.toLowerCase().includes('inap')) {
      const rujukanSingkat = kepada.includes('Lido')
        ? '(Balai Lido)'
        : kepada.includes('RSJ')
        ? '(RSJ Bangli)'
        : kepada.includes('Badoka')
        ? '(Balai Badoka)'
        : `(${kabupatenRujukan})`;
      rawatType = `Rawat Inap\n${rujukanSingkat}`;
    }

    const newPatientData = {
      nik: nik.trim(),
      nama: nama.trim().toUpperCase(),
      foto: null,
      tglLahir: tglLahir || '-',
      umur: umur !== '-' ? umur : '25 Tahun',
      gender: gender === 'laki' ? 'L' : 'P',
      jenisKelamin: gender === 'laki' ? 'L' : 'P',
      telepon: telepon.trim() || '-',
      pekerjaan: pekerjaan,
      kecamatan: kecLabel,
      desa: desaLabel,
      kabupatenAsal: kabupatenAsal,
      alamat: alamat.trim() || `${desaLabel}, Kec. ${kecLabel}`,
      nomorSurat: nomorSurat.trim() || '-',
      tglKedatangan: dateFormatted,
      tglKedatanganRaw: tglKedatanganDate,
      tahun: tahunRehab,
      kepada: kepada,
      tujuanRujukan: kepada,
      kabupaten: kabupatenRujukan,
      statusRawat: statusRawat,
      layananTeks: rawatType,
      statusProgres: 'ON GOING',
      rehabKe: isRelapse ? `Ke-${existingHistory.length + 1}` : 'Ke-1',
      keterangan: keterangan.trim() || 'Klien registrasi baru klinik',
    };

    addPatient(newPatientData);

    showToast(`Data klien <strong>${newPatientData.nama}</strong> berhasil disimpan ke SIM-REHAB.`, false, 1500);

    setTimeout(() => {
      navigate('/monitoring-pasien?status=ongoing');
    }, 1500);
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <header className="page-header">
          <div className="header-left">
            <h1 className="page-title">Input Pasien Baru</h1>
            <p className="page-subtitle">
              Formulir Registrasi, Rekam Medis &amp; Asesmen Klien BNNK Buleleng
            </p>
          </div>
          <div className="header-right">
            <span className="date-badge">
              <CalendarBlank size={15} weight="bold" />
              <span>Tahun Program: {tahunRehab}</span>
            </span>
          </div>
        </header>

        <div className="form-page-content">
          {/* Relapse Alert Notice if detected */}
          {isRelapse && (
            <div className="alert-relapse-box">
              <WarningCircle size={24} weight="fill" color="#b91c1c" />
              <div className="alert-relapse-text">
                <strong>Terdeteksi Riwayat Klien Sebelumnya (Relapse / Kambuh):</strong>
                <p>
                  Klien dengan NIK/Nama ini sudah pernah terdaftar sebanyak {existingHistory.length} kali di SIM-REHAB. 
                  Sistem otomatis menandai kedatangan ini sebagai <em>Rehabilitasi Ke-{existingHistory.length + 1}</em>.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="intake-form-grid" noValidate>
            {/* Panel 1: Data Identitas Klien */}
            <div className="panel-card form-panel">
              <div className="panel-card-header">
                <h2 className="panel-card-title">
                  <IdentificationCard size={18} weight="bold" color="#1d4ed8" />
                  <span>1. Data Identitas &amp; Demografi Klien</span>
                </h2>
              </div>

              <div className="panel-card-body form-body-grid">
                <div className="form-group">
                  <label htmlFor="nik" className="form-label">
                    Nomor Induk Kependudukan (NIK 16 Digit) <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    id="nik"
                    className={`form-input font-mono ${fieldErrors.nik ? 'input-error' : ''}`}
                    placeholder="Contoh: 5108051405900001"
                    maxLength={16}
                    value={nik}
                    onKeyDown={guardKeyDown('digits')}
                    onChange={(e) => {
                      setNik(sanitizeInput(e.target.value, 'digits', 16));
                      clearFieldError('nik');
                    }}
                    required
                  />
                  {fieldErrors.nik && <span className="field-error-msg">{fieldErrors.nik}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="nama" className="form-label">
                    Nama Lengkap Pasien <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    id="nama"
                    className={`form-input ${fieldErrors.nama ? 'input-error' : ''}`}
                    placeholder="Masukkan nama lengkap sesuai KTP (hanya huruf)..."
                    value={nama}
                    onKeyDown={guardKeyDown('letters')}
                    onChange={(e) => {
                      setNama(sanitizeInput(e.target.value, 'letters'));
                      clearFieldError('nama');
                    }}
                    required
                  />
                  {fieldErrors.nama && <span className="field-error-msg">{fieldErrors.nama}</span>}
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="tglLahir" className="form-label">
                      Tanggal Lahir <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      id="tglLahir"
                      max={todayStr}
                      className={`form-input ${fieldErrors.tglLahir ? 'input-error' : ''}`}
                      value={tglLahir}
                      onChange={(e) => {
                        setTglLahir(e.target.value);
                        clearFieldError('tglLahir');
                      }}
                      required
                    />
                    {fieldErrors.tglLahir && <span className="field-error-msg">{fieldErrors.tglLahir}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Umur (Otomatis)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={umur}
                      readOnly
                      disabled
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="gender" className="form-label">
                      Jenis Kelamin <span className="req">*</span>
                    </label>
                    <select
                      id="gender"
                      className={`form-select ${fieldErrors.gender ? 'input-error' : ''}`}
                      value={gender}
                      onChange={(e) => {
                        setGender(e.target.value);
                        clearFieldError('gender');
                      }}
                      required
                    >
                      <option value="laki">Laki-laki (L)</option>
                      <option value="perempuan">Perempuan (P)</option>
                    </select>
                    {fieldErrors.gender && <span className="field-error-msg">{fieldErrors.gender}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="telepon" className="form-label">
                      Nomor Telepon / WhatsApp <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      id="telepon"
                      className={`form-input font-mono ${fieldErrors.telepon ? 'input-error' : ''}`}
                      placeholder="081234567890"
                      maxLength={15}
                      value={telepon}
                      onKeyDown={guardKeyDown('digits')}
                      onChange={(e) => {
                        setTelepon(sanitizeInput(e.target.value, 'digits', 15));
                        clearFieldError('telepon');
                      }}
                      required
                    />
                    {fieldErrors.telepon && <span className="field-error-msg">{fieldErrors.telepon}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="pekerjaan" className="form-label">
                    Pekerjaan Klien <span className="req">*</span>
                  </label>
                  <select
                    id="pekerjaan"
                    className={`form-select ${fieldErrors.pekerjaan ? 'input-error' : ''}`}
                    value={pekerjaan}
                    onChange={(e) => {
                      setPekerjaan(e.target.value);
                      clearFieldError('pekerjaan');
                    }}
                    required
                  >
                    {PEKERJAAN_LIST.map((pek) => (
                      <option key={pek} value={pek}>
                        {pek}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.pekerjaan && <span className="field-error-msg">{fieldErrors.pekerjaan}</span>}
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="kecamatan" className="form-label">
                      Kecamatan Domisili (Buleleng) <span className="req">*</span>
                    </label>
                    <select
                      id="kecamatan"
                      className={`form-select ${fieldErrors.kecamatan ? 'input-error' : ''}`}
                      value={kecamatan}
                      onChange={(e) => {
                        handleKecamatanChange(e.target.value);
                        clearFieldError('kecamatan');
                        clearFieldError('desaInput');
                      }}
                      required
                    >
                      {kecamatanList.map((k) => (
                        <option key={k.val} value={k.val}>
                          Kecamatan {k.label}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.kecamatan && <span className="field-error-msg">{fieldErrors.kecamatan}</span>}
                  </div>

                  <div className="form-group desa-combobox-group" ref={desaWrapperRef}>
                    <label htmlFor="desaInput" className="form-label">
                      Desa / Kelurahan (Ketik untuk Cari) <span className="req">*</span>
                    </label>
                    <div className="desa-combobox-input-wrap">
                      <input
                        type="text"
                        id="desaInput"
                        className={`form-input desa-combobox-input ${fieldErrors.desaInput ? 'input-error' : ''}`}
                        placeholder="Ketik nama desa (misal: BAN / Banyuasri)..."
                        value={desaInput}
                        onChange={(e) => {
                          const cleanedDesa = sanitizeInput(e.target.value, 'desa');
                          setDesaInput(cleanedDesa);
                          setDesa(cleanedDesa);
                          setIsDesaOpen(true);
                          clearFieldError('desaInput');
                        }}
                        onFocus={() => setIsDesaOpen(true)}
                        onKeyDown={handleDesaKeyDown}
                        autoComplete="off"
                        required
                      />
                      <button
                        type="button"
                        className="desa-combobox-toggle-btn"
                        onClick={() => setIsDesaOpen((prev) => !prev)}
                        title="Buka / Tutup Daftar Desa"
                        tabIndex={-1}
                      >
                        <CaretDown size={14} weight="bold" />
                      </button>
                    </div>
                    {fieldErrors.desaInput && <span className="field-error-msg">{fieldErrors.desaInput}</span>}

                    {isDesaOpen && (
                      <div className="desa-combobox-dropdown">
                        <div className="desa-combobox-header">
                          <span>
                            {filteredDesaSuggestions.length} Desa/Kelurahan Ditemukan
                            {desaInput && ` ("${desaInput}")`}
                          </span>
                        </div>

                        <div className="desa-combobox-list" ref={desaListRef}>
                          {filteredDesaSuggestions.length > 0 ? (
                            filteredDesaSuggestions.map((item, idx) => {
                              const isSelected =
                                (desa || '').toLowerCase() === item.name.toLowerCase();
                              const isHigh = highlightedIndex === idx;
                              return (
                                <div
                                  key={`${item.name}-${item.kecamatanKey}-${idx}`}
                                  className={`desa-combobox-item ${isSelected ? 'selected' : ''} ${isHigh ? 'highlighted' : ''}`}
                                  onMouseEnter={() => setHighlightedIndex(idx)}
                                  onMouseDown={() => {
                                    setDesa(item.name);
                                    setDesaInput(item.name);
                                    clearFieldError('desaInput');
                                    if (item.kecamatanKey !== kecamatan) {
                                      setKecamatan(item.kecamatanKey);
                                      clearFieldError('kecamatan');
                                    }
                                    setIsDesaOpen(false);
                                  }}
                                >
                                  <div className="desa-item-name-col">
                                    <MapPin size={14} weight="duotone" className="desa-item-pin" />
                                    <span className="desa-item-text">{item.name}</span>
                                  </div>
                                  <span
                                    className={`desa-item-kec-badge ${
                                      item.isCurrentKec ? 'current-kec' : 'other-kec'
                                    }`}
                                  >
                                    Kec. {item.kecamatanLabel}
                                  </span>
                                </div>
                              );
                            })
                          ) : (
                            <div className="desa-combobox-empty">
                              <p>
                                Desa <strong>"{desaInput}"</strong> belum ada di daftar resmi.
                              </p>
                              <span className="desa-empty-tip">
                                (Akan disimpan sebagai nama desa kustom/khusus)
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <span className="desa-combobox-helper">
                      * Ketikkan sebagian nama (misal: &ldquo;BAN&rdquo;) untuk menyaring, atau isi manual jika di luar daftar.
                    </span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="alamat" className="form-label">
                    Alamat Lengkap / Dusun / Banjar <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    id="alamat"
                    className={`form-input ${fieldErrors.alamat ? 'input-error' : ''}`}
                    placeholder="Contoh: Jl. Ahmad Yani No. 12, Banjar Tegal..."
                    value={alamat}
                    onKeyDown={guardKeyDown('address')}
                    onChange={(e) => {
                      setAlamat(sanitizeInput(e.target.value, 'address'));
                      clearFieldError('alamat');
                    }}
                    required
                  />
                  {fieldErrors.alamat && <span className="field-error-msg">{fieldErrors.alamat}</span>}
                </div>
              </div>
            </div>

            {/* Panel 2: Administrasi & Rujukan */}
            <div className="panel-card form-panel">
              <div className="panel-card-header">
                <h2 className="panel-card-title">
                  <FileText size={18} weight="bold" color="#0b1f3a" />
                  <span>2. Administrasi Rujukan &amp; Program Rawatan</span>
                </h2>
              </div>

              <div className="panel-card-body form-body-grid">
                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="nomorSurat" className="form-label">
                      Nomor Surat / Register BNN <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      id="nomorSurat"
                      className={`form-input ${fieldErrors.nomorSurat ? 'input-error' : ''}`}
                      placeholder="Contoh: R/04/II/Ka/RH.00/2026/BNNK-BLL (atau -)"
                      value={nomorSurat}
                      onKeyDown={guardKeyDown('letterNum')}
                      onChange={(e) => {
                        setNomorSurat(sanitizeInput(e.target.value, 'letterNum'));
                        clearFieldError('nomorSurat');
                      }}
                      required
                    />
                    {fieldErrors.nomorSurat && <span className="field-error-msg">{fieldErrors.nomorSurat}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="tglKedatangan" className="form-label">
                      Tanggal Kedatangan Resmi <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      id="tglKedatangan"
                      max={todayStr}
                      className={`form-input ${fieldErrors.tglKedatanganDate ? 'input-error' : ''}`}
                      value={tglKedatanganDate}
                      onChange={(e) => {
                        setTglKedatanganDate(e.target.value);
                        clearFieldError('tglKedatanganDate');
                      }}
                      required
                    />
                    {fieldErrors.tglKedatanganDate && <span className="field-error-msg">{fieldErrors.tglKedatanganDate}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="tahunRehab" className="form-label">
                    Tahun Anggaran Program <span className="req">*</span>
                  </label>
                  <select
                    id="tahunRehab"
                    className={`form-select ${fieldErrors.tahunRehab ? 'input-error' : ''}`}
                    value={tahunRehab}
                    onChange={(e) => {
                      setTahunRehab(e.target.value);
                      clearFieldError('tahunRehab');
                    }}
                    required
                  >
                    <option value="2026">Tahun 2026</option>
                    <option value="2025">Tahun 2025</option>
                    <option value="2024">Tahun 2024</option>
                    <option value="2023">Tahun 2023</option>
                    <option value="2022">Tahun 2022</option>
                    <option value="2021">Tahun 2021</option>
                    <option value="2020">Tahun 2020</option>
                    <option value="2019">Tahun 2019</option>
                    <option value="2018">Tahun 2018</option>
                  </select>
                  {fieldErrors.tahunRehab && <span className="field-error-msg">{fieldErrors.tahunRehab}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="kepada" className="form-label">
                    Kepada / Instansi Tujuan Rujukan <span className="req">*</span>
                  </label>
                  <select
                    id="kepada"
                    className={`form-select ${fieldErrors.kepada ? 'input-error' : ''}`}
                    value={kepada}
                    onChange={(e) => {
                      handleKepadaChange(e.target.value);
                      clearFieldError('kepada');
                      clearFieldError('statusRawat');
                    }}
                    required
                  >
                    {INSTANSI_RUJUKAN_LIST.map((ins) => (
                      <option key={ins.name} value={ins.name}>
                        {ins.name} ({ins.kabupaten})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.kepada && <span className="field-error-msg">{fieldErrors.kepada}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="statusRawat" className="form-label">
                    Status Rawatan <span className="req">*</span>
                  </label>
                  <select
                    id="statusRawat"
                    className={`form-select ${fieldErrors.statusRawat ? 'input-error' : ''}`}
                    value={statusRawat}
                    onChange={(e) => {
                      setStatusRawat(e.target.value);
                      clearFieldError('statusRawat');
                    }}
                    required
                  >
                    <option value="Rawat Jalan Klinik Pratama BNNK Buleleng">
                      Rawat Jalan Klinik Pratama BNNK Buleleng
                    </option>
                    <option value="Rawat Inap RSJ Bangli">
                      Rawat Inap RSJ Bangli
                    </option>
                    <option value="Rawat Jalan BNNP Bali">
                      Rawat Jalan BNNP Bali
                    </option>
                    <option value="Rawat Inap Balai Lido">
                      Rawat Inap Balai Besar Lido, Bogor
                    </option>
                    <option value="Rawat Inap Balai Badoka">
                      Rawat Inap Balai Badoka, Makassar
                    </option>
                    <option value="Rawat Inap Balai Tanah Merah">
                      Rawat Inap Balai Tanah Merah, Samarinda
                    </option>
                    <option value="Rawat Inap Loka Batam">
                      Rawat Inap Loka Rehabilitasi Batam
                    </option>
                  </select>
                  {fieldErrors.statusRawat && <span className="field-error-msg">{fieldErrors.statusRawat}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="keterangan" className="form-label">
                    Catatan Asesmen / Konseling Awal <span className="req">*</span>
                  </label>
                  <textarea
                    id="keterangan"
                    className={`form-textarea ${fieldErrors.keterangan ? 'input-error' : ''}`}
                    rows="4"
                    placeholder="Tuliskan ringkasan asesmen klinis awal, latar belakang klien, dan rencana intervensi..."
                    value={keterangan}
                    onKeyDown={guardKeyDown('notes')}
                    onChange={(e) => {
                      setKeterangan(sanitizeInput(e.target.value, 'notes'));
                      clearFieldError('keterangan');
                    }}
                    required
                  />
                  {fieldErrors.keterangan && <span className="field-error-msg">{fieldErrors.keterangan}</span>}
                </div>

                {/* Form Action Controls */}
                <div className="form-action-bar">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleResetForm}
                  >
                    <ArrowCounterClockwise size={15} weight="bold" />
                    <span>Reset Form</span>
                  </button>

                  <button type="submit" className="btn btn-primary btn-lg">
                    <FloppyDiskBack size={18} weight="bold" />
                    <span>Simpan Rekam Medis Klien</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <Toast show={toastShow} message={toastMsg} isError={toastIsError} />
      </main>
    </div>
  );
}
