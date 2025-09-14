import { PrismaClient } from "@prisma/client";
import { encodeId, decodeId } from "../lib/secure.js";

const prisma = new PrismaClient();

export const createRole = async (req, res) => {
    try {
        const { name } = req.body;
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            })
        }
        if (!req.user.role == "ADMIN") {
            return res.status(401).json({
                success: false,
                message: "Admin role required"
            })
        }

        const role = await prisma.role.create({
            data: {
                name,

            },
            // select: {

            //     name: true
            // }
        });
        const responseData = {
            ...role,
            role_id: encodeId(role.role_id) 
        };


        return res.status(201).json({
            success: true,
            data: responseData

        });
    } catch (error) {
        console.log("Error in the createRole controller:", error);
        return res.status(500).json({
            success: false,
            message: "Error creating role"
        })
    }

}

export const updateRole = async (req, res) => {
    try {
        const { roleId } = req.params;
        const { name } = req.body;
        const role_id = decodeId(roleId);


        const existingRole = await prisma.role.findUnique({
            where: { role_id: role_id }
        });

        if (!existingRole) {
            return res.status(400).json({
                success: false,
                message: "Role not found"
            })
        }

        const role = await prisma.role.update({
            where: { role_id: role_id },
            data: {
                name,
            }
        })

          const responseData = {
            ...role,
            role_id: encodeId(role.role_id) 
        };

        return res.status(200).json({
            success: true,
            data: responseData
        })

    } catch (error) {
        console.error("Error in the update role controller:", error);
        return res.status(500).json({
            success: false,
            message: "Error updating role"
        })
    }
}

export const getAllRoles = async (req, res) => {
    try {
        const roles = await prisma.role.findMany({
            select: {
                role_id: true,
                name: true
            }
        });
        
        const responseData = roles.map(role => ({
            ...role,
            role_id: encodeId(role.role_id) 
        }));
        return res.status(200).json({
            success: true,
            data: responseData
        })
    } catch (error) {
        console.error("Error in the getAllRoles controller:", error);
        return res.status(500).json({
            success:false,
            message: "Error in fetching roles"
        })
    }
  
}

export const deleteRole = async (req, res) => {
  const { roleId } = req.params;
  const role_id = decodeId(roleId);
  try {
    const role = await prisma.role.delete({
      where: { role_id: role_id }
    });
    return res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    console.error("Error in the deleteRole controller:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting role"
    });
  }
}
