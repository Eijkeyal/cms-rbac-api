const validate = (schema) => {
  return (req, res, next) => {
    try {
      const result = schema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          message: "Validation failed",
          errors: result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }
      req.body = result.data;
      next();
    } catch (error) {
      console.error("Validation middleware error:", error);
      return res.status(500).json({
        message: "Internal server error during validation",
      });
    }
  };
};

export default validate;
//request.params and request.query