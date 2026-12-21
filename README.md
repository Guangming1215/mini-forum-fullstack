# mini-forum-fullstack

## 專案簡介
具備使用者認證、貼文 CRUD、留言互動與權限控管的互動式全端論壇。

## 架構與雲端設定
Browser (HTML / CSS / JS)
   │  同網域 HTTPS (https://mini-forum-fullstack.onrender.com)
   ▼
Render Web Service (Node.js + Express.js)
   ├── express.static -> ../frontend
   ├── /api/auth, /api/posts, /api/comments (JWT Middleware)
   └── mongoose.connect(MONGODB_URI)
          │
          ▼
MongoDB Atlas (mini_forum, IP Access List: 0.0.0.0/0)
