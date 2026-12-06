import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getPortalHome, UserRole } from "@/lib/constants";
import { LoginClient } from "./LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect(getPortalHome(user.role as UserRole));
  }
  return <LoginClient />;
}
