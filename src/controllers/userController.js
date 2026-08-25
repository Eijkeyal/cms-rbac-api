import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";

export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        permissions: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return res.status(200).json({ users });
  } catch (error) {
    console.error("Get Users Error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
export const getUserById = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (!Number.isInteger(userId)) {
      return res.status(400).json({
        message: "Invalid User ID",
      });
    }
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        permission: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error("Get user Error", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
export const createEditor = async (req, res) => {
  try {
    const { name, email, password, permissions } = req.body;
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    if (existingUser) {
      return res.status(409).json({
        message: "users with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const editor = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "EDITOR",
        permissions: permissions || [],
        isActive: true,
        isVerified: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        permissions: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
    });
    return res.status(201).json({
      message: "Editor Created Successfully",
      editor,
    });
  } catch (error) {
    console.log("Create Editor error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
export const updateUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { name, role, permission, isActive, password } = req.body;
    if (!Number.isInteger(userId)) {
      return res.status(400).json({
        message: "Invalid User ID",
      });
    }
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    if (
      !existingUser.role === "SUPER_ADMIN" &&
      role &&
      role !== "SUPER_ADMIN"
    ) {
      return res.status(400).json({
        message: "Cnnot change Super Admin role",
      });
    }
    const updateData = {};
    if (name) updateData.name = name;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role) {
      updateData.role = role;
      if (role === "EDITOR" && (!permission || permission.length === 0)) {
        return res.status(400).json({
          message: "Editor must have atleast on permission",
        });
      }
    }
    if (permission) {
      const targetRole = role || existingUser.role;
      if (targetRole === "EDITOR") {
        if (permission.length === 0) {
          return res.status(400).json({
            message: "Editor must have atleast one permission",
          });
        }
        updateData.permission = permission;
      } else {
        updateData.permission = [];
      }
    }
    if (password) {
      updateData.password = await bcrypt.hash(password, hash);
    }
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        permissions: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return res.status(200).json({
      message: "User updated Successfully",
      user: updateUser,
    });
  } catch (error) {
    console.error("Update user error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
export const deactivateUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (!Number.isInteger(userId)) {
      return res.status(400).json({
        message: "Invalid User ID",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    if (existingUser.role === "SUPER_ADMIN") {
      return res.status(400).json({
        message: "Cannot deactivate SUPER_ADMIN",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !existingUser.isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    return res.status(200).json({
      message: `User ${updatedUser.isActive ? "activated" : "deactivated"} successfully`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Deactivate user error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
export const deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (!Number.isInteger(userId)) {
      return res.status(400).json({
        message: "Invalid User ID",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    if (existingUser.role === "SUPER_ADMIN") {
      return res.status(400).json({
        message: "Cannot delete SUPER_ADMIN",
      });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
