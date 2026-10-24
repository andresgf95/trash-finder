import {
  detectImageMimeType,
  extensionForMimeType,
  sanitizeDownloadName,
} from '@utils/fileValidation';

describe('File validation utilities', () => {
  it.each([
    ['image/jpeg', Buffer.from([0xff, 0xd8, 0xff])],
    ['image/png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
    ['image/gif', Buffer.from('GIF89a', 'ascii')],
    ['image/webp', Buffer.from('RIFF0000WEBP', 'ascii')],
  ] as const)('detects the signature for %s', (mimeType, buffer) => {
    expect(detectImageMimeType(buffer)).toBe(mimeType);
  });

  it('rejects content without a supported image signature', () => {
    expect(detectImageMimeType(Buffer.from('<script>alert(1)</script>'))).toBeNull();
  });

  it('maps detected MIME types to safe extensions', () => {
    expect(extensionForMimeType('image/jpeg')).toBe('.jpg');
    expect(extensionForMimeType('image/png')).toBe('.png');
    expect(extensionForMimeType('image/webp')).toBe('.webp');
    expect(extensionForMimeType('image/gif')).toBe('.gif');
  });

  it('sanitizes header-breaking download names', () => {
    expect(sanitizeDownloadName('../photo"\r\n.jpg')).toBe('.._photo___.jpg');
    expect(sanitizeDownloadName('')).toBe('image');
  });
});
