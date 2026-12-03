import { useState } from 'react'

const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL
const MAX_MENIT = 1440 // maksimal 24 jam per hari
const MAX_HALAMAN = 604 // halaman mushaf standar
const INITIAL = { nama: '', menit: '', halaman: '' }

function validate(v) {
  const e = {}
  if (!v.nama.trim()) e.nama = 'Pertanyaan ini wajib diisi'

  if (v.menit === '') e.menit = 'Pertanyaan ini wajib diisi'
  else if (Number(v.menit) > MAX_MENIT)
    e.menit = `Tidak mungkin melebihi ${MAX_MENIT} menit (24 jam/hari)`

  if (v.halaman === '') e.halaman = 'Pertanyaan ini wajib diisi'
  else if (!/^\d+(\.\d+)?$/.test(v.halaman))
    e.halaman = 'Format angka tidak valid. Contoh: 0.5 atau 2.5'
  else if (Number(v.halaman) > MAX_HALAMAN)
    e.halaman = `Nilai tidak masuk akal (maksimal ${MAX_HALAMAN} halaman)`
  return e
}

function Shell({ children, wide = false }) {
  return (
    <main className={`mx-auto space-y-5 px-4 py-7 sm:py-12 ${wide ? 'max-w-[760px]' : 'max-w-[680px]'}`}>
      {children}
      <p className="pt-2 text-center text-xs font-medium tracking-wide text-mist/55">Praktikum Statistika · Uji Korelasi</p>
    </main>
  )
}

function Welcome({ onStart }) {
  return (
    <Shell>
      <section className="hero-card panel px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex items-start justify-between gap-5">
          <p className="font-arab text-xl text-gold" dir="rtl" lang="ar">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <span className="period-badge">7 hari terakhir</span>
        </div>
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-gold">
          Kuesioner praktikum
        </p>
        <h1 className="mt-2 font-display text-[32px] font-semibold leading-[1.12] sm:text-[42px]">
          Waktu ziyadah dan<br className="hidden sm:block" /> capaian hafalan
        </h1>

        <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-mist/85">
          <p className="font-semibold text-mist">Assalamu'alaikum warahmatullahi wabarakatuh,</p>
          <p>
            Terima kasih sudah mau membantu praktikum <strong className="text-mist">Statistika (uji korelasi)</strong> kami.
            Datamu akan dipakai untuk melihat apakah waktu ziyadah berhubungan dengan jumlah halaman
            hafalan yang lancar.
          </p>
        </div>

        <ul className="mt-6 grid gap-2 text-sm text-mist/80 sm:grid-cols-3">
          <li className="info-chip">3 pertanyaan</li>
          <li className="info-chip">±1 menit</li>
          <li className="info-chip">Untuk analisis data</li>
        </ul>

        <div className="mt-7 flex items-center gap-3">
          <button type="button" onClick={onStart} className="btn-primary">
            Mulai mengisi
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </section>
    </Shell>
  )
}

function Question({ id, title, hint, error, children }) {
  return (
    <section className={`panel question-card px-5 py-5 sm:px-6 ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="block text-base font-semibold leading-snug">
        {title} <span className="text-gold">*</span>
      </label>
      <p className="mt-1.5 text-sm text-mist/65">{hint}</p>
      <div className="mt-4 input-row">{children}</div>
      {error && (
        <p id={`${id}-msg`} role="alert" className="mt-3 flex items-center gap-1.5 text-sm font-medium" style={{ color: '#ffb4a8' }}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
          </svg>
          {error}
        </p>
      )}
    </section>
  )
}

function formatJamPerHari(menit) {
  const jam = Number(menit || 0) / 60
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(jam)} jam/hari`
}

function formatHalamanPerMinggu(halaman) {
  const value = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(Number(halaman || 0))
  return `${value} hal/minggu`
}

function Closing({ data, onAgain }) {
  return (
    <Shell>
      <section className="panel px-6 py-8 text-center sm:px-10 sm:py-10" aria-live="polite">
        <div className="success-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>

        <h1 className="mt-5 font-display text-3xl font-semibold">
          Jazakumullahu khairan, {data?.nama.split(' ')[0]}
        </h1>
        <p className="mt-2 font-arab text-3xl text-gold" dir="rtl" lang="ar">
          جَزَاكُمُ اللَّهُ خَيْرًا
        </p>

        <div className="mx-auto mt-6 max-w-md space-y-3 text-[15px] leading-relaxed text-mist/85">
          <p>Terima kasih, jawabanmu sudah kami terima dan sangat membantu praktikum ini.</p>
          <p>
            Semoga hafalanmu lancar, terjaga, dan penuh berkah. Semoga Allah mudahkan setiap ayat
            yang kamu hafal dan pertemukan kita dengan Al-Qur'an sebagai pemberi syafaat. Aamiin.
          </p>
        </div>

        <dl className="summary-grid mx-auto mt-7 max-w-md">
          <div className="summary-card">
            <dt>Rata-rata ziyadah</dt>
            <dd>{formatJamPerHari(data?.menit)}</dd>
          </div>
          <div className="summary-card">
            <dt>Hafalan lancar</dt>
            <dd>{formatHalamanPerMinggu(data?.halaman)}</dd>
          </div>
        </dl>

        <p className="mt-6 text-sm text-mist/70">
          Wassalamu'alaikum warahmatullahi wabarakatuh.
        </p>
        <div className="mt-6">
          <button type="button" onClick={onAgain} className="btn-secondary">Kirim jawaban lain</button>
        </div>
      </section>
    </Shell>
  )
}

/* ================= App ================= */

export default function App() {
  const [stage, setStage] = useState('welcome')
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | loading | error
  const [submitted, setSubmitted] = useState(null)

  const goTop = () => window.scrollTo({ top: 0 })

  const setField = (name, val) => {
    setValues((p) => ({ ...p, [name]: val }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }))
    if (status === 'error') setStatus('idle')
  }

  const onMenit = (e) => setField('menit', e.target.value.replace(/\D/g, ''))

  const onHalaman = (e) => {
    let val = e.target.value.replace(/,/g, '.').replace(/[^\d.]/g, '')
    const i = val.indexOf('.')
    if (i !== -1) val = val.slice(0, i + 1) + val.slice(i + 1).replace(/\./g, '')
    setField('halaman', val)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'loading') return

    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return

    if (!SCRIPT_URL) {
      setStatus('error')
      return
    }

    const payload = {
      nama: values.nama.trim(),
      menit: parseInt(values.menit, 10),
      halaman: parseFloat(values.halaman),
    }

    setStatus('loading')
    try {
      // text/plain + no-cors agar tidak terblokir CORS oleh Google Apps Script.
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      })
      setSubmitted(payload)
      setStatus('idle')
      setStage('closing')
      goTop()
    } catch {
      setStatus('error')
    }
  }

  const clearForm = () => {
    setValues(INITIAL)
    setErrors({})
    setStatus('idle')
  }

  if (stage === 'welcome')
    return <Welcome onStart={() => { setStage('form'); goTop() }} />

  if (stage === 'closing')
    return <Closing data={submitted} onAgain={() => { clearForm(); setSubmitted(null); setStage('form'); goTop() }} />

  const loading = status === 'loading'

  return (
    <Shell>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="form-header panel px-6 py-5 sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold">
              Kuesioner praktikum
            </p>
            <span className="period-badge">7 hari terakhir</span>
          </div>
          <h1 className="mt-2 font-display text-[26px] font-semibold leading-snug sm:text-[30px]">
            Waktu ziyadah dan capaian hafalan
          </h1>
          <p className="mt-2 text-sm text-mist/75">Masukkan rata-rata aktivitasmu dan capaian dalam satu periode.</p>
          <p className="mt-4 border-t border-night/10 pt-4 text-xs text-mist/60">
            <span className="mr-1 font-bold text-gold">*</span> Pertanyaan wajib diisi
          </p>
        </div>

        <Question id="nama" title="Nama lengkap" hint="Tulis nama sesuai identitasmu." error={errors.nama}>
          <input
            id="nama" type="text" autoComplete="name" value={values.nama}
            onChange={(e) => setField('nama', e.target.value)} placeholder="Jawabanmu"
            className={`form-input ${errors.nama ? 'has-error' : ''}`}
            aria-invalid={!!errors.nama} aria-describedby="nama-msg" disabled={loading}
          />
        </Question>

        <Question
          id="menit"
          title="Rata-rata waktu menghafal baru (ziyadah) per hari"
          hint="Masukkan dalam menit/hari. Contoh: 30 menit/hari"
          error={errors.menit}
        >
          <input
            id="menit" type="text" inputMode="numeric" pattern="[0-9]*" value={values.menit}
            onChange={onMenit} placeholder="Contoh: 30"
            className={`form-input sm:w-3/4 ${errors.menit ? 'has-error' : ''}`}
            aria-invalid={!!errors.menit} aria-describedby="menit-msg" disabled={loading}
          />
          <span className="input-suffix">menit/hari</span>
        </Question>

        <Question
          id="halaman"
          title="Total halaman hafalan baru yang lancar dalam seminggu"
          hint="Masukkan dalam halaman/minggu. Gunakan titik untuk desimal."
          error={errors.halaman}
        >
          <input
            id="halaman" type="text" inputMode="decimal" value={values.halaman}
            onChange={onHalaman} placeholder="Contoh: 2.5"
            className={`form-input sm:w-3/4 ${errors.halaman ? 'has-error' : ''}`}
            aria-invalid={!!errors.halaman} aria-describedby="halaman-msg" disabled={loading}
          />
          <span className="input-suffix">halaman/minggu</span>
        </Question>

        {status === 'error' && (
          <div role="alert" className="panel px-5 py-4 text-sm" style={{ borderColor: '#c75b4b' }}>
            <p className="font-semibold" style={{ color: '#a43e32' }}>Jawaban belum terkirim.</p>
            <p className="mt-1 text-mist/80">
              {SCRIPT_URL
                ? 'Periksa koneksi internetmu, lalu tekan "Kirim" lagi. Isianmu tidak hilang.'
                : 'URL Google Apps Script belum diatur. Isi VITE_SCRIPT_URL di file .env atau di Environment Variables Vercel.'}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <button type="submit" disabled={loading} className="btn-primary min-w-[110px]">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" />
                  <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Mengirim…
              </span>
            ) : (
              'Kirim'
            )}
          </button>
          <button type="button" onClick={clearForm} disabled={loading} className="btn-secondary">
            Hapus formulir
          </button>
        </div>
      </form>
    </Shell>
  )
}
