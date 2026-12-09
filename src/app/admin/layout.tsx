import { adminPageSession } from "@/lib/server/admin-view";
import { AdminNav } from "@/components/admin-nav";
import { adminSectionGroups } from "./sections";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await adminPageSession();
  const groups: { group: string; items: { href: string; label: string }[] }[] =
    (await adminSectionGroups()).map(({ group, sections }) => ({
      group,
      items: sections.map(({ href, label }) => ({ href, label })),
    }));
  if (process.env.NODE_ENV === "development") {
    const design = { href: "/design-system", label: "Design system" };
    const system = groups.find(({ group }) => group === "System");
    if (system) system.items.push(design);
    else groups.push({ group: "System", items: [design] });
  }
  return (
    <div data-admin className="space-y-8">
      <AdminNav
        label="Administrator navigation"
        overview={{ href: "/admin", label: "Overview" }}
        groups={groups}
      />
      {children}
    </div>
  );
}
