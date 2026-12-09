"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { matchesRoute } from "@/components/app-shell";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string };

// English labels come from the server; this component only marks the current page.
// One row: the overview, then each group. A group with several pages opens a
// small menu (on hover or click), so every page is one choice away.
export function AdminNav({
  label,
  overview,
  groups,
}: {
  label: string;
  overview: Item;
  groups: { group: string; items: Item[] }[];
}) {
  const pathname = usePathname();
  const current = groups.find(({ items }) =>
    items.some(({ href }) => matchesRoute(pathname, href)),
  );
  const active = "bg-secondary text-secondary-foreground";
  const single = ({ href, label: text }: Item, isCurrent: boolean) => (
    <NavigationMenuLink
      asChild
      active={isCurrent}
      className={cn(navigationMenuTriggerStyle(), isCurrent && active)}
    >
      <Link href={href} aria-current={isCurrent ? "page" : undefined}>
        {text}
      </Link>
    </NavigationMenuLink>
  );
  return (
    <NavigationMenu
      aria-label={label}
      viewport={false}
      className="z-30 justify-start"
    >
      <NavigationMenuList className="flex-wrap justify-start">
        <NavigationMenuItem>
          {single(overview, pathname === overview.href)}
        </NavigationMenuItem>
        {groups.map(({ group, items }) => (
          <NavigationMenuItem key={group} className="max-md:static">
            {items.length === 1 ? (
              // A one-page group links straight to its page.
              single(items[0], current?.group === group)
            ) : (
              <>
                <NavigationMenuTrigger
                  className={cn(current?.group === group && active)}
                >
                  {group}
                </NavigationMenuTrigger>
                {/* Below md it floats under the whole list (Radix wraps it in a relative box), not under its own item. */}
                <NavigationMenuContent className="max-md:absolute max-md:inset-x-0 max-md:z-50">
                  <ul className="grid gap-0.5 md:w-56">
                    {items.map(({ href, label: text }) => {
                      const isCurrent = matchesRoute(pathname, href);
                      return (
                        <li key={href}>
                          <NavigationMenuLink
                            asChild
                            active={isCurrent}
                            className="data-active:bg-secondary data-active:text-secondary-foreground"
                          >
                            <Link
                              href={href}
                              aria-current={isCurrent ? "page" : undefined}
                            >
                              {text}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      );
                    })}
                  </ul>
                </NavigationMenuContent>
              </>
            )}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
