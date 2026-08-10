import { supabase } from '../../config/supabase';
import { IStorageService } from '../../core/interfaces/storage-service.interface';

export class SupabaseStorageService implements IStorageService {
  async uploadFile(bucket: string, fileName: string, fileBuffer: Buffer, contentType: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, fileBuffer, {
        contentType,
        upsert: false
      });

    if (error) throw error;
    return data?.path || '';
  }
}
