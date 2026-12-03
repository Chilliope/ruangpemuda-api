import { submitArticle, reviewArticle } from '../services/article-service.js';

export async function store(req, res) {
  const article = await submitArticle({
    organizationId: Number(req.params.organizationId),
    userId: req.user.id,
    ...req.body,
  });
  res.status(201).json({
    success: true,
    message: 'Article submitted for editorial review.',
    data: article,
  });
}

export async function moderate(req, res) {
  const decision = req.params.decision;
  const article = await reviewArticle({
    articleId: Number(req.params.id),
    reviewerId: req.user.id,
    decision,
    note: req.body?.note,
  });
  res.json({ success: true, data: article });
}
