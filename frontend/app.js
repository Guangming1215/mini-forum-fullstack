const API_BASE = location.hostname === "localhost" || location.hostname === "127.0.0.1"
  ? "http://localhost:3000/api"
  : "/api";

let token = localStorage.getItem("token") || "";
let currentUser = null;
let authMode = "login";
let activeCategory = "";

const authBar = document.getElementById("authBar");
const authPanel = document.getElementById("authPanel");
const authForm = document.getElementById("authForm");
const authMsg = document.getElementById("authMsg");
const usernameField = document.getElementById("usernameField");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const togglePostForm = document.getElementById("togglePostForm");
const postFormPanel = document.getElementById("postFormPanel");
const postForm = document.getElementById("postForm");
const postFormTitle = document.getElementById("postFormTitle");
const postsList = document.getElementById("postsList");

function headers(json = true) {
  const h = {};
  if (json) h["Content-Type"] = "application/json";
  if (token) h.Authorization = "Bearer " + token;
  return h;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "\x27": "&#39;"
  }[c]));
}

async function initAuth() {
  if (!token) {
    currentUser = null;
    renderAuth();
    return;
  }
  const res = await fetch(API_BASE + "/auth/me", { headers: headers(false) });
  if (!res.ok) {
    token = "";
    localStorage.removeItem("token");
    currentUser = null;
  } else {
    const data = await res.json();
    currentUser = data.user;
  }
  renderAuth();
}

function renderAuth() {
  if (currentUser) {
    authBar.innerHTML = "<span>@" + escapeHtml(currentUser.username) + "</span><button type=\"button\" id=\"logoutBtn\">登出</button>";
    document.getElementById("logoutBtn").onclick = () => {
      token = "";
      currentUser = null;
      localStorage.removeItem("token");
      postFormPanel.classList.add("hidden");
      renderAuth();
      loadPosts();
    };
    authPanel.classList.add("hidden");
    togglePostForm.classList.remove("hidden");
  } else {
    authBar.innerHTML = "<span>訪客模式</span>";
    authPanel.classList.remove("hidden");
    togglePostForm.classList.add("hidden");
    postFormPanel.classList.add("hidden");
  }
}

tabLogin.onclick = () => {
  authMode = "login";
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  usernameField.classList.add("hidden");
  authMsg.textContent = "";
};

tabRegister.onclick = () => {
  authMode = "register";
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  usernameField.classList.remove("hidden");
  authMsg.textContent = "";
};

authForm.onsubmit = async (e) => {
  e.preventDefault();
  authMsg.textContent = "";
  const fd = new FormData(authForm);
  const payload = { email: fd.get("email"), password: fd.get("password") };
  if (authMode === "register") payload.username = fd.get("username");

  const res = await fetch(API_BASE + "/auth/" + authMode, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    authMsg.textContent = data.message || "驗證失敗";
    return;
  }
  token = data.token;
  currentUser = data.user;
  localStorage.setItem("token", token);
  authForm.reset();
  renderAuth();
  loadPosts();
};

document.querySelectorAll("#categoryFilter button").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("#categoryFilter button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.cat;
    loadPosts();
  };
});

togglePostForm.onclick = () => {
  postForm.reset();
  postForm.elements.postId.value = "";
  postFormTitle.textContent = "發表新貼文";
  postFormPanel.classList.toggle("hidden");
};

document.getElementById("cancelPost").onclick = () => postFormPanel.classList.add("hidden");

postForm.onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(postForm);
  const postId = fd.get("postId");
  const payload = {
    category: fd.get("category"),
    title: fd.get("title"),
    content: fd.get("content")
  };
  const url = postId ? API_BASE + "/posts/" + postId : API_BASE + "/posts";
  const method = postId ? "PUT" : "POST";
  const res = await fetch(url, { method, headers: headers(true), body: JSON.stringify(payload) });
  if (!res.ok) return alert("儲存貼文失敗");
  postFormPanel.classList.add("hidden");
  loadPosts();
};

async function loadPosts() {
  const q = activeCategory ? "?category=" + encodeURIComponent(activeCategory) : "";
  const res = await fetch(API_BASE + "/posts" + q);
  const data = await res.json();
  postsList.innerHTML = "";

  for (const post of data.posts || []) {
    const isOwner = currentUser && post.author && post.author._id === currentUser.id;
    const el = document.createElement("article");
    el.className = "card post";
    el.innerHTML = `
      <div class="post-meta">
        <span class="badge">${escapeHtml(post.category)}</span>
        <span>@${escapeHtml(post.author?.username || "未知")}</span>
        <span>${new Date(post.createdAt).toLocaleString()}</span>
      </div>
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.content)}</p>
      ${isOwner ? `<div class="row">
        <button type="button" data-edit="${post._id}">編輯</button>
        <button type="button" class="danger" data-del="${post._id}">刪除</button>
      </div>` : ""}
      <div class="comments" id="comments-${post._id}"></div>
      ${currentUser ? `<form class="row comment-form" data-post="${post._id}">
        <input type="text" name="content" placeholder="寫下留言..." required style="flex:1" />
        <button type="submit">留言</button>
      </form>` : ""}
    `;

    if (isOwner) {
      el.querySelector("[data-edit]").onclick = () => {
        postForm.elements.postId.value = post._id;
        postForm.elements.category.value = post.category;
        postForm.elements.title.value = post.title;
        postForm.elements.content.value = post.content;
        postFormTitle.textContent = "編輯貼文";
        postFormPanel.classList.remove("hidden");
      };
      el.querySelector("[data-del]").onclick = async () => {
        if (!confirm("確定刪除這篇貼文？")) return;
        await fetch(API_BASE + "/posts/" + post._id, { method: "DELETE", headers: headers(false) });
        loadPosts();
      };
    }

    const cForm = el.querySelector(".comment-form");
    if (cForm) {
      cForm.onsubmit = async (e) => {
        e.preventDefault();
        const input = cForm.elements.content;
        const res = await fetch(API_BASE + "/comments/post/" + post._id, {
          method: "POST",
          headers: headers(true),
          body: JSON.stringify({ content: input.value })
        });
        if (res.ok) {
          input.value = "";
          loadComments(post._id);
        }
      };
    }

    postsList.appendChild(el);
    loadComments(post._id);
  }
}

async function loadComments(postId) {
  const res = await fetch(API_BASE + "/comments/post/" + postId);
  const data = await res.json();
  const box = document.getElementById("comments-" + postId);
  if (!box) return;
  box.innerHTML = (data.comments || []).map((c) => {
    const canDel = currentUser && c.author && c.author._id === currentUser.id;
    return `<div class="comment-item">
      <span><strong>@${escapeHtml(c.author?.username || "未知")}</strong>: ${escapeHtml(c.content)}</span>
      ${canDel ? `<button type="button" class="danger" data-cdel="${c._id}">刪除</button>` : ""}
    </div>`;
  }).join("");

  box.querySelectorAll("[data-cdel]").forEach((btn) => {
    btn.onclick = async () => {
      await fetch(API_BASE + "/comments/" + btn.dataset.cdel, { method: "DELETE", headers: headers(false) });
      loadComments(postId);
    };
  });
}

(async () => {
  await initAuth();
  loadPosts();
})();
