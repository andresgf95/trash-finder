import fs from 'fs';
import path from 'path';
import { getEnv } from '@config/env';

const env = getEnv();

export class FileService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.resolve(env.UPLOAD_DIR);
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(buffer: Buffer, filename: string, _mimeType: string): Promise<string> {
    const filePath = path.join(this.uploadDir, filename);
    await fs.promises.writeFile(filePath, buffer);
    return `/uploads/${filename}`;
  }

  async deleteFile(relativePath: string): Promise<void> {
    const filePath = path.join(this.uploadDir, path.basename(relativePath));
    try {
      await fs.promises.unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        console.error(`Error deleting file ${filePath}:`, error);
      }
    }
  }

  getFilePath(relativePath: string): string {
    return path.join(this.uploadDir, path.basename(relativePath));
  }

  fileExists(relativePath: string): boolean {
    const filePath = this.getFilePath(relativePath);
    return fs.existsSync(filePath);
  }

  getMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    switch (ext) {
      case '.jpg':
      case '.jpeg':
        return 'image/jpeg';
      case '.png':
        return 'image/png';
      case '.webp':
        return 'image/webp';
      case '.gif':
        return 'image/gif';
      default:
        return 'application/octet-stream';
    }
  }
}

export const fileService = new FileService();
