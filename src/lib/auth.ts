import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins/admin";
import { defaultRoles } from "better-auth/plugins/admin/access";
import { prisma } from "./prisma";

// Nilai role di database memakai huruf besar ("ADMIN"/"USER") sedangkan peran
// bawaan plugin memakai huruf kecil — petakan ulang supaya izin endpoint
// admin plugin (set-role, ban, ...) dikenali untuk ADMIN.
const roles = { ADMIN: defaultRoles.admin, USER: defaultRoles.user };

export function configuredSiteOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: () => {
    const origin = configuredSiteOrigin();
    return origin ? [origin] : [];
  },
  emailAndPassword: {
    enabled: true,
  },
  session: {
    // Simpan cache sesi bertanda tangan di cookie 60 detik supaya endpoint forum
    // tidak memukul tabel session pada setiap permintaan di puncak trafik.
    cookieCache: {
      enabled: true,
      maxAge: 60,
    },
  },
  plugins: [
    admin({
      defaultRole: "USER",
      adminRoles: ["ADMIN"],
      roles,
    }),
  ],
});
