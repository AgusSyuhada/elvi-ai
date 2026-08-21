import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import mammoth from 'mammoth';
import * as cheerio from 'cheerio';
import { PDFParse } from 'pdf-parse';

import { ai } from '../../infrastructure/services/gemini-llm.service';

export async function processAttachment(
  attachment: { url: string; type: string; name: string },
  onProgress?: (step: string) => void
): Promise<string> {
  const { url, type, name } = attachment;
  let downloadedFilePath = '';

  const log = (msg: string) => {
    console.log(`[Attachment] ${msg}`);
    if (onProgress) onProgress(msg);
  };

  try {
    // Reject image URLs
    const isImageUrl = type === 'url' && url.match(/\.(jpeg|jpg|gif|png|webp|bmp|svg)$/i);
    if (isImageUrl) {
      log('URL gambar tidak didukung.');
      return '';
    }

    // Handle URL type (no download needed from storage)
    if (type === 'url') {
      log('Mengambil konten dari URL...');
      try {
        const urlResponse = await fetch(url);
        const html = await urlResponse.text();
        const $ = cheerio.load(html);
        $('script, style, noscript, nav, header, footer').remove();
        const textContext = $('body').text().replace(/\s+/g, ' ').trim();
        log('Konten URL berhasil diekstrak.');
        return `(Isi Website/URL: ${url})\n${textContext.substring(0, 15000)}`;
      } catch (err) {
        log('Gagal mengambil konten URL.');
        return '';
      }
    }

    // 1. Download the file temporarily from Supabase public URL
    log('Mengunduh file dari penyimpanan...');
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch attachment from URL: ${response.statusText}`);
    }
    const buffer = await response.arrayBuffer();
    const nodeBuffer = Buffer.from(buffer);

    const tempFileName = `${crypto.randomUUID()}_${name}`;
    downloadedFilePath = path.join(os.tmpdir(), tempFileName);
    fs.writeFileSync(downloadedFilePath, nodeBuffer);
    log('File berhasil diunduh.');

    // 2. Process based on file type
    let extractedText = '';

    if (type === 'application/pdf') {
      log('Membaca isi dokumen PDF...');
      const parser = new PDFParse({ data: new Uint8Array(nodeBuffer) });
      const result = await parser.getText();
      extractedText = `(Isi Dokumen PDF: ${name})\n${result.text}`;
      log('Dokumen PDF berhasil diekstrak.');
    }
    else if (type.includes('wordprocessingml.document') || type.includes('msword')) {
      log('Membaca isi dokumen Word...');
      const result = await mammoth.extractRawText({ path: downloadedFilePath });
      extractedText = `(Isi Dokumen Word: ${name})\n${result.value}`;
      log('Dokumen Word berhasil diekstrak.');
    }
    else if (type.startsWith('text/') || type === 'text/csv' || type === 'text/markdown' || name.endsWith('.md') || name.endsWith('.txt') || name.endsWith('.csv')) {
      log('Membaca isi file teks...');
      extractedText = `(Isi Teks/Dokumen: ${name})\n${nodeBuffer.toString('utf-8')}`;
      log('File teks berhasil diekstrak.');
    }
    else {
      log('Format file tidak didukung.');
      extractedText = `(File tidak dapat diproses secara semantik: ${name}, tipe: ${type})`;
    }

    return extractedText;
  } finally {
    // Cleanup temp file
    if (downloadedFilePath && fs.existsSync(downloadedFilePath)) {
      try {
        fs.unlinkSync(downloadedFilePath);
      } catch (e) {
        // ignore
      }
    }
  }
}
