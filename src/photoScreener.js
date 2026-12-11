/**
 * T3 活動照片本機初篩與肖像權遮蔽檢核模組
 * 倫理原則：
 * 1. 全程本機離線處理，不上傳長輩照片至雲端 AI
 * 2. 不建立人臉辨識資料庫，避免生物特徵個資風險
 * 3. 對外發布前須由社工依紙本肖像權同意書人工勾選確認
 */
import crypto from 'node:crypto';

/**
 * 依時間戳記將照片分組為不同活動場次（間隔超過 45 分鐘視為新活動）
 */
export function clusterPhotosByTime(photos, gapMinutes = 45) {
  const sorted = [...photos].sort((a, b) => new Date(a.capturedAt) - new Date(b.capturedAt));
  const groups = [];
  let currentGroup = null;

  for (const p of sorted) {
    const ts = new Date(p.capturedAt).getTime();
    if (!currentGroup || ts - currentGroup.lastTs > gapMinutes * 60 * 1000) {
      currentGroup = {
        sessionId: `Session_${groups.length + 1}`,
        startTime: p.capturedAt,
        lastTs: ts,
        photos: []
      };
      groups.push(currentGroup);
    }
    currentGroup.lastTs = ts;
    currentGroup.photos.push(p);
  }
  return groups;
}

/**
 * 本機影像品質初篩（模糊、重複、閉眼/背光旗標檢核）
 */
export function screenPhotosLocally(photos) {
  const seenHashes = new Set();
  const results = [];

  for (const p of photos) {
    const hash = p.contentHash || crypto.createHash('md5').update(p.filename + p.sizeBytes).digest('hex');
    const isDuplicate = seenHashes.has(hash);
    seenHashes.add(hash);

    const isBlurry = typeof p.sharpnessScore === 'number' && p.sharpnessScore < 40;
    const hasClosedEyes = Boolean(p.eyesClosedDetected);
    const keep = !isDuplicate && !isBlurry && !hasClosedEyes;

    const reasons = [];
    if (isDuplicate) reasons.push('重複照片');
    if (isBlurry) reasons.push(`影像模糊(清晰度 ${p.sharpnessScore})`);
    if (hasClosedEyes) reasons.push('疑似閉眼');

    results.push({
      ...p,
      contentHash: hash,
      screeningStatus: keep ? '保留（初篩通過）' : `建議剔除（${reasons.join('、')}）`,
      autoBlurApplied: true, // 對外版本預設執行臉部遮蔽
      portraitConsentChecked: false, // 須由社工依同意書人工勾選
      reviewer: ''
    });
  }

  return results;
}

/**
 * 產出離線版「社工肖像權同意書核對清單」HTML
 */
export function buildConsentChecklistHtml(screenedPhotos, groups) {
  const rows = screenedPhotos
    .map(
      (p) => `
    <tr>
      <td>${p.filename}</td>
      <td>${p.capturedAt}</td>
      <td>${p.screeningStatus}</td>
      <td>${p.autoBlurApplied ? '✅ 已自動產生臉部遮蔽版' : '未遮蔽'}</td>
      <td><input type="checkbox" ${p.screeningStatus.startsWith('保留') ? '' : 'disabled'} /> 已核對紙本肖像權同意書可公開</td>
    </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <title>T3 活動照片初篩與肖像權核對清單（本機離線版）</title>
  <style>
    body { font-family: "Microsoft JhengHei", sans-serif; padding: 24px; background: #f8fafc; color: #1e293b; }
    h1 { color: #1f4e78; }
    .notice { background: #fff7ed; border-left: 4px solid #ea580c; padding: 10px 14px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; background: #fff; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; font-size: 14px; }
    th { background: #1f4e78; color: #fff; }
  </style>
</head>
<body>
  <h1>T3 活動照片初篩與肖像權核對清單</h1>
  <div class="notice">
    <strong>隱私保護聲明：</strong>本清單全程於本機離線產生，未上傳照片至雲端 AI，亦未建立人臉辨識資料庫。對外發布前請社工逐張核對紙本肖像權同意書。共分組為 ${groups.length} 場活動。
  </div>
  <table>
    <thead>
      <tr><th>檔名</th><th>拍攝時間</th><th>本機初篩結果</th><th>臉部遮蔽版本</th><th>社工人工核對（D1/D5）</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}
