
import { useState, useEffect, useRef } from 'react'
import './AsistenAI.css'

export default function AsistenAI({ onKembali, nama = 'Siswa', kelas = 'VII' }) {
  const [pesan, setPesan] = useState('')
  const [memuat, setMemuat] = useState(false)
  const areaChatRef = useRef(null)

  const [riwayat, setRiwayat] = useState([
    {
      role: 'model',
      text: `Halo, ${nama}! 👋 Aku Asisten Belajar Jelajah Matematika.

Aku akan membantumu belajar nilai keseluruhan, nilai per unit, dan nilai sebagian.

Kita akan belajar secara bertahap. Aku tidak akan langsung memberikan jawaban, tetapi akan membimbingmu menemukan cara penyelesaiannya sendiri.

Apa yang ingin kamu pelajari hari ini?`
    }
  ])

  useEffect(() => {
    if (areaChatRef.current) {
      areaChatRef.current.scrollTop =
        areaChatRef.current.scrollHeight
    }
  }, [riwayat, memuat])

  const saranPertanyaan = [
    'Apa itu nilai per unit?',
    'Bantu aku memahami soal matematika.',
    'Berikan petunjuk mengerjakan soal.'
  ]

  const kirimPesan = async (e) => {
    e.preventDefault()

    if (!pesan.trim() || memuat) return

    const pesanBaru = pesan.trim()
    const riwayatLama = riwayat

    setRiwayat(prev => [
      ...prev,
      { role: 'user', text: pesanBaru }
    ])

    setPesan('')
    setMemuat(true)

    try {
      const API_URL = import.meta.env.VITE_API_URL || ''

      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: pesanBaru,
          history: riwayatLama.slice(-10),
          student: {
            name: nama,
            grade: kelas
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || 'Gagal menghubungi asisten AI.'
        )
      }

      setRiwayat(prev => [
        ...prev,
        {
          role: 'model',
          text: data.reply
        }
      ])

    } catch (error) {
      console.error('Kesalahan chat:', error)

      setRiwayat(prev => [
        ...prev,
        {
          role: 'model',
          text: 'Maaf, aku belum bisa terhubung ke server AI. Silakan periksa koneksi dan coba kembali.'
        }
      ])

    } finally {
      setMemuat(false)
    }
  }

  return (
    <div className="app halaman-asisten">
      <div className="kartu kartu-asisten">

        <button
          className="tombol tombol-sekunder"
          onClick={onKembali}
          type="button"
        >
          ← Kembali
        </button>

        <div className="judul-asisten">
          <div className="ikon-asisten">🤖</div>

          <div>
            <h2>Asisten Belajar AI</h2>
            <p>Teman belajar matematika kamu!</p>
            <span className="status-ai">
              ● Tutor RMT
            </span>
          </div>
        </div>

        <div className="info-siswa">
          <strong>{nama}</strong>
          <span>Kelas {kelas}</span>
        </div>

        <div
          className="area-percakapan"
          ref={areaChatRef}
          role="log"
          aria-live="polite"
        >
          {riwayat.map((item, index) => (
            <div
              key={index}
              className={`pesan-chat ${
                item.role === 'user'
                  ? 'pesan-pengguna'
                  : 'pesan-ai'
              }`}
            >
              <strong>
                {item.role === 'user'
                  ? nama
                  : '🤖 Asisten AI'}
              </strong>

              <p>{item.text}</p>
            </div>
          ))}

          {memuat && (
            <div className="pesan-chat pesan-ai">
              <strong>🤖 Asisten AI</strong>
              <p>Sedang memahami pertanyaanmu...</p>
            </div>
          )}
        </div>

        <div className="saran-ai">
          <strong>💡 Coba tanyakan:</strong>

          <div className="daftar-saran">
            {saranPertanyaan.map((item, index) => (
              <button
                key={index}
                type="button"
                disabled={memuat}
                onClick={() => setPesan(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <form
          className="form-chat"
          onSubmit={kirimPesan}
        >
          <input
            type="text"
            value={pesan}
            onChange={e => setPesan(e.target.value)}
            placeholder="Tulis pertanyaanmu di sini..."
            disabled={memuat}
          />

          <button
            type="submit"
            disabled={!pesan.trim() || memuat}
          >
            Kirim
          </button>
        </form>

        <p className="catatan-asisten">
          🧠 Belajar secara bertahap. Pahami masalah,
          temukan strategi, dan refleksikan jawabanmu.
        </p>

      </div>
    </div>
  )
}
