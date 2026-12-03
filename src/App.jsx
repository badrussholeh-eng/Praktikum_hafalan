import { useEffect, useRef, useState } from 'react'

const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL
const MAX_MENIT = 10080 // menit dalam 1 minggu
const MAX_HALAMAN = 604 // halaman mushaf standar
const INITIAL = { nama: '', menit: '', halaman: '' }

function validate(v) {
  const e = {}
  if (!v.nama.trim()) e.nama = 'Pertanyaan ini wajib diisi'

  if (v.menit === '') e.menit = 'Pertanyaan ini wajib diisi'
  else if (Number(v.menit) > MAX_MENIT)
    e.menit = `Tidak mungkin melebihi ${MAX_MENIT} menit (1 minggu)`

  if (v.halaman === '') e.halaman = 'Pertanyaan ini wajib diisi'
  else if (!/^\d+(\.\d+)?$/.test(v.halaman))
    e.halaman = 'Format angka tidak valid. Contoh: 0.5 atau 2.5'
  else if (Number(v.halaman) > MAX_HALAMAN)
    e.halaman = `Nilai tidak masuk akal (maksimal ${MAX_HALAMAN} halaman)`
  return e
}

/* ================= Elemen visual ================= */

function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      <div className="lattice" />
    </div>
  )
}

/**
 * Bintang 8 sudut (dua persegi bertumpuk) dengan cincin progres.
 * progress: 0-100 (opsional), check: tampilkan centang di tengah.
 */
function Star({ size = 200, progress = null, check = false }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} fill="none" aria-hidden="true">
      {progress !== null && (
        <>
          <circle cx="100" cy="100" r="92" stroke="rgba(255,255,255,.14)" strokeWidth="2" />
          <circle
            cx="100" cy="100" r="92" stroke="#E6C45C" strokeWidth="3" strokeLinecap="round"
            pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress}
            transform="rotate(-90 100 100)"
          />
        </>
      )}
      <g className="spin-slow">
        <rect className="draw" pathLength="1" x="58" y="58" width="84" height="84"
          stroke="#EDF5F2" strokeWidth="2" />
        <rect className="draw" pathLength="1" x="58" y="58" width="84" height="84"
          transform="rotate(45 100 100)" stroke="#E6C45C" strokeWidth="2"
          style={{ animationDelay: '0.5s' }} />
      </g>
      {check && (
        <path className="draw" pathLength="1" d="M82 102l13 13 25-29" stroke="#EDF5F2"
          strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
          style={{ animationDelay: '1.1s' }} />
      )}
    </svg>
  )
}

function Shell({ children, wide = false }) {
  return (
    <>
      <Backdrop />
      <main className={`relative z-10 mx-auto space-y-4 px-4 py-8 sm:py-14 ${wide ? 'max-w-[720px]' : 'max-w-[640px]'}`}>
        {children}
        <p className="pt-3 text-center text-xs text-mist/50">Praktikum Statistika · Uji Korelasi</p>
      </main>
    </>
  )
}

/* ================= Opening (video loading) ================= */

const PHASES = [
  [0, 'Bismillah…'],
  [28, 'Menyiapkan lembar data'],
  [58, 'Merapikan kuesioner'],
  [86, 'Hampir siap'],
  [100, 'Silakan masuk'],
]

function Intro({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(false)

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    setProgress(100)
    setLeaving(true)
    setTimeout(onDone, 650)
  }

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const total = reduce ? 900 : 5200
    const t0 = performance.now()
    let raf, wait
    const tick = (now) => {
      const t = Math.min((now - t0) / total, 1)
      // easing: cepat di awal, melambat, lalu merapat ke 100
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      setProgress(Math.round(eased * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else wait = setTimeout(finish, 700)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(wait)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const phase = [...PHASES].reverse().find(([p]) => progress >= p)[1]

  return (
    <>
      <Backdrop />
      <div
        className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700"
        style={{ opacity: leaving ? 0 : 1 }}
        role="status"
        aria-live="polite"
      >
        <p className="rise font-arab text-4xl text-mist sm:text-5xl" dir="rtl" lang="ar"
          style={{ animationDelay: '0.3s', animationDuration: '1.4s' }}>
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>

        <div className="mt-8">
          <Star size={200} progress={progress} />
        </div>

        <p className="mt-6 font-display text-4xl font-semibold tabular-nums">{progress}%</p>
        <p className="mt-2 h-6 text-sm text-mist/70">{phase}</p>

        <button type="button" onClick={finish} className="btn-ghost fixed bottom-6 right-6">
          Lewati
        </button>
      </div>
    </>
  )
}

/* ================= Halaman ================= */

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-gold" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

function Welcome({ onStart }) {
  return (
    <Shell>
      <section className="glass px-6 py-9 sm:px-10 sm:py-12">
        <p className="rise font-arab text-2xl text-gold" dir="rtl" lang="ar">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <h1 className="rise mt-5 font-display text-[28px] font-semibold leading-[1.2] sm:text-4xl"
          style={{ animationDelay: '0.1s' }}>
          Seberapa lama kamu menghafal, dan seberapa banyak yang lancar?
        </h1>
        <p className="rise mt-3 text-sm text-mist/60" style={{ animationDelay: '0.2s' }}>
          Kuesioner Waktu &amp; Capaian Hafalan Al-Qur'an (1 Minggu)
        </p>

        <div className="rise mt-8 space-y-4 text-[15px] leading-relaxed text-mist/85"
          style={{ animationDelay: '0.3s' }}>
          <p className="font-semibold text-mist">Assalamu'alaikum warahmatullahi wabarakatuh,</p>
          <p>
            Terima kasih sudah mau membantu praktikum <strong className="text-mist">Statistika (uji korelasi)</strong> kami.
            Datamu akan dipakai untuk melihat apakah waktu ziyadah berhubungan dengan jumlah halaman
            hafalan yang lancar.
          </p>
        </div>

        <ul className="rise mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/15 p-5 text-sm"
          style={{ animationDelay: '0.4s' }}>
          <li className="flex gap-3">
            <Icon d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            <span>Hanya 3 pertanyaan, selesai sekitar 1 menit.</span>
          </li>
          <li className="flex gap-3">
            <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
            <span>Isi sesuai capaianmu selama 7 hari terakhir.</span>
          </li>
          <li className="flex gap-3">
            <Icon d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <span>Jawab dengan jujur. Data hanya untuk analisis praktikum.</span>
          </li>
        </ul>

        <div className="rise mt-8" style={{ animationDelay: '0.5s' }}>
          <button type="button" onClick={onStart} className="btn-gold">Mulai mengisi</button>
        </div>
      </section>
    </Shell>
  )
}

function Question({ id, title, hint, error, children }) {
  return (
    <section className={`glass glass-q px-6 py-6 ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="block text-base font-semibold leading-snug">
        {title} <span className="text-gold">*</span>
      </label>
      <p className="mt-1.5 text-sm text-mist/65">{hint}</p>
      <div className="mt-4">{children}</div>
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

function Closing({ data, onAgain }) {
  return (
    <Shell>
      <section className="glass px-6 py-10 text-center sm:px-10 sm:py-12" aria-live="polite">
        <div className="mx-auto w-fit">
          <Star size={150} check />
        </div>

        <h1 className="rise mt-4 font-display text-3xl font-semibold" style={{ animationDelay: '1.2s' }}>
          Jazakumullahu khairan, {data?.nama.split(' ')[0]}
        </h1>
        <p className="rise mt-2 font-arab text-3xl text-gold" dir="rtl" lang="ar" style={{ animationDelay: '1.35s' }}>
          جَزَاكُمُ اللَّهُ خَيْرًا
        </p>

        <div className="rise mx-auto mt-6 max-w-md space-y-3 text-[15px] leading-relaxed text-mist/85"
          style={{ animationDelay: '1.5s' }}>
          <p>Terima kasih, jawabanmu sudah kami terima dan sangat membantu praktikum ini.</p>
          <p>
            Semoga hafalanmu lancar, terjaga, dan penuh berkah. Semoga Allah mudahkan setiap ayat
            yang kamu hafal dan pertemukan kita dengan Al-Qur'an sebagai pemberi syafaat. Aamiin.
          </p>
        </div>

        <dl className="rise mx-auto mt-7 max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-black/15 text-left text-sm"
          style={{ animationDelay: '1.65s' }}>
          <div className="flex justify-between border-b border-white/10 px-4 py-3">
            <dt className="text-mist/65">Waktu ziyadah</dt>
            <dd className="font-semibold">{data?.menit} menit</dd>
          </div>
          <div className="flex justify-between px-4 py-3">
            <dt className="text-mist/65">Halaman lancar</dt>
            <dd className="font-semibold">{data?.halaman} halaman</dd>
          </div>
        </dl>

        <p className="rise mt-6 text-sm text-mist/60" style={{ animationDelay: '1.8s' }}>
          Wassalamu'alaikum warahmatullahi wabarakatuh.
        </p>
        <div className="rise mt-6" style={{ animationDelay: '1.9s' }}>
          <button type="button" onClick={onAgain} className="btn-ghost">Kirim jawaban lain</button>
        </div>
      </section>
    </Shell>
  )
}

/* ================= App ================= */

export default function App() {
  const [stage, setStage] = useState('intro') // intro | welcome | form | closing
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

  if (stage === 'intro') return <Intro onDone={() => setStage('welcome')} />

  if (stage === 'welcome')
    return <Welcome onStart={() => { setStage('form'); goTop() }} />

  if (stage === 'closing')
    return <Closing data={submitted} onAgain={() => { clearForm(); setSubmitted(null); setStage('form'); goTop() }} />

  const loading = status === 'loading'

  return (
    <Shell>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="glass px-6 py-7">
          <h1 className="font-display text-2xl font-semibold leading-snug sm:text-[28px]">
            Kuesioner Waktu &amp; Capaian Hafalan Al-Qur'an (1 Minggu)
          </h1>
          <p className="mt-2 text-sm text-mist/70">Isi berdasarkan capaianmu selama 7 hari terakhir.</p>
          <p className="mt-4 border-t border-white/10 pt-4 text-sm text-gold">
            * Menunjukkan pertanyaan yang wajib diisi
          </p>
        </div>

        <Question id="nama" title="Nama lengkap" hint="Tulis nama sesuai identitasmu." error={errors.nama}>
          <input
            id="nama" type="text" autoComplete="name" value={values.nama}
            onChange={(e) => setField('nama', e.target.value)} placeholder="Jawabanmu"
            className={`g-input ${errors.nama ? 'has-error' : ''}`}
            aria-invalid={!!errors.nama} aria-describedby="nama-msg" disabled={loading}
          />
        </Question>

        <Question
          id="menit"
          title="Total waktu menghafal baru (ziyadah) dalam seminggu (menit)"
          hint="Contoh: 30 menit/hari × 7 hari = 210"
          error={errors.menit}
        >
          <input
            id="menit" type="text" inputMode="numeric" pattern="[0-9]*" value={values.menit}
            onChange={onMenit} placeholder="Jawabanmu"
            className={`g-input sm:w-3/4 ${errors.menit ? 'has-error' : ''}`}
            aria-invalid={!!errors.menit} aria-describedby="menit-msg" disabled={loading}
          />
        </Question>

        <Question
          id="halaman"
          title="Total halaman hafalan baru yang lancar dalam seminggu (halaman)"
          hint="Gunakan titik untuk desimal, contoh: 0.5 atau 2.5"
          error={errors.halaman}
        >
          <input
            id="halaman" type="text" inputMode="decimal" value={values.halaman}
            onChange={onHalaman} placeholder="Jawabanmu"
            className={`g-input sm:w-3/4 ${errors.halaman ? 'has-error' : ''}`}
            aria-invalid={!!errors.halaman} aria-describedby="halaman-msg" disabled={loading}
          />
        </Question>

        {status === 'error' && (
          <div role="alert" className="glass px-5 py-4 text-sm" style={{ borderColor: 'rgba(255,138,120,.6)' }}>
            <p className="font-semibold" style={{ color: '#ffb4a8' }}>Jawaban belum terkirim.</p>
            <p className="mt-1 text-mist/80">
              {SCRIPT_URL
                ? 'Periksa koneksi internetmu, lalu tekan "Kirim" lagi. Isianmu tidak hilang.'
                : 'URL Google Apps Script belum diatur. Isi VITE_SCRIPT_URL di file .env atau di Environment Variables Vercel.'}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <button type="submit" disabled={loading} className="btn-gold min-w-[110px]">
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
          <button type="button" onClick={clearForm} disabled={loading} className="btn-ghost">
            Hapus formulir
          </button>
        </div>
      </form>
    </Shell>
  )
}
