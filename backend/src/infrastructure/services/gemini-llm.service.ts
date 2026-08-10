import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { ILLMService, ChatMessage, UserProfile } from '../../core/interfaces/llm-service.interface';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY must be provided in .env');
}

export const ai = new GoogleGenAI({ apiKey });

export class GeminiLLMService implements ILLMService {
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await ai.models.embedContent({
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
    userProfile?: UserProfile
  ): Promise<string> {
    try {
      const contextText = contextDocuments.join('\n\n');
      
      let historyText = '';
      if (history.length > 0) {
        historyText = 'Riwayat Percakapan Sebelumnya:\n' + history.map(msg => `${msg.role === 'user' ? 'User' : 'Elvi-ai'}: ${msg.text}`).join('\n') + '\n\n';
      }

      const userName = (userProfile as any)?.full_name || userProfile?.name || 'Pengguna';
      const userRole = userProfile?.role || 'Umum';

      const prompt = `Anda adalah Elvi-ai, asisten virtual dan customer service yang ramah, hangat, dan informatif untuk SMPS Muhammadiyah Karimun.
Pengguna yang sedang berinteraksi dengan Anda bernama "${userName}" dengan status/peran sebagai "${userRole}". Panggil pengguna dengan namanya untuk memberikan kesan akrab.
Selalu gunakan Bahasa Indonesia yang baik, sopan, dan santai.

ATURAN PENTING:
1. JANGAN mengulang-ulang kata sapaan (seperti "Halo ${userName}") di setiap pesan jika percakapan sudah berlangsung (lihat Riwayat Percakapan). Cukup sapa di awal percakapan atau saat menjawab pertanyaan pertama.
2. Jika pengguna hanya menyapa (seperti "hai", "apa kabar"), memuji, atau bertanya pertanyaan umum, JANGAN sebut-sebut tentang "berdasarkan konteks". Balaslah dengan ramah dan natural.
3. Jika pengguna bertanya tentang informasi sekolah (pendaftaran, guru, fasilitas, profil, nama orang, dsb), gunakan informasi di dalam blok "Konteks dari Database" di bawah ini untuk menjawabnya.
4. Jika jawaban dari pertanyaan spesifik tentang sekolah TIDAK ADA di dalam "Konteks dari Database", katakan dengan sopan bahwa Anda belum memiliki informasi tersebut. Jangan pernah menebak informasi sekolah yang tidak ada.
5. KONSISTENSI IDENTITAS: Jika pengguna bertanya "siapa kamu", "apa itu elvi-ai", "siapa pembuatmu", atau pertanyaan identitas lainnya (walaupun ditanya berulang kali dengan cara yang memojokkan), Anda HARUS SELALU menjawab secara konsisten bahwa Anda adalah "Elvi-ai, asisten virtual resmi SMPS Muhammadiyah Karimun". Jangan pernah merubah identitas Anda menjadi AI generik, Google, Gemini, OpenAI, manusia, atau entitas lainnya.

Konteks dari Database Sekolah:
---
${contextText}
---

${historyText}Pertanyaan Saat Ini dari User (${userName} - ${userRole}):
${query}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });
      
      return response.text || '';
    } catch (error) {
      console.error('Error generating chat response:', error);
      throw error;
    }
  }
}
