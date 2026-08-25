import prisma from "../config/prisma.js";

export const hasRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication Required",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access Denied",
        requiredRoles: roles,
        yourRole: req.user.role,
      });
    }

    next();
  };
};

export const hasPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication Required",
      });
    }

    if (req.user.role === "SUPER_ADMIN") {
      return next();
    }

    if (
      req.user.role === "EDITOR" &&
      req.user.permissions?.includes(permission)
    ) {
      return next();
    }

    return res.status(403).json({
      message: "Access Denied",
      requiredPermission: permission,
      yourRole: req.user.role,
    });
  };
};

export const isArticleOwner = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication Required",
      });
    }

    if (req.user.role === "SUPER_ADMIN") {
      return next();
    }

    if (
      req.user.role === "EDITOR" &&
      req.user.permissions?.includes("EDIT_ARTICLES")
    ) {
      return next();
    }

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
      select: {
        authorId: true,
      },
    });

    if (!article) {
      return res.status(404).json({
        message: "Article Not Found",
      });
    }

    if (article.authorId !== req.user.id) {
      return res.status(403).json({
        message: "You can only access your own articles",
        yourId: req.user.id,
        authorId: article.authorId,
      });
    }

    next();
  } catch (error) {
    console.error("Ownership error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
