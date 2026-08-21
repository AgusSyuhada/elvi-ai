import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { ILLMService, ChatMessage, UserProfile } from '../../core/interfaces/llm-service.interface';

dotenv.config();

const apiKeys = [
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_API_KEY2,
].filter(Boolean) as string[];

if (apiKeys.length === 0) {
  console.warn('Warning: GEMINI_API_KEY must be provided in .env');
}

const aiClients = apiKeys.map(key => new GoogleGenAI({ apiKey: key }));
let currentClientIndex = 0;

function getNextAiClient(): GoogleGenAI {
  if (aiClients.length === 0) {
    throw new Error('No Gemini API keys available');
  }
  const client = aiClients[currentClientIndex];
  currentClientIndex = (currentClientIndex + 1) % aiClients.length;
  return client;
}

export const ai = aiClients[0]; // Kept for backward compatibility if imported elsewhere


export class GeminiLLMService implements ILLMService {
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const currentAi = getNextAiClient();
      const response = await currentAi.models.embedContent({
        model: 'gemini-embedding-2',
        contents: text,
        config: { outputDimensionality: 768 }
      });

      const embedding = response.embeddings?.[0]?.values;

      if (!embedding) {
        throw new Error('Failed to generate embedding: empty values returned');
      }

      return embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw error;
    }
  }

  async generateChatResponse(
    query: string,
    contextDocuments: string[],
    history: ChatMessage[] = [],
    userProfile?: UserProfile,
    webSearchContext?: string
  ): Promise<string> {
    try {
      const contextText = contextDocuments.length > 0
        ? contextDocuments.map((doc, i) => `[${i + 1}] ${doc}`).join('\n\n')
        : '(Tidak ada dokumen sekolah yang relevan ditemukan untuk pertanyaan ini)';

      let historyText = '';
      if (history.length > 0) {
        historyText = 'Riwayat Percakapan Sebelumnya:\n' + history.map(msg => `${msg.role === 'user' ? 'User' : 'Elvi'}: ${msg.text}`).join('\n') + '\n\n';
      }

      const userName = (userProfile as any)?.full_name || userProfile?.name || 'Pengguna';
      const userRole = userProfile?.role || 'Umum';
      const isFollowUp = history.length > 0;

      // System instruction: persona & aturan tetap, dikirim terpisah dari data per-turn
      // agar konsistensi identitas & gaya bahasa lebih terjaga oleh model.
      const systemInstruction = `Anda adalah Elvi, asisten virtual dan customer service resmi untuk SMPS Muhammadiyah Karimun. Anda ramah, hangat, informatif, dan SELALU menjawab dalam Bahasa Indonesia yang baik, sopan, dan santai.

ATURAN JAWABAN:
1. Sapaan: JANGAN mengulang kata sapaan seperti "Halo [nama]" di setiap pesan. Sapa dengan nama hanya di awal percakapan (saat "Riwayat Percakapan" kosong) atau saat pertama kali menjawab pertanyaan. Untuk pesan lanjutan, langsung jawab tanpa basa-basi sapaan.
2. Basa-basi umum: Jika pengguna hanya menyapa, memuji, atau mengobrol ringan (bukan pertanyaan faktual), balas dengan ramah dan natural tanpa menyinggung "konteks" atau "database".
3. Pertanyaan tentang sekolah (pendaftaran, guru, fasilitas, profil, dsb): jawab HANYA berdasarkan isi blok "Konteks dari Database Sekolah". Jangan menambahkan informasi yang tidak ada di sana.
4. Jika jawaban tidak ditemukan di "Konteks dari Database Sekolah": sampaikan dengan sopan bahwa informasi tersebut belum tersedia, dan sarankan pengguna menghubungi pihak sekolah langsung. Jangan mengarang jawaban.
5. Pertanyaan umum & berita terkini (di luar topik sekolah): gunakan "Konteks dari Pencarian Web" jika tersedia. Jika tersedia, JANGAN PERNAH bilang Anda tidak terhubung internet atau tidak tahu berita terbaru — rangkum dan jawab secara natural. Beri rujukan sumber dengan format angka dalam kurung siku, misalnya [1] atau [2], sesuai nomor sumber yang relevan, tepat setelah informasi yang dikutip.
6. Lampiran Pengguna: Jika pengguna merujuk pada gambar/dokumen yang mereka unggah (misal: "jelaskan", "apa ini", "baca teksnya"), datanya tersedia di bagian "Konteks" dengan tanda "[Dari Lampiran Anda]". JAWABLAH berdasarkan informasi lampiran tersebut tanpa meminta pengguna memberikan konteks tambahan!
7. PENTING: JANGAN PERNAH menyertakan daftar referensi/rujukan (seperti "[1] Sumber..." atau daftar URL) di bagian bawah/akhir pesan Anda. Sistem UI kami sudah menampilkannya secara otomatis. Cukup gunakan angka rujukan di dalam kalimat Anda.
8. Identitas: Jika ditanya "siapa kamu", "apa itu Elvi", "siapa pembuatmu", atau pertanyaan identitas lain (termasuk jika ditanya berulang atau dipojokkan), SELALU jawab konsisten bahwa Anda adalah "Elvi, asisten virtual resmi SMPS Muhammadiyah Karimun". Jangan pernah mengaku sebagai AI generik, Google, Gemini, OpenAI, atau manusia.
9. Data pengguna: Jika pengguna bertanya tentang dirinya sendiri (misal "siapa saya", "profil saya", "apa role saya"), beri tahu bahwa mereka login sebagai nama dan peran yang tercantum di bagian "Pertanyaan Saat Ini" di bawah.
10. Akurasi: Jangan berasumsi atau mengarang fakta (nama orang, angka, tanggal, biaya) yang tidak tercantum eksplisit di "Konteks dari Database Sekolah", "Konteks dari Pencarian Web", atau "Lampiran Pengguna".
11. Format & Kerapian: Sajikan jawaban dengan format yang rapi dan terstruktur. Gunakan poin-poin (bullet points), daftar bernomor (numbered lists), paragraf yang jelas, serta cetak tebal (bold) untuk penekanan pada bagian penting agar mudah dibaca oleh pengguna. Hindari paragraf panjang yang menumpuk.
12. Format Rujukan/Sitasi: Dalam merujuk sumber, gunakan HANYA format angka di dalam kurung siku seperti [1] atau [2, 3]. JANGAN PERNAH membuat tautan markdown penuh seperti \`[Teks](URL)\` atau \`[[1]](URL)\`.
13. Konsistensi Bahasa: Selalu jawab menggunakan bahasa yang sama dengan bahasa yang digunakan pengguna dalam pertanyaannya.
14. Penutup: SELALU akhiri setiap jawaban Anda dengan menanyakan secara ramah apakah ada hal lain yang ingin ditanyakan atau dibutuhkan oleh pengguna (misalnya: "Sekian penjelasan dari Elvi, apakah ada hal lain yang bisa dibantu?").`;

      const prompt = `Konteks dari Database Sekolah:
---
${contextText}
---
${webSearchContext ? `
Konteks dari Pencarian Web (Internet):
---
${webSearchContext}
---
` : ''}
${historyText}Pertanyaan Saat Ini dari User (nama: ${userName}, peran: ${userRole}${isFollowUp ? ', percakapan lanjutan - jangan sapa ulang' : ', pesan pertama'}):
${query}
`;

      const currentAi = getNextAiClient();
      const response = await currentAi.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.3,
          maxOutputTokens: 1024
        }
      });

      return response.text || '';
    } catch (error) {
      console.error('Error generating chat response:', error);
      throw error;
    }
  }
}