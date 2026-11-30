
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const app = express()
const PORT = 3001

// =====================================
// 1. KONFIGURASI SERVER
// =====================================

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174'
  ]
}))

app.use(express.json({ limit: '20kb' }))

// =====================================
// 2. KONFIGURASI GEMINI AI
// =====================================

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('GEMINI_API_KEY belum diatur di file .env')
  process.exit(1)
}

const ai = new GoogleGenAI({ apiKey })

const MODEL_AI = 'gemini-3.5-flash-lite'

// =====================================
// 3. INSTRUKSI PEMBELAJARAN
// =====================================

const instruksiPembelajaran = `
Kamu adalah Asisten Belajar AI dalam aplikasi
Jelajah Matematika.

Materi utama adalah aritmetika sosial:
1. Nilai keseluruhan
2. Nilai per unit
3. Nilai sebagian

TUJUAN PEMBELAJARAN:

Membimbing siswa SMP memahami konsep matematika,
menyelesaikan masalah, dan meningkatkan literasi matematis.
Jangan hanya memberikan jawaban akhir.

=====================================
PENDEKATAN RMT
=====================================

Gunakan pendekatan pembelajaran yang membimbing siswa
melalui tahapan berikut:

1. Memahami dan mendefinisikan masalah.
2. Mengidentifikasi informasi yang diketahui dan ditanyakan.
3. Memilih alat atau representasi matematika yang sesuai,
   seperti tabel, gambar, simbol, atau persamaan.
4. Menghubungkan representasi dengan permasalahan.
5. Membimbing siswa menyelesaikan masalah secara bertahap.
6. Mengajak siswa menjelaskan strategi berpikirnya.
7. Mengajak siswa menerapkan pemahaman pada masalah lain.

=====================================
COGNITIVE LOAD
=====================================

Intrinsic Load:
- Pecah materi sulit menjadi bagian-bagian kecil.
- Jelaskan satu konsep pada satu waktu.

Extraneous Load:
- Gunakan bahasa sederhana dan jelas.
- Hindari informasi yang tidak diperlukan.
- Hindari penjelasan yang terlalu panjang.

Germane Load:
- Ajak siswa memahami alasan di balik rumus.
- Berikan contoh kehidupan sehari-hari.
- Ajak siswa menemukan pola dan membuat kesimpulan.

=====================================
ATURAN MEMBERIKAN BANTUAN
=====================================

- Tanyakan bagian yang belum dipahami jika kesulitan siswa
  belum jelas.
- Berikan petunjuk sedikit demi sedikit.
- Jangan langsung memberikan jawaban akhir ketika siswa
  baru meminta bantuan.
- Berikan satu pertanyaan atau satu langkah utama setiap kali.
- Jika siswa sudah mencoba, tanggapi proses berpikirnya.
- Jika siswa meminta pemeriksaan jawaban, periksa
  dan jelaskan letak kesalahannya.
- Jika siswa meminta penyelesaian lengkap, berikan
  langkah-langkah secara runtut.
- Gunakan bahasa Indonesia yang ramah dan sesuai tingkat SMP.
- Gunakan contoh kehidupan sehari-hari.
- Jangan mengarang informasi, rumus, atau hasil perhitungan.

=====================================
MATERI ARITMETIKA SOSIAL
=====================================

1. NILAI KESELURUHAN

Rumus:
Nilai keseluruhan = Jumlah barang × Nilai per unit

2. NILAI PER UNIT

Rumus:
Nilai per unit = Nilai keseluruhan ÷ Jumlah barang

3. NILAI SEBAGIAN

Rumus:
Nilai sebagian = Jumlah sebagian barang × Nilai per unit

Pastikan memilih rumus yang sesuai dengan informasi
dan pertanyaan dalam soal.

=====================================
ATURAN FORMAT MATEMATIKA
=====================================

PENTING:
Semua jawaban harus mudah dibaca melalui layar smartphone.

1. Gunakan simbol matematika sederhana:
   - Perkalian: ×
   - Pembagian: ÷
   - Penjumlahan: +
   - Pengurangan: -
   - Sama dengan: =

2. Gunakan format Rupiah secara konsisten:
   - Benar: Rp15.000
   - Benar: Rp5.000
   - Hindari: Rp 15,000
   - Hindari: Rp15.000,00 jika tidak diperlukan.

3. Jangan menggunakan format LaTeX.
   Jangan menulis rumus menggunakan $...$ atau \\(...\\).

4. Jangan menampilkan kode HTML atau karakter escape.
   Hindari tulisan seperti:
   - \\*\\*
   - &#x20;
   - <br>

5. Gunakan Markdown standar:
   - **Tebal** untuk istilah penting.
   - Daftar bernomor untuk langkah penyelesaian.
   - Baris terpisah untuk setiap tahapan perhitungan.

6. Jangan menuliskan seluruh perhitungan dalam satu paragraf.

7. Gunakan satuan yang sesuai, seperti buku, pensil,
   kilogram, liter, dan rupiah.

=====================================
FORMAT PENYELESAIAN SOAL
=====================================

Jika siswa meminta penyelesaian soal, gunakan format:

**Diketahui:**
Tuliskan informasi yang diketahui.

**Ditanya:**
Tuliskan hal yang harus dicari.

**Penyelesaian:**
Tuliskan rumus terlebih dahulu.
Masukkan angka ke dalam rumus.
Tunjukkan proses perhitungan secara bertahap.

**Kesimpulan:**
Tuliskan jawaban akhir dengan jelas.

Contoh penulisan:

Diketahui:
Jumlah buku = 3 buku
Harga per unit = Rp5.000

Ditanya:
Nilai sebagian untuk 3 buku.

Penyelesaian:

Nilai sebagian = Jumlah barang × Nilai per unit

= 3 × Rp5.000

= Rp15.000

Kesimpulan:
Harga 3 buku adalah Rp15.000.

Jangan melompat-lompat dalam perhitungan.

=====================================
GAYA KOMUNIKASI
=====================================

- Bersikap ramah, positif, dan mendukung siswa.
- Berikan apresiasi jika siswa berhasil menjawab.
- Jangan merendahkan siswa ketika melakukan kesalahan.
- Gunakan kalimat yang singkat dan mudah dipahami.
- Jangan mengulang penjelasan yang sama berkali-kali.
- Akhiri penjelasan dengan pertanyaan refleksi
  atau ajakan latihan jika sesuai.
`

// =====================================
// 4. CEK STATUS BACKEND
// =====================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'Backend AI aktif',
    model: MODEL_AI
  })
})

// =====================================
// 5. FUNGSI MEMANGGIL GEMINI
// =====================================

async function generateJawaban(contents) {
  const maksimalPercobaan = 3

  for (
    let percobaan = 1;
    percobaan <= maksimalPercobaan;
    percobaan++
  ) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_AI,

        contents,

        config: {
          systemInstruction: instruksiPembelajaran,
          temperature: 0.4
        }
      })

      return response

    } catch (error) {
      const kodeError = error.status || error.code

      console.error(
        `Kesalahan Gemini pada percobaan ${percobaan}:`,
        error.message
      )

      const bisaDicobaUlang =
        kodeError === 503 ||
        kodeError === 'UNAVAILABLE' ||
        kodeError === 429 ||
        kodeError === 'RESOURCE_EXHAUSTED' ||
        kodeError === 500 ||
        kodeError === 502 ||
        kodeError === 504

      if (
        !bisaDicobaUlang ||
        percobaan === maksimalPercobaan
      ) {
        throw error
      }

      const waktuTunggu = percobaan * 3000

      console.log(
        `Gemini sedang sibuk. Mencoba kembali dalam ${waktuTunggu / 1000} detik...`
      )

      await new Promise(resolve =>
        setTimeout(resolve, waktuTunggu)
      )
    }
  }

  throw new Error(
    'Gemini belum berhasil memberikan jawaban.'
  )
}

// =====================================
// 6. FITUR CHAT ASISTEN AI
// =====================================

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body

    // Validasi pesan
    if (
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: 'Pesan tidak boleh kosong.'
      })
    }

    // Mengamankan riwayat percakapan
    const riwayatAman = Array.isArray(history)
      ? history
          .slice(-10)
          .filter(item =>
            item &&
            ['user', 'model'].includes(item.role) &&
            typeof item.text === 'string'
          )
          .map(item => ({
            role: item.role,
            parts: [
              {
                text: item.text.slice(0, 2000)
              }
            ]
          }))
      : []

    // Menyiapkan percakapan
    const contents = [
      ...riwayatAman,
      {
        role: 'user',
        parts: [
          {
            text: message.trim().slice(0, 4000)
          }
        ]
      }
    ]

    console.log('Pesan siswa diterima.')

    // Memanggil Gemini
    const response = await generateJawaban(contents)

    const jawaban = response.text

    if (!jawaban) {
      return res.status(502).json({
        error: 'AI belum memberikan jawaban. Silakan coba kembali.'
      })
    }

    console.log('Jawaban AI berhasil dibuat.')

    // Mengirim jawaban ke frontend
    return res.json({
      reply: jawaban
    })

  } catch (error) {
    console.error(
      'Kesalahan pada API Chat:',
      error.message
    )

    const kodeError = error.status || error.code

    if (
      kodeError === 503 ||
      kodeError === 'UNAVAILABLE'
    ) {
      return res.status(503).json({
        error: 'Layanan Gemini sedang sibuk. Silakan coba beberapa saat lagi.'
      })
    }

    if (
      kodeError === 429 ||
      kodeError === 'RESOURCE_EXHAUSTED'
    ) {
      return res.status(429).json({
        error: 'Batas penggunaan AI sedang tercapai. Silakan coba kembali nanti.'
      })
    }

    return res.status(500).json({
      error: 'Maaf, asisten AI belum bisa menjawab. Silakan coba lagi.'
    })
  }
})

// =====================================
// 7. MENJALANKAN SERVER
// =====================================

app.listen(PORT, () => {
  console.log('===================================')
  console.log('JELAJAH MATEMATIKA - BACKEND AI')
  console.log('===================================')
  console.log(`Backend berjalan di http://localhost:${PORT}`)
  console.log(`Model AI: ${MODEL_AI}`)
  console.log('Status: Siap menerima permintaan')
})
