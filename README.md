# T3 活動照片初篩與臉部遮蔽

本專案為 115 智慧雨林人才培育計畫「技術痛點方案 T3：活動照片初篩與臉部遮蔽」的純軟體工具，對應痛點 6（活動照片初篩與肖像權），優先度 ★★、可行性中。它在本機離線執行活動照片的初步篩選：依拍攝時間將照片分組為不同活動場次，自動剔除模糊、重複與疑似閉眼的照片，並為對外發布版本預設臉部遮蔽，最後產出「社工肖像權同意書核對清單」HTML，供社工依紙本肖像權同意書逐張人工勾選確認後才可公開。

## 檔案說明

| 檔案 | 說明 |
| --- | --- |
| `src/photoScreener.js` | 核心邏輯（ES Module）：`clusterPhotosByTime`（依拍攝時間分組，間隔超過 45 分鐘視為新場次）、`screenPhotosLocally`（模糊／重複／閉眼初篩）、`buildConsentChecklistHtml`（產出離線核對清單 HTML） |
| `scripts/runDemo.js` | 範例執行腳本：以 6 張範例照片執行分組與初篩，匯出 JSON 與 HTML 至 `data/exports/` |
| `package.json` | 專案定義（`ltc-t3-photo-screener` v1.0.0，`"type": "module"`），提供 `npm run demo` 指令；零相依套件 |
| `data/exports/2026-12-09_T3照片初篩結果.json` | 2026-12-09 範例執行結果：2 場活動、6 張照片（3 張保留、3 張建議剔除：重複、模糊、疑似閉眼各 1 張） |
| `data/exports/portrait_consent_checklist.html` | 範例執行產出的離線核對清單網頁，可直接用瀏覽器開啟勾選 |
| `index.html` | 瀏覽器版：不需安裝 Node.js 即可在瀏覽器中使用相同的初篩與核對邏輯（見下方說明） |
| `docs/程式及步驟.md` | 原始說明文件：對應痛點、系統流程與執行步驟 |

## 使用方式／安裝步驟

不需安裝任何套件（零相依），只需 Node.js 18 以上版本。

```bash
# 1. 進入專案目錄
cd t3-photo-screening-face-blur

# 2. 執行範例初篩（或使用 npm run demo）
node scripts/runDemo.js
```

執行後會在終端機印出分組場次與每張照片的初篩結果，並將結果寫入：

- `data/exports/2026-12-09_T3照片初篩結果.json` — 初篩結果 JSON
- `data/exports/portrait_consent_checklist.html` — 社工肖像權同意書核對清單（用瀏覽器開啟，逐張勾選紙本同意書核對結果）

### 瀏覽器版（不需 Node.js）

直接用瀏覽器開啟本目錄的 `index.html` 即可使用：可載入內建範例資料、上傳本機照片（僅讀取檔名、大小與拍攝時間等詮釋資料，不上傳檔案內容），或手動輸入照片資訊，執行相同的分組與初篩邏輯，並在頁面上勾選肖像權同意、匯出核對清單 HTML 或結果 JSON。瀏覽器版不做真實人臉偵測，臉部遮蔽以「對外版本預設遮蔽」的旗標呈現，與 Node.js 版一致。

### 初篩規則

| 條件 | 判定 |
| --- | --- |
| 內容雜湊重複 | 建議剔除（重複照片） |
| 清晰度分數低於 40 | 建議剔除（影像模糊） |
| 偵測到疑似閉眼 | 建議剔除（疑似閉眼） |
| 以上皆無 | 保留（初篩通過） |

分組規則：依拍攝時間排序，相鄰照片間隔超過 45 分鐘即視為新的活動場次。

## 技術棧

- **語言／執行環境**：Node.js 18+（ES Module，`"type": "module"`），瀏覽器版為純 HTML + JavaScript，不需建置工具
- **相依套件**：無（零相依）
- **標準函式庫**：Node.js 版僅使用 `node:crypto`（MD5 內容雜湊，用於重複偵測）、`node:fs`、`node:path`、`node:url`；瀏覽器版改用 FNV-1a 簡易雜湊（不使用 WebCrypto 非同步 API，邏輯等價，僅雜湊值格式不同）
- **輸出格式**：JSON、靜態 HTML（離線核對清單）

## 隱私設計

- **全程本機離線處理**：照片不上傳至雲端 AI，初篩與清單產出都在本機完成；瀏覽器版亦在本機瀏覽器內執行，上傳的檔案僅讀取詮釋資料，不會傳送到任何伺服器。
- **不建立人臉辨識資料庫**：不儲存人臉特徵或比對身分，避免生物特徵個資風險；重複偵測僅使用檔案內容雜湊。
- **臉部遮蔽預設開啟**：對外發布版本預設執行臉部遮蔽（`autoBlurApplied: true`）。
- **人工最終把關**：初篩結果僅為建議，肖像權同意（`portraitConsentChecked`）預設為未勾選，須由社工依紙本肖像權同意書逐張人工勾選確認後才可公開；未通過初篩的照片在清單中無法勾選。

## 展示與下載

- 線上展示（GitHub Pages）：https://tsengmo.github.io/t3-photo-screening-face-blur/
- 下載最新版（APK／EXE）：https://github.com/tsengmo/t3-photo-screening-face-blur/releases/latest
