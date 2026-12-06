import { PortalNav } from "@/components/PortalNav";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getAdminConsoleData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminTrashPage() {
  const data = await getAdminConsoleData();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <PortalNav
        userName={data.userName}
        role="ADMIN"
        avatarEmoji={data.userAvatarEmoji}
        subtitle="Platform & Curriculum Governance"
      />
      <AdminDashboardClient
        stats={data.stats}
        users={data.users}
        trashedUsers={data.trashedUsers}
        yearArchives={data.yearArchives}
        graduatedAlumni={data.graduatedAlumni}
        suggestedNextYearName={data.suggestedNextYearName}
        lessons={data.lessons}
        safetyConfig={data.safetyConfig}
        currentAdminId={data.currentAdminId}
        initialSection="TRASH"
      />
    </div>
  );
}
