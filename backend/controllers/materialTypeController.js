import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const getAllMaterialTypes = async (req, res) => {
  try {
    const types = await prisma.materialtype.findMany({
      include: {
        studymaterial: true,
      },
    });
    res.json(types);
  } catch (error) {
    console.error("Error fetching types:", error);
    res.status(500).json({ error: "Failed to fetch types" });
  }
};
