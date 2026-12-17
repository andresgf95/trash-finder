import {
  HeadBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { getEnv } from '@config/env';

const env = getEnv();

export class FileService {
  private uploadDir: string;
  private s3Client: S3Client | null;

  constructor() {
    this.uploadDir = path.resolve(env.UPLOAD_DIR);
    const credentials =
      env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
        ? {
            accessKeyId: env.S3_ACCESS_KEY_ID,
            secretAccessKey: env.S3_SECRET_ACCESS_KEY,
          }
        : undefined;
    this.s3Client =
      env.FILE_STORAGE_DRIVER === 's3'
        ? new S3Client({
            endpoint: env.S3_ENDPOINT,
            region: env.S3_REGION,
            forcePathStyle: Boolean(env.S3_ENDPOINT),
            ...(credentials ? { credentials } : {}),
          })
        : null;

    if (!this.s3Client) this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async checkAvailability(): Promise<void> {
    if (this.s3Client) {
      await this.s3Client.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET! }));
      return;
    }

    const probePath = path.join(this.uploadDir, `.healthcheck-${randomUUID()}`);
    await fs.promises.writeFile(probePath, '', { flag: 'wx' });
    await fs.promises.unlink(probePath);
  }

  async saveFile(buffer: Buffer, filename: string, mimeType: string): Promise<string> {
    const key = path.basename(filename);
    if (this.s3Client) {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: env.S3_BUCKET!,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
        })
      );
    } else {
      await fs.promises.writeFile(path.join(this.uploadDir, key), buffer);
    }
    return `/uploads/${key}`;
  }

  async deleteFile(relativePath: string): Promise<void> {
    const key = path.basename(relativePath);
    if (this.s3Client) {
      await this.s3Client.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET!, Key: key }));
      return;
    }

    const filePath = path.join(this.uploadDir, key);
    try {
      await fs.promises.unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  async readFile(relativePath: string): Promise<Buffer | null> {
    const key = path.basename(relativePath);
    if (this.s3Client) {
      try {
        const result = await this.s3Client.send(
          new GetObjectCommand({ Bucket: env.S3_BUCKET!, Key: key })
        );
        const body = await result.Body?.transformToByteArray();
        return body ? Buffer.from(body) : null;
      } catch (error) {
        if (this.isNotFound(error)) return null;
        throw error;
      }
    }

    try {
      return await fs.promises.readFile(path.join(this.uploadDir, key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  async fileExists(relativePath: string): Promise<boolean> {
    const key = path.basename(relativePath);
    if (this.s3Client) {
      try {
        await this.s3Client.send(new HeadObjectCommand({ Bucket: env.S3_BUCKET!, Key: key }));
        return true;
      } catch (error) {
        if (this.isNotFound(error)) return false;
        throw error;
      }
    }

    try {
      await fs.promises.access(path.join(this.uploadDir, key));
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
      throw error;
    }
  }

  private isNotFound(error: unknown): boolean {
    if (!error || typeof error !== 'object') return false;
    const candidate = error as { name?: string; $metadata?: { httpStatusCode?: number } };
    return (
      candidate.name === 'NoSuchKey' ||
      candidate.name === 'NotFound' ||
      candidate.$metadata?.httpStatusCode === 404
    );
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
