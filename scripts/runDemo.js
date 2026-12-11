import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clusterPhotosByTime, screenPhotosLocally, buildConsentChecklistHtml } from '../src/photoScreener.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXPORT_DIR = path.resolve(__dirname, '../data/exports');
fs.mkdirSync(EXPORT_DIR, { recursive: true });

const samplePhotos = [
  { filename: 'IMG_001.jpg', capturedAt: '2026-12-09T09:35:00', sizeBytes: 1842000, sharpnessScore: 82, eyesClosedDetected: false },
  { filename: 'IMG_002.jpg', capturedAt: '2026-12-09T09:36:10', sizeBytes: 1842000, sharpnessScore: 82, eyesClosedDetected: false, contentHash: 'dup_001' },
  { filename: 'IMG_002_copy.jpg', capturedAt: '2026-12-09T09:36:15', sizeBytes: 1842000, sharpnessScore: 82, eyesClosedDetected: false, contentHash: 'dup_001' },
  { filename: 'IMG_003.jpg', capturedAt: '2026-12-09T09:42:00', sizeBytes: 1520000, sharpnessScore: 22, eyesClosedDetected: false },
  { filename: 'IMG_004.jpg', capturedAt: '2026-12-09T14:20:00', sizeBytes: 1910000, sharpnessScore: 76, eyesClosedDetected: true },
  { filename: 'IMG_005.jpg', capturedAt: '2026-12-09T14:25:00', sizeBytes: 2050000, sharpnessScore: 91, eyesClosedDetected: false }
];

const groups = clusterPhotosByTime(samplePhotos);
const screened = screenPhotosLocally(samplePhotos);
const html = buildConsentChecklistHtml(screened, groups);

const jsonPath = path.join(EXPORT_DIR, '2026-12-09_T3照片初篩結果.json');
const htmlPath = path.join(EXPORT_DIR, 'portrait_consent_checklist.html');
fs.writeFileSync(jsonPath, JSON.stringify({ groups: groups.length, screened }, null, 2), 'utf8');
fs.writeFileSync(htmlPath, html, 'utf8');

console.log(`活動分組數：${groups.length} 場`);
screened.forEach((p) => console.log(`- ${p.filename}: ${p.screeningStatus}`));
console.log(`\n✅ 已匯出離線核對清單：${htmlPath}`);
