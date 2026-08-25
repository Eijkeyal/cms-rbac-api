import { z } from "zod";

export const createEditorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),

  email: z.string().email("Invalid Email address"),

  password: z.string().min(8, "Password must be at least 8 characters"),

  permissions: z
    .array(
      z.enum([
        "VIEW_ARTICLES",
        "EDIT_ARTICLES",
        "APPROVE_ARTICLES",
        "REJECT_ARTICLES",
        "PUBLISH_ARTICLES",
        "ARCHIVE_ARTICLES",
      ]),
    )
    .default([]),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),

  role: z.enum(["SUPER_ADMIN", "EDITOR", "USER"]).optional(),

  permissions: z
    .array(
      z.enum([
        "VIEW_ARTICLES",
        "EDIT_ARTICLES",
        "APPROVE_ARTICLES",
        "REJECT_ARTICLES",
        "PUBLISH_ARTICLES",
        "ARCHIVE_ARTICLES",
      ]),
    )
    .optional(),
});
