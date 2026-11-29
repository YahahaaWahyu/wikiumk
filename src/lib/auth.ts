import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins/admin";
import { defaultRoles } from "better-auth/plugins/admin/access";
import { prisma } from "./prisma";

// Nilai role di database memakai huruf besar ("ADMIN"/"USER") sedangkan peran
// bawaan plugin memakai huruf kecil — petakan ulang supaya izin endpoint
// admin plugin (set-role, ban, ...) dikenali untuk ADMIN.
const roles = { ADMIN: defaultRoles.admin, USER: defaultRoles.user };

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    admin({
      defaultRole: "USER",
      adminRoles: ["ADMIN"],
      roles,
    }),
  ],
});
