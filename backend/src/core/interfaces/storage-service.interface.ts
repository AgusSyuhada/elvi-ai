export interface IStorageService {
  uploadFile(bucket: string, fileName: string, fileBuffer: Buffer, contentType: string): Promise<string>;
}
