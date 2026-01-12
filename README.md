# AI LaTeX 編輯器

一個功能強大的 Web LaTeX 編輯器，集成 AI 助手功能，支持自然語言生成 LaTeX 代碼。

## ✨ 功能特性

- 📝 **Monaco Editor** - VS Code 級別的編輯體驗
  - LaTeX 語法高亮
  - 自動補全
  - 代碼折疊
  - 快捷鍵支持 (Ctrl+Enter 編譯)

- 🔄 **實時編譯** - SwiftLaTeX 離線編譯引擎
  - 無需後端 LaTeX 環境
  - 快速編譯
  - 離線工作

- 📄 **PDF 預覽** - 即時查看編譯結果
  - 頁面導航
  - 縮放控制
  - PDF 下載

- 🤖 **AI 助手** - 自然語言生成 LaTeX 代碼
  - OpenAI GPT-4o-mini 驅動
  - 支持 TikZ/PGF 繪圖
  - 數學公式生成
  - 表格創建
  - 代碼插入到光標位置

## 🚀 快速開始

### 前置要求

- Node.js 18+
- npm 或 yarn
- OpenAI API 密鑰 (用於 AI 功能)

### 安裝步驟

1. **安裝前端依賴**
   ```bash
   npm install
   ```

2. **安裝後端依賴**
   ```bash
   cd backend
   npm install
   ```

3. **配置 AI 服務**
   
   在 `backend` 目錄下創建 `.env` 文件：
   ```bash
   cd backend
   copy .env.example .env
   ```

   編輯 `.env` 文件，添加您的 OpenAI API 密鑰：
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

   > 💡 **提示**: 訪問 [OpenAI Platform](https://platform.openai.com/api-keys) 獲取 API 密鑰

### 運行應用

1. **啟動後端服務** (在 `backend` 目錄)
   ```bash
   cd backend
   npm run dev
   ```
   後端將在 `http://localhost:3001` 運行

2. **啟動前端服務** (在根目錄)
   ```bash
   npm run dev
   ```
   前端將在 `http://localhost:5173` 運行

3. **訪問應用**
   
   打開瀏覽器訪問 `http://localhost:5173`

## 📖 使用指南

### 基本編輯

1. 在左側編輯器中編寫 LaTeX 代碼
2. 點擊 "Compile" 按鈕或按 `Ctrl+Enter` 編譯
3. 在右側查看 PDF 預覽

### AI 助手

1. 點擊右下角的 🤖 按鈕打開 AI 助手面板
2. 在輸入框中描述您想要的 LaTeX 代碼，例如：
   - "畫一個紅色的圓"
   - "創建一個 3x3 的表格"
   - "寫出二次方程式的解"
3. 點擊 "生成 LaTeX 代碼" 或按 `Ctrl+Enter`
4. 查看生成的代碼並點擊 "插入到編輯器"

### 範例指令

- **繪圖**: "畫一個包含三個節點的流程圖"
- **數學**: "寫出傅立葉變換的公式"
- **表格**: "創建一個包含姓名、年齡、城市的表格"
- **圖形**: "畫一個座標系統並標註 x 和 y 軸"

## 🏗️ 專案結構

```
latex-editor-demo/
├── backend/                 # Express 後端服務
│   ├── src/
│   │   ├── routes/
│   │   │   └── ai.ts       # AI API 路由
│   │   ├── services/
│   │   │   └── ai.ts       # AI 服務層
│   │   └── server.ts       # Express 伺服器
│   ├── .env.example        # 環境變數範例
│   └── package.json
├── src/
│   ├── components/
│   │   ├── AI/
│   │   │   └── AIAssistant.tsx    # AI 助手組件
│   │   ├── Editor/
│   │   │   └── LatexEditor.tsx    # Monaco 編輯器
│   │   ├── Preview/
│   │   │   └── PdfPreview.tsx     # PDF 預覽
│   │   └── Layout/
│   │       └── SplitPane.tsx      # 分割面板
│   ├── hooks/
│   │   └── useLatexCompiler.ts    # LaTeX 編譯 Hook
│   ├── services/
│   │   └── api.ts                 # API 服務層
│   └── App.tsx                    # 主應用
├── public/
│   └── PdfTeXEngine.js            # SwiftLaTeX 引擎
└── package.json
```

## 🔧 技術棧

### 前端
- **React 19** - UI 框架
- **TypeScript** - 類型安全
- **Monaco Editor** - 代碼編輯器
- **PDF.js** - PDF 渲染
- **SwiftLaTeX** - 離線 LaTeX 編譯
- **Vite** - 構建工具

### 後端
- **Node.js + Express** - 後端服務
- **TypeScript** - 類型安全
- **OpenAI API** - AI 代碼生成
- **Helmet** - 安全性
- **CORS** - 跨域支持

## ⚙️ 配置選項

### 環境變數 (後端)

| 變數 | 說明 | 默認值 |
|------|------|--------|
| `OPENAI_API_KEY` | OpenAI API 密鑰 | - |
| `PORT` | 後端服務端口 | 3001 |
| `NODE_ENV` | 環境模式 | development |
| `MAX_TOKENS` | AI 最大 token 數 | 2000 |
| `AI_TIMEOUT_MS` | AI 請求超時時間 | 30000 |
| `RATE_LIMIT_MAX_REQUESTS` | 速率限制 | 10 |

## 🐛 故障排除

### AI 助手無法使用

**問題**: 顯示 "AI 服務未配置"

**解決方案**:
1. 確認後端服務正在運行
2. 檢查 `backend/.env` 文件中的 `OPENAI_API_KEY` 是否正確設置
3. 重啟後端服務

### 編譯失敗

**問題**: PDF 預覽顯示錯誤

**解決方案**:
1. 檢查 LaTeX 語法是否正確
2. 確認 SwiftLaTeX 引擎已加載 (查看控制台)
3. 嘗試使用簡單的 LaTeX 文檔測試

### CORS 錯誤

**問題**: 前端無法連接後端

**解決方案**:
1. 確認後端服務運行在 `http://localhost:3001`
2. 確認前端運行在 `http://localhost:5173`
3. 檢查後端 CORS 配置

## 📝 開發指南

### 添加新的 LaTeX 命令補全

編輯 `src/components/Editor/LatexEditor.tsx` 中的 `suggestions` 數組。

### 自定義 AI Prompt

編輯 `backend/src/services/ai.ts` 中的 `LATEX_SYSTEM_PROMPT` 常量。

### 修改 UI 佈局

調整 `src/App.tsx` 中的佈局結構。

## 🔮 未來計劃

- [ ] 支持本地 GLM-4.7 模型
- [ ] 添加代碼片段庫
- [ ] 實現協作編輯
- [ ] 版本控制和歷史記錄
- [ ] 支持更多 LaTeX 包
- [ ] 導出多種格式

## 📄 授權

MIT License

## 🙏 致謝

- [SwiftLaTeX](https://www.swiftlatex.com/) - 離線 LaTeX 編譯引擎
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - 代碼編輯器
- [OpenAI](https://openai.com/) - AI 服務
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF 渲染

## 📞 支持

如有問題或建議，請提交 Issue。
