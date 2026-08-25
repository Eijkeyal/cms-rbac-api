import prisma from "../config/prisma.js";

export const createArticle = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const article = await prisma.article.create({
      data: {
        title,
        content,
        authorId: req.user.id,
        status: "DRAFT",
      },
    });

    return res.status(201).json({
      message: "Article created successfully",
      article,
    });
  } catch (error) {
    console.error("Create article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getArticles = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const where = {};

    if (req.user.role === "USER") {
      where.OR = [{ authorId: req.user.id }, { status: "PUBLISHED" }];
    }

    if (req.user.role === "EDITOR") {
      if (!req.user.permissions.includes("VIEW_ARTICLES")) {
        return res.status(403).json({
          message: "You do not have permission to view articles",
        });
      }
    }

    if (status) {
      where.status = status;
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.article.count({
        where,
      }),
    ]);

    return res.status(200).json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get articles error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getPublishedArticles = async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(200).json({
      articles,
    });
  } catch (error) {
    console.error("Get published articles error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getArticleById = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (req.user.role === "USER") {
      if (article.authorId !== req.user.id && article.status !== "PUBLISHED") {
        return res.status(403).json({
          message: "You can only view your own articles or published articles",
        });
      }
    }

    if (req.user.role === "EDITOR") {
      if (!req.user.permissions.includes("VIEW_ARTICLES")) {
        return res.status(403).json({
          message: "You do not have permission to view articles",
        });
      }
    }

    return res.status(200).json({
      article,
    });
  } catch (error) {
    console.error("Get article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const updateArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);
    const { title, content } = req.body;

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    if (!title && !content) {
      return res.status(400).json({
        message: "Title or content is required",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (req.user.role === "USER") {
      if (article.authorId !== req.user.id) {
        return res.status(403).json({
          message: "You can only update your own articles",
        });
      }

      if (!["DRAFT", "REJECTED"].includes(article.status)) {
        return res.status(400).json({
          message: `Cannot update article in ${article.status} status`,
        });
      }
    }

    if (req.user.role === "EDITOR") {
      if (!req.user.permissions.includes("EDIT_ARTICLES")) {
        return res.status(403).json({
          message: "You do not have permission to edit articles",
        });
      }
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(article.status === "REJECTED" && { status: "DRAFT" }),
      },
    });

    return res.status(200).json({
      message: "Article updated successfully",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Update article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const deleteArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (req.user.role === "USER" && article.authorId !== req.user.id) {
      return res.status(403).json({
        message: "You can only delete your own articles",
      });
    }

    await prisma.article.delete({
      where: {
        id: articleId,
      },
    });

    return res.status(200).json({
      message: "Article deleted successfully",
    });
  } catch (error) {
    console.error("Delete article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const submitArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (article.authorId !== req.user.id) {
      return res.status(403).json({
        message: "You can only submit your own articles",
      });
    }

    if (!["DRAFT", "REJECTED"].includes(article.status)) {
      return res.status(400).json({
        message: `Article cannot be submitted from ${article.status}`,
      });
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        status: "PENDING_REVIEW",
      },
    });

    return res.status(200).json({
      message: "Article submitted for review",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Submit article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const approveArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    if (
      req.user.role === "EDITOR" &&
      !req.user.permissions.includes("APPROVE_ARTICLES")
    ) {
      return res.status(403).json({
        message: "You do not have permission to approve articles",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (article.status !== "PENDING_REVIEW") {
      return res.status(400).json({
        message: "Only pending articles can be approved",
      });
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        status: "PUBLISHED",
      },
    });

    return res.status(200).json({
      message: "Article approved successfully",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Approve article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const rejectArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    if (
      req.user.role === "EDITOR" &&
      !req.user.permissions.includes("REJECT_ARTICLES")
    ) {
      return res.status(403).json({
        message: "You do not have permission to reject articles",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (article.status !== "PENDING_REVIEW") {
      return res.status(400).json({
        message: "Only pending articles can be rejected",
      });
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        status: "REJECTED",
      },
    });

    return res.status(200).json({
      message: "Article rejected successfully",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Reject article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const publishArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    if (
      req.user.role === "EDITOR" &&
      !req.user.permissions.includes("PUBLISH_ARTICLES")
    ) {
      return res.status(403).json({
        message: "You do not have permission to publish articles",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (article.status !== "PENDING_REVIEW") {
      return res.status(400).json({
        message: "Only pending articles can be published",
      });
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        status: "PUBLISHED",
      },
    });

    return res.status(200).json({
      message: "Article published successfully",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Publish article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const archiveArticle = async (req, res) => {
  try {
    const articleId = Number(req.params.id);

    if (!Number.isInteger(articleId)) {
      return res.status(400).json({
        message: "Invalid Article ID",
      });
    }

    if (
      req.user.role === "EDITOR" &&
      !req.user.permissions.includes("ARCHIVE_ARTICLES")
    ) {
      return res.status(403).json({
        message: "You do not have permission to archive articles",
      });
    }

    const article = await prisma.article.findUnique({
      where: {
        id: articleId,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    if (article.status !== "PUBLISHED") {
      return res.status(400).json({
        message: "Only published articles can be archived",
      });
    }

    const updatedArticle = await prisma.article.update({
      where: {
        id: articleId,
      },
      data: {
        status: "ARCHIVED",
      },
    });

    return res.status(200).json({
      message: "Article archived successfully",
      article: updatedArticle,
    });
  } catch (error) {
    console.error("Archive article error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
