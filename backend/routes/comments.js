const router = require("express").Router();
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const auth = require("../middleware/auth");

router.get("/post/:postId", async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate("author", "username")
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (err) {
    res.status(400).json({ message: "讀取留言失敗" });
  }
});

router.post("/post/:postId", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "找不到對應貼文" });
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "留言內容不能為空" });
    const comment = await Comment.create({
      content,
      post: post._id,
      author: req.user.id
    });
    await comment.populate("author", "username");
    res.status(201).json({ comment });
  } catch (err) {
    res.status(400).json({ message: "新增留言失敗" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "找不到留言" });
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "只能刪除自己的留言" });
    }
    await comment.deleteOne();
    res.json({ message: "留言已刪除" });
  } catch (err) {
    res.status(400).json({ message: "刪除留言失敗" });
  }
});

module.exports = router;
