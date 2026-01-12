# AI LaTeX 編輯器後端服務

基於 Express + TypeScript 的後端服務，為 LaTeX 編輯器提供 AI 代碼生成功能。

## 功能特性

- 🤖 OpenAI GPT-4o-mini 集成
- 📝 自然語言轉 LaTeX 代碼
- 🔒 安全性中間件 (Helmet, CORS, Rate Limiting)
- ✅ 基礎的 LaTeX 代碼驗證
- 📊 API 使用統計

## 環境要求

- Node.js 18+
- npm 或 yarn
- OpenAI API 密鑰

## 安裝步驟

1. **安裝依賴**
   ```bash
   npm install
   ```

2. **配置環境變數**
   
   複製 `.env.example` 為 `.env`：
   ```bash
   copy .env.example .env
   ```

   編輯 `.env` 文件，添加您的 OpenAI API 密鑰：
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3001
   NODE_ENV=development
   ```

   > ⚠️ **重要**: 請勿將 `.env` 文件提交到版本控制系統

3. **獲取 OpenAI API 密鑰**
   
   訪問 [OpenAI Platform](https://platform.openai.com/api-keys) 創建 API 密鑰

## 運行服務

### 開發模式
```bash
npm run dev
```

服務將在 `http://localhost:3001` 啟動，並支持熱重載。

### 生產模式
```bash
npm run build
npm start
```

## API 端點

### 1. 生成 LaTeX 代碼
```http
POST /api/ai/generate
Content-Type: application/json

{
  "prompt": "畫一個紅色的圓",
  "maxTokens": 2000,
  "temperature": 0.7
}
```

**響應**:
```json
{
  "success": true,
  "latex": "% 需要 tikz 包\n\\begin{tikzpicture}\n  \\draw[red, fill=red] (0,0) circle (1cm);\n\\end{tikzpicture}",
  "usage": {
    "promptTokens": 15,
    "completionTokens": 45,
    "totalTokens": 60
  }
}
```

### 2. 檢查 AI 服務狀態
```http
GET /api/ai/status
```

**響應**:
```json
{
  "success": true,
  "configured": true,
  "model": "gpt-4o-mini",
  "message": "AI service is configured and ready"
}
```

### 3. 健康檢查
```http
GET /health
```

**響應**:
```json
{
  "status": "ok",
  "timestamp": "2026-01-12T11:42:00.000Z"
}
```

## 安全性配置

### CORS
- 開發環境: 允許 `http://localhost:5173`
- 生產環境: 通過 `FRONTEND_URL` 環境變數配置

### 速率限制
- 默認: 每分鐘 10 次請求
- 可通過環境變數調整:
  - `RATE_LIMIT_WINDOW_MS`: 時間窗口（毫秒）
  - `RATE_LIMIT_MAX_REQUESTS`: 最大請求數

### Helmet
自動啟用多項安全頭部，包括:
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection

## 成本控制

GPT-4o-mini 按 token 計費，建議:

1. **設置 Token 限制**
   ```env
   MAX_TOKENS=2000
   ```

2. **監控使用量**
   - 每次響應都包含 `usage` 字段
   - 定期檢查 OpenAI 控制台

3. **設置請求頻率限制**
   ```env
   RATE_LIMIT_MAX_REQUESTS=10
   ```

## 故障排除

### API 密鑰未配置
```
AI service is not configured (missing API key)
```
**解決方案**: 在 `.env` 文件中設置 `OPENAI_API_KEY`

### CORS 錯誤
```
Access to fetch at 'http://localhost:3001/api/ai/generate' from origin 'http://localhost:5173' has been blocked by CORS policy
```
**解決方案**: 確認 CORS 配置正確，開發環境應允許 `http://localhost:5173`

### 速率限制
```
Too many requests from this IP, please try again later.
```
**解決方案**: 等待一分鐘或調整速率限制配置

## 開發指南

### 項目結構
```
backend/
├── src/
│   ├── routes/
│   │   └── ai.ts          # AI API 路由
│   ├── services/
│   │   └── ai.ts          # AI 服務層
│   └── server.ts          # Express 伺服器
├── .env.example           # 環境變數範例
├── package.json
└── tsconfig.json
```

### 添加新的 AI 功能

1. 在 `src/services/ai.ts` 中添加新函數
2. 在 `src/routes/ai.ts` 中創建新端點
3. 更新類型定義

### 自定義 Prompt

編輯 `src/services/ai.ts` 中的 `LATEX_SYSTEM_PROMPT` 常量來調整 AI 行為。

## 授權

MIT
