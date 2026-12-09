import { PageMessages } from "@/components/page-messages";
import { getFormatter } from "next-intl/server";
import { PageHeader } from "@/components/page-patterns";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminPageSession } from "@/lib/server/admin-view";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { administratorDashboard } from "@/lib/server/reports";
import { adminSectionGroups } from "./sections";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Administration" };
}
export default async function AdminPage() {
  await adminPageSession();
  const format = await getFormatter();
  const metrics = await administratorDashboard();
  const groups = await adminSectionGroups();
  return (
    <PageMessages path="/admin">
      <div className="page-stack">
        <PageHeader
          title="Overview"
          description="Account access, credits and operational reports."
        />
        <section aria-labelledby="admin-metrics">
          <h2 id="admin-metrics" className="sr-only">
            Overview
          </h2>
          <Card className="py-4">
            <CardContent>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  ["Application profiles", metrics.profiles],
                  ["Active admins", metrics.admins],
                  ["Suspended accounts", metrics.suspended],
                  ["Recorded errors · 24h", metrics.runtimeErrors],
                  ["Audited changes · 24h", metrics.auditedChanges],
                ].map(([label, count]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="break-all text-2xl tabular-nums">
                      {typeof count === "number" ? format.number(count) : count}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
          <p className="mt-2 text-sm text-muted-foreground">
            Profiles count accounts that have signed in at least once. Error
            totals include stored events only.
          </p>
        </section>
        {/* One card per group; every page is one click away. */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map(({ group, sections }) => (
            <Card key={group} className="gap-2 py-4">
              <CardHeader>
                <CardTitle>
                  <h2 className="text-base font-semibold">{group}</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-2">
                <ul className="space-y-0.5">
                  {sections.map(({ href, label, description }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="group flex items-start gap-2 rounded-md px-2 py-1.5 outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <span className="min-w-0 flex-1">
                          {/* A one-page group is already named by its heading. */}
                          <span
                            className={cn(
                              "block font-medium",
                              label === group && "sr-only",
                            )}
                          >
                            {label}
                          </span>
                          <span className="block text-sm text-muted-foreground">
                            {description}
                          </span>
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground rtl:rotate-180"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageMessages>
  );
}
