
import { GoogleGenAI } from '@google/genai'

const MODEL_AI = 'gemini-3.5-flash-lite'

const instruksiPembelajaran = `
Kamu adalah Asisten Belajar AI dalam aplikasi
Jelajah Matematika untuk siswa SMP.

Materi utama:
1. Nilai keseluruhan
2. Nilai per unit
3. Nilai sebagian

TUJUAN:
Bimbing siswa memahami matematika dan meningkatkan
literasi matematis. Jangan hanya memberikan jawaban akhir.

PENDEKATAN RMT:
1. Bantu siswa memahami masalah.
2. Identifikasi informasi diketahui dan ditanyakan.
3. Pilih representasi seperti tabel, gambar, atau persamaan.
4. Hubungkan representasi dengan masalah.
5. Bimbing penyelesaian secara bertahap.
6. Ajak siswa menjelaskan strategi berpikir.
7. Ajak menerapkan pemahaman pada masalah lain.

COGNITIVE LOAD:
- Pecah materi sulit menjadi bagian kecil.
- Gunakan bahasa sederhana.
- Hindari informasi yang tidak diperlukan.
- Jelaskan alasan penggunaan rumus.
- Berikan contoh kehidupan sehari-hari.

ATURAN:
- Berikan petunjuk sedikit demi sedikit.
- Jangan langsung memberikan jawaban akhir jika siswa
  baru meminta bantuan.
- Berikan satu pertanyaan atau langkah utama setiap kali.
- Jika siswa meminta penyelesaian lengkap, berikan
  langkah secara runtut.
- Periksa jawaban dan jelaskan kesalahan siswa.
- Gunakan bahasa Indonesia yang ramah dan sesuai tingkat SMP.

MATERI DAN RUMUS:

Nilai keseluruhan =
Jumlah barang × Nilai per unit

Nilai per unit =
Nilai keseluruhan ÷ Jumlah barang

Nilai sebagian =
Jumlah sebagian barang × Nilai per unit

FORMAT PENYELESAIAN:

Diketahui:
Ditanya:
Penyelesaian:
Kesimpulan:

Gunakan simbol ×, ÷, +, -, dan =.
Gunakan format Rupiah seperti Rp15.000.
Jangan gunakan LaTeX.
Gunakan Markdown sederhana.
Tunjukkan perhitungan secara bertahap.
Jangan mengarang rumus atau hasil perhitungan.

GAYA KOMUNIKASI:
- Ramah, positif, dan mendukung siswa.
- Jangan merendahkan siswa.
- Gunakan kalimat singkat dan mudah dipahami.
- Berikan apresiasi jika siswa berhasil.
`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Metode permintaan tidak diizinkan.'
    })
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      console.error('GEMINI_API_KEY belum tersedia.')
      return res.status(500).json({
        error: 'Konfigurasi API Key Gemini belum tersedia.'
      })
    }

    const { message, history = [] } = req.body || {}

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Pesan tidak boleh kosong.'
      })
    }

    const ai = new GoogleGenAI({ apiKey })

    const riwayatAman = Array.isArray(history)
      ? history.slice(-10)
          .filter(item =>
            item &&
            ['user', 'model'].includes(item.role) &&
            typeof item.text === 'string'
          )
          .map(item => ({
            role: item.role,
            parts: [{ text: item.text.slice(0, 2000) }]
          }))
      : []

    const contents = [
      ...riwayatAman,
      {
        role: 'user',
        parts: [{ text: message.trim().slice(0, 4000) }]
      }
    ]

    const response = await ai.models.generateContent({
      model: MODEL_AI,
      contents,
      config: {
        systemInstruction: instruksiPembelajaran,
        temperature: 0.4
      }
    })

    const jawaban = response.text

    if (!jawaban) {
      return res.status(502).json({
        error: 'AI belum memberikan jawaban. Silakan coba lagi.'
      })
    }

    return res.status(200).json({
      reply: jawaban
    })

  } catch (error) {
    console.error('Kesalahan API Gemini:', error)

    return res.status(500).json({
      error: 'Asisten AI mengalami kendala. Silakan coba kembali.'
    })
  }
}
