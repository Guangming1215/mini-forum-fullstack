const router = require("express").Router();
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const auth = require("../middleware/auth");

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    const posts = await Post.find(filter)
      .populate("author", "username")
      .sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ message: "讀取貼文失敗", error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", "username");
    if (!post) return res.status(404).json({ message: "找不到貼文" });
    res.json({ post });
  } catch (err) {
    res.status(400).json({ message: "無效的貼文 ID" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "標題與內容為必填" });
    }
    const post = await Post.create({
      title,
      content,
      category: category || "閒聊",
      author: req.user.id
    });
    await post.populate("author", "username");
    res.status(201).json({ post });
  } catch (err) {
    res.status(500).json({ message: "發文失敗", error: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "找不到貼文" });
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "只能編輯自己的貼文" });
    }
    const { title, content, category } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (category !== undefined) post.category = category;
    await post.save();
    await post.populate("author", "username");
    res.json({ post });
  } catch (err) {
    res.status(400).json({ message: "更新貼文失敗" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "找不到貼文" });
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "只能刪除自己的貼文" });
    }
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.json({ message: "貼文與相關留言已刪除" });
  } catch (err) {
    res.status(400).json({ message: "刪除貼文失敗" });
  }
});

module.exports = router;
