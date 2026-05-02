import { DefaultSession, DefaultUser } from "next-auth";
import { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      rol: string;
      tenantId: string;
      buildingId: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string;
    rol: string;
    tenantId: string;
    buildingId: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    rol: string;
    tenantId: string;
    buildingId: string;
  }
}
