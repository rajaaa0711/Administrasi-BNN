import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Printer,
  FloppyDiskBack,
  Clock,
  CheckCircle,
  WarningCircle,
  FileText,
  Check
} from '@phosphor-icons/react';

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

function formatIndoDate(d = new Date()) {
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const date = new Date(d);
  return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
}

export default function QuickActionModal({ isOpen, patient, onClose, onSave }) {
  const [selectedStatus, setSelectedStatus] = useState('ON GOING');
  const [selectedRawat, setSelectedRawat] = useState('Rawat Jalan Klinik Pratama BNNK Buleleng');
  const [selectedKepada, setSelectedKepada] = useState('Klinik Pratama BNNK Buleleng');
  const [selectedKabupaten, setSelectedKabupaten] = useState('Buleleng');
  const [notes, setNotes] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    if (patient) {
      setSelectedStatus((patient.statusProgres || 'ON GOING').toUpperCase());
      setSelectedRawat(patient.statusRawat || 'Rawat Jalan Klinik Pratama BNNK Buleleng');
      setSelectedKepada(patient.kepada || patient.tujuanRujukan || 'Klinik Pratama BNNK Buleleng');
      setSelectedKabupaten(patient.kabupaten || 'Buleleng');
      setNotes(patient.keterangan || '');
      setShowPreviewModal(false);
    }
  }, [patient]);

  if (!isOpen || !patient) return null;

  const handleKepadaChange = (val) => {
    setSelectedKepada(val);
    const match = INSTANSI_RUJUKAN_LIST.find((i) => i.name === val);
    if (match) {
      setSelectedKabupaten(match.kabupaten);
      setSelectedRawat(match.defaultStatus);
    }
  };

  const handleSave = () => {
    let layananTeks = '';
    if (selectedRawat.toLowerCase().includes('inap')) {
      const rujukanSingkat = selectedKepada.includes('Lido')
        ? '(Balai Lido)'
        : selectedKepada.includes('RSJ')
        ? '(RSJ Bangli)'
        : selectedKepada.includes('Badoka')
        ? '(Balai Badoka)'
        : `(${selectedKabupaten})`;
      layananTeks = `Rawat Inap\n${rujukanSingkat}`;
    } else {
      layananTeks = selectedRawat.includes('BNNP')
        ? 'Rawat Jalan\n(BNNP Bali)'
        : 'Rawat Jalan\n(Klinik BNNK)';
    }

    onSave(patient.nik, {
      statusProgres: selectedStatus,
      statusRawat: selectedRawat,
      kepada: selectedKepada,
      tujuanRujukan: selectedKepada,
      kabupaten: selectedKabupaten,
      layananTeks,
      keterangan: notes,
    });
  };

  const handleOpenPrintPreview = () => {
    setShowPreviewModal(true);
  };

  const handleExecutePrint = () => {
    const printSheet = document.getElementById('singlePatientPrintSheet');
    if (!printSheet) {
      window.print();
      return;
    }

    // Buat iframe khusus print terisolasi agar tidak terpengaruh CSS aplikasi / overlay
    let printIframe = document.getElementById('hiddenPrintIframe');
    if (printIframe) {
      try {
        document.body.removeChild(printIframe);
      } catch (err) {
        // ignore
      }
    }

    printIframe = document.createElement('iframe');
    printIframe.id = 'hiddenPrintIframe';
    printIframe.style.position = 'fixed';
    printIframe.style.right = '0';
    printIframe.style.bottom = '0';
    printIframe.style.width = '0';
    printIframe.style.height = '0';
    printIframe.style.border = '0';
    printIframe.style.opacity = '0';
    printIframe.style.pointerEvents = 'none';
    document.body.appendChild(printIframe);

    const doc = printIframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html lang="id">
        <head>
          <meta charset="utf-8" />
          <title>Rekam Medis - ${patient.nama || 'Klien'}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm 15mm 12mm 15mm;
            }
            * {
              box-sizing: border-box;
            }
            body {
              margin: 0;
              padding: 0;
              background: #ffffff;
              color: #0f172a;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              font-size: 9.5pt;
              line-height: 1.45;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .single-patient-print-sheet {
              width: 100%;
              max-width: 190mm;
              margin: 0 auto;
              color: #0f172a;
            }
            .print-kop {
              display: flex;
              align-items: center;
              gap: 16px;
              margin-bottom: 6px;
            }
            .print-kop-logo {
              width: 76px;
              height: 76px;
              object-fit: contain;
              flex-shrink: 0;
            }
            .print-kop-text {
              flex: 1;
              text-align: center;
            }
            .print-kop-text h3 {
              margin: 0;
              font-size: 10pt;
              font-weight: 700;
              color: #1f2937;
              letter-spacing: 0.5px;
            }
            .print-kop-text h2 {
              margin: 1px 0;
              font-size: 12pt;
              font-weight: 800;
              color: #0f172a;
              letter-spacing: 0.5px;
            }
            .print-kop-text h1 {
              margin: 1px 0 3px;
              font-size: 13.5pt;
              font-weight: 900;
              color: #1e3a8a;
              letter-spacing: 0.8px;
            }
            .print-kop-text p {
              margin: 0;
              font-size: 7.5pt;
              color: #4b5563;
              line-height: 1.35;
            }
            .print-kop-line {
              border-top: 2.5px solid #0f172a;
              border-bottom: 1px solid #0f172a;
              height: 3px;
              margin-bottom: 16px;
            }
            .print-doc-header {
              text-align: center;
              margin-bottom: 16px;
            }
            .print-doc-title {
              font-size: 12pt;
              font-weight: 800;
              text-decoration: underline;
              text-underline-offset: 4px;
              color: #0f172a;
              letter-spacing: 0.5px;
            }
            .print-doc-nomor {
              font-size: 8.5pt;
              font-weight: 600;
              color: #4b5563;
              margin-top: 4px;
            }
            .print-section {
              margin-bottom: 16px;
            }
            .print-section-title {
              font-size: 8.5pt;
              font-weight: 800;
              background-color: #f1f5f9;
              padding: 4px 8px;
              border-left: 3.5px solid #1e3a8a;
              margin-bottom: 8px;
              color: #0f172a;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print-table-kv {
              width: 100%;
              border-collapse: collapse;
              font-size: 9pt;
            }
            .print-table-kv td {
              padding: 5px 6px;
              vertical-align: top;
            }
            .kv-label {
              width: 20%;
              color: #475569;
              font-weight: 500;
            }
            .kv-sep {
              width: 1.5%;
              text-align: center;
              color: #64748b;
            }
            .kv-val {
              width: 28.5%;
              color: #0f172a;
            }
            .font-mono {
              font-family: monospace;
              letter-spacing: 0.5px;
            }
            .print-status-tag {
              display: inline-block;
              padding: 2px 10px;
              border-radius: 4px;
              font-weight: 800;
              font-size: 8pt;
              border: 1px solid #000;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print-status-tag.on-going {
              background-color: #fef3c7 !important;
              color: #92400e !important;
              border-color: #f59e0b !important;
            }
            .print-status-tag.selesai {
              background-color: #dcfce7 !important;
              color: #166534 !important;
              border-color: #22c55e !important;
            }
            .print-status-tag.drop-out {
              background-color: #fee2e2 !important;
              color: #991b1b !important;
              border-color: #ef4444 !important;
            }
            .print-signatures {
              display: flex;
              justify-content: space-between;
              margin-top: 40px;
              page-break-inside: avoid;
            }
            .print-sig-col {
              width: 44%;
              text-align: center;
              font-size: 8.5pt;
            }
            .print-sig-date {
              margin-bottom: 4px;
              font-weight: 500;
            }
            .print-sig-role {
              font-weight: 600;
              color: #1e293b;
              line-height: 1.35;
            }
            .print-sig-space {
              height: 65px;
            }
            .print-sig-name {
              font-weight: 800;
              text-decoration: underline;
              color: #0f172a;
              font-size: 9pt;
            }
            .print-sig-nip {
              font-size: 7.5pt;
              color: #475569;
              margin-top: 2px;
            }
          </style>
        </head>
        <body>
          <div class="single-patient-print-sheet">
            ${printSheet.innerHTML}
          </div>
        </body>
      </html>
    `);
    doc.close();

    const doPrint = () => {
      try {
        printIframe.contentWindow.focus();
        printIframe.contentWindow.print();
      } catch (err) {
        console.error('Iframe print error, falling back to window.print():', err);
        window.print();
      }
    };

    const img = doc.querySelector('img');
    if (img && !img.complete) {
      img.onload = () => setTimeout(doPrint, 150);
      img.onerror = () => doPrint();
    } else {
      setTimeout(doPrint, 250);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay open"
      id="quickActionModal"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card">
        {/* Header Modal Bar */}
        <div className="modal-header-bar">
          <div className="modal-header-title">
            Pembaruan Status &amp; Progres Klien
          </div>
          <button
            type="button"
            className="btn-close-modal"
            id="btnCloseModal"
            title="Tutup Modal"
            onClick={onClose}
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        {/* Banner Identitas Klien */}
        <div className="modal-patient-banner">
          <div className="patient-banner-avatar">
            {patient.foto ? (
              <img
                src={patient.foto}
                alt={patient.nama}
                className="modal-avatar-img"
              />
            ) : (
              <div className="modal-avatar-init">
                {(patient.nama || 'K').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="patient-banner-text">
            <div className="patient-banner-top">
              <strong id="modalPatientName" className="patient-name-title">
                {patient.nama || 'Klien'}
              </strong>
            </div>
            <div className="patient-banner-meta" id="modalPatientNik">
              <span className="patient-meta-item">
                <strong>NIK:</strong> {patient.nik || '-'}
              </span>
              <span className="patient-meta-dot">&bull;</span>
              <span className="patient-meta-item">
                <strong>No. Surat:</strong> {patient.nomorSurat || '-'}
              </span>
              <span className="patient-meta-dot">&bull;</span>
              <span className="patient-meta-item">
                {patient.pekerjaan || 'Klien'}
              </span>
              {patient.kecamatan && (
                <>
                  <span className="patient-meta-dot">&bull;</span>
                  <span className="patient-meta-item">
                    Kec. {patient.kecamatan}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Form Isi Modal */}
        <div className="modal-body-content">
          {/* Pilihan Status Progres */}
          <div className="form-group">
            <label className="form-label">
              Status Progres Klien Terbaru <span className="req">*</span>
            </label>
            <div className="status-cards-picker">
              <button
                type="button"
                className={`status-chip chip-ongoing ${selectedStatus === 'ON GOING' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('ON GOING')}
              >
                <div className="status-chip-icon">
                  <Clock size={18} weight="bold" />
                </div>
                <div className="status-chip-content">
                  <span className="status-chip-title">ON GOING</span>
                  <span className="status-chip-sub">Dalam Program Rawatan</span>
                </div>
                <Check size={16} weight="bold" className="status-chip-check" />
              </button>

              <button
                type="button"
                className={`status-chip chip-selesai ${selectedStatus === 'SELESAI' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('SELESAI')}
              >
                <div className="status-chip-icon">
                  <CheckCircle size={18} weight="bold" />
                </div>
                <div className="status-chip-content">
                  <span className="status-chip-title">SELESAI / PULIH</span>
                  <span className="status-chip-sub">Lulus Program Rawatan</span>
                </div>
                <Check size={16} weight="bold" className="status-chip-check" />
              </button>

              <button
                type="button"
                className={`status-chip chip-dropout ${selectedStatus === 'DROP OUT' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('DROP OUT')}
              >
                <div className="status-chip-icon">
                  <WarningCircle size={18} weight="bold" />
                </div>
                <div className="status-chip-content">
                  <span className="status-chip-title">DROP OUT (DO)</span>
                  <span className="status-chip-sub">Putus Kontak / Mangkir</span>
                </div>
                <Check size={16} weight="bold" className="status-chip-check" />
              </button>
            </div>
          </div>

          {/* Instansi Rujukan & Status Rawatan (hanya tampil saat ON GOING) */}
          {selectedStatus === 'ON GOING' && (
            <>
              <div className="form-group">
                <label htmlFor="modalKepada" className="form-label">
                  Instansi Tujuan Rujukan
                </label>
                <select
                  id="modalKepada"
                  className="form-select"
                  value={selectedKepada}
                  onChange={(e) => handleKepadaChange(e.target.value)}
                >
                  {INSTANSI_RUJUKAN_LIST.map((ins) => (
                    <option key={ins.name} value={ins.name}>
                      {ins.name} ({ins.kabupaten})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modalStatusRawat" className="form-label">
                  Status Rawatan Pasien
                </label>
                <select
                  id="modalStatusRawat"
                  className="form-select"
                  value={selectedRawat}
                  onChange={(e) => setSelectedRawat(e.target.value)}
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
              </div>
            </>
          )}

          {/* Catatan Konseling */}
          <div className="form-group">
            <label htmlFor="modalNotes" className="form-label">
              Catatan Asesmen / Konseling Klinis <span className="req">*</span>
            </label>
            <textarea
              id="modalNotes"
              className="form-textarea"
              rows="3"
              placeholder={
                selectedStatus === 'SELESAI'
                  ? 'Tuliskan ringkasan kelulusan program atau catatan akhir klien...'
                  : selectedStatus === 'DROP OUT'
                  ? 'Tuliskan alasan putus kontak / mangkir klien...'
                  : 'Masukkan perkembangan hasil asesmen, konseling, atau status terkini klien...'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Footer Tombol Aksi */}
        <div className="modal-footer-bar">
          <button
            type="button"
            className="btn btn-secondary"
            id="btnCancelModal"
            onClick={onClose}
          >
            Batal
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              id="btnPrintPdf"
              onClick={handleOpenPrintPreview}
            >
              <Printer size={16} weight="bold" />
              <span>Cetak Rekam (PDF)</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              id="btnSaveStatus"
              onClick={handleSave}
            >
              <FloppyDiskBack size={16} weight="bold" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL PRATINJAU DOKUMEN REKAM MEDIS (PREVIEW & CETAK PDF) */}
      {/* ============================================================== */}
      {showPreviewModal && (
        <div
          className="print-preview-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPreviewModal(false);
          }}
        >
          <div className="print-preview-window">
            {/* Toolbar Preview Bagian Atas */}
            <div className="print-preview-header">
              <div className="print-preview-header-title">
                <Printer size={20} weight="bold" color="#60a5fa" />
                <span>Pratinjau Lembar Rekam Medis Pasien (Standar Resmi BNN)</span>
              </div>
              <div className="print-preview-header-actions">
                <button
                  type="button"
                  className="btn-print-action"
                  onClick={handleExecutePrint}
                  title="Cetak langsung ke printer atau Simpan sebagai PDF (A4)"
                >
                  <Printer size={18} weight="bold" />
                  <span>Cetak / Simpan PDF</span>
                </button>
                <button
                  type="button"
                  className="btn-close-preview"
                  onClick={() => setShowPreviewModal(false)}
                  title="Tutup Pratinjau"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
            </div>

            {/* Kertas Dokumen Fisik (A4) */}
            <div className="print-preview-paper">
              <div id="singlePatientPrintSheet" className="single-patient-print-sheet" style={{ display: 'block' }}>
                {/* Kop Surat Resmi BNN */}
                <div className="print-kop">
                  <img src="/assets/images/bnn.png" alt="Logo BNN" className="print-kop-logo" />
                  <div className="print-kop-text">
                    <h3>BADAN NARKOTIKA NASIONAL REPUBLIK INDONESIA</h3>
                    <h2>BADAN NARKOTIKA NASIONAL KABUPATEN BULELENG</h2>
                    <h1>KLINIK PRATAMA REHABILITASI</h1>
                    <p>Jl. Teleng No.3, Banyuasri, Kec. Buleleng, Kabupaten Buleleng, Bali 81116 | Telp: (0362) 3303400</p>
                    <p>Laman: bulelengkab.bnn.go.id | Pos-el: bnnk_buleleng@bnn.go.id</p>
                  </div>
                </div>
                <div className="print-kop-line"></div>

                {/* Judul Dokumen */}
                <div className="print-doc-header">
                  <div className="print-doc-title">LEMBAR REKAM MEDIS &amp; PROGRES REHABILITASI KLIEN</div>
                  <div className="print-doc-nomor">
                    Nomor Registrasi: {patient.nomorSurat && patient.nomorSurat !== '-' ? patient.nomorSurat : `REG/REHAB/${patient.tahunRehab || '2026'}/${patient.nik ? String(patient.nik).slice(-4) : '001'}`}
                  </div>
                </div>

                {/* Seksi I: Identitas Klien */}
                <div className="print-section">
                  <div className="print-section-title">I. IDENTITAS PRIBADI KLIEN</div>
                  <table className="print-table-kv">
                    <tbody>
                      <tr>
                        <td className="kv-label">Nama Lengkap Klien</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val"><strong>{patient.nama || '-'}</strong></td>
                        <td className="kv-label">NIK (KTP)</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val font-mono">{patient.nik || '-'}</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Jenis Kelamin</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.jenisKelamin || (String(patient.gender || '').toLowerCase().includes('p') ? 'Perempuan' : 'Laki-Laki')}</td>
                        <td className="kv-label">Tanggal Lahir / Usia</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.tglLahir || '-'} ({patient.umur || '-'})</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Pekerjaan</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.pekerjaan || 'Tidak Bekerja'}</td>
                        <td className="kv-label">No. Telepon / WA</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.telepon || patient.noHp || '-'}</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Alamat / Domisili</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val" colSpan="4">
                          {patient.alamat || '-'}, Desa {patient.desa || '-'}, Kec. {patient.kecamatan || '-'}, Kab. {patient.kabupatenAsal || 'Buleleng'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Seksi II: Program Layanan & Rujukan */}
                <div className="print-section">
                  <div className="print-section-title">II. PROGRAM LAYANAN &amp; STATUS REHABILITASI</div>
                  <table className="print-table-kv">
                    <tbody>
                      <tr>
                        <td className="kv-label">Tanggal Kedatangan</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.tglKedatangan || '-'}</td>
                        <td className="kv-label">Tahun Anggaran</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.tahunRehab || patient.tahun || '2026'}</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Jenis Layanan Rawatan</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val"><strong>{selectedRawat}</strong></td>
                        <td className="kv-label">Riwayat Program</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{patient.rehabKe || 'Ke-1 (Pertama)'}</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Instansi Tujuan Rujukan</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{selectedKepada}</td>
                        <td className="kv-label">Kabupaten Rujukan</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val">{selectedKabupaten}</td>
                      </tr>
                      <tr>
                        <td className="kv-label">Status Progres Klinis</td>
                        <td className="kv-sep">:</td>
                        <td className="kv-val" colSpan="4">
                          <span className={`print-status-tag ${selectedStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                            {selectedStatus}
                          </span>
                          <span style={{ marginLeft: '10px', fontSize: '8.5pt', color: '#4b5563' }}>
                            {selectedStatus === 'SELESAI'
                              ? '(Klien telah menyelesaikan seluruh tahapan program dan dinyatakan pulih)'
                              : selectedStatus === 'DROP OUT'
                              ? '(Klien putus kontak atau mangkir sebelum menyelesaikan program)'
                              : '(Klien aktif dalam pendampingan konseling/rawatan)'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Tanda Tangan Resmi */}
                <div className="print-signatures">
                  <div className="print-sig-col">
                    <div className="print-sig-date">&nbsp;</div>
                    <div className="print-sig-role">Konselor / Petugas Pendamping,</div>
                    <div className="print-sig-space"></div>
                    <div className="print-sig-name">Petugas Rehabilitasi</div>
                    <div className="print-sig-nip">Klinik Pratama BNNK Buleleng</div>
                  </div>
                  <div className="print-sig-col">
                    <div className="print-sig-date">Singaraja, {formatIndoDate(new Date())}</div>
                    <div className="print-sig-role">Mengetahui,<br />Kepala Seksi Rehabilitasi BNNK Buleleng</div>
                    <div className="print-sig-space"></div>
                    <div className="print-sig-name">A.A. Gede Rai Wijaya, S.Psi.</div>
                    <div className="print-sig-nip">NIP. 19820415 200801 1 003</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
