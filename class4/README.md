# 第四堂課專屬網頁

「手機 Remote × ChatGPT 空間」的學員版單頁網站：章節 1-1～4 與自我檢核（不含時間），包含實機截圖（紅色編號對應下方步驟）、練習 A／C／F 的完整 prompt（每則都有「複製」按鈕）、每個練習可勾選的「做完檢查」，以及教材下載。

## 檔案

```text
第四堂課網頁/
├─ index.html        由 ../.build/build_site.mjs 產生，請勿直接手改
├─ assets/
│  ├─ style.css      版面與配色（沿用 AI 內訓系列的淡底白卡片）
│  └─ app.js         複製 prompt、截圖放大、目錄高亮、手機版目錄、驗收清單
└─ img/              教學截圖（WebP），建置時內嵌進 index.html
```

`index.html` 是**單一檔案**：截圖（WebP）、樣式與程式都已內嵌，雙擊開啟、從 zip 直接開、寄給別人都看得到完整內容；`assets/` 與 `img/` 只是建置來源。點任何截圖可放大，支援滾輪／＋－縮放、拖曳、雙擊與雙指縮放。頁尾的「教材下載」以 `../` 連到 `第四次課程` 資料夾的檔案，所以網頁要和教材放在同一層才能下載。

## 修改內容

1. 文字與段落：改 `../.build/build_site.mjs` 的 `LESSON`、`SECTIONS`、`FILES`。
2. prompt：改 `../.build/prompts.mjs`（投影片也讀這份），並同步 `../04_情境與Prompt庫.md`。
3. 截圖頁（標題、步驟、用哪幾張圖）：改 `../.build/screens.mjs`（投影片也讀這份）。
4. 截圖本身：原圖放 `../截圖/原始/`，在 `../.build/make_annotations.py` 設定裁切範圍、紅框與遮蔽，再執行標示腳本。

改完在 `第四次課程` 資料夾執行：

```bash
python .build/sync_web_images.py
```

```bash
node .build/build_site.mjs
```

驗收清單的勾選狀態只存在瀏覽者自己的瀏覽器（localStorage），不會傳到任何地方。所有公司名稱與數字皆為教學模擬。
