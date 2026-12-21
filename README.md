# mini-forum-fullstack

#小型論壇

一個以 **Express.js + MongoDB Atlas (Mongoose) + 純 HTML/CSS/JavaScript** 實作的全端小型論壇專案。後端透過 `express.static` 在同網域託管前端靜態檔，並部署於 Render Web Service。

- **線上展示網址**：https://mini-forum-fullstack.onrender.com
- **GitHub 儲存庫**：https://github.com/Guangming1215/mini-forum-fullstack

---

## 專案簡介

本專案實作了完整的使用者認證與論壇討論流程，支援訪客瀏覽與會員互動：

- **帳號認證**：註冊、登入、登出，採用 JWT Bearer Token 進行驗證與狀態維持。
- **貼文管理 (CRUD)**：支援新增、檢視、編輯、刪除貼文，並可依分類（`全部`、`閒聊`、`技術`、`發問`）篩選。
- **留言互動**：會員可於貼文下方新增與刪除自己的留言。
- **權限與安全**：僅作者本人可編輯／刪除自己的貼文與留言；前端具備基本的 XSS 字串跳脫處理，並透過環境變數管理資料庫連線與金鑰。

---

## 系統架構圖

```text
Browser (純 HTML / CSS / JavaScript)
   │  同網域 HTTPS ([https://mini-forum-fullstack.onrender.com](https://mini-forum-fullstack.onrender.com))
   ▼
Render Web Service (Node.js + Express.js)
   ├── express.static('../frontend')   # 託管前端靜態頁面
   ├── /api/health                     # 服務健康檢查
   ├── /api/auth                       # 註冊、登入、取得當前使用者
   ├── /api/posts                      # 貼文列表、篩選與 CRUD
   ├── /api/comments                   # 留言查詢、新增與刪除
   └── Mongoose ODM (MONGODB_URI)
          │
          ▼
MongoDB Atlas (Collections: User / Post / Comment)
```

---

##環境變數設定
在 backend/ 目錄下建立 .env 檔案，填入以下變數

PORT=3000
MONGODB_URI=(你的_MongoDB_Atlas_連線字串)
JWT_SECRET=(你的_JWT_密鑰)
CORS_ORIGIN=http://localhost:3000

---

##本機啟動方式
請依照以下步驟啟動後端伺服器：
# 1. 進入後端目錄並安裝相依套件
cd backend
npm install

# 2. 啟動伺服器（Express 會同步託管 ../frontend）
npm start

啟動成功後，終端機會顯示 MongoDB Atlas connected 與 Server running on port 3000。

接著請使用瀏覽器開啟 http://localhost:3000 進行操作。
