import { WEBSITE_SECTIONS } from "@/lib/admin/website-sections";
import type { AdminPermissionDefinition } from "@/types";

export const ADMIN_BASE_PERMISSIONS: AdminPermissionDefinition[] = [
  { key: "bookings", label: "Bookings", group: "Operations" },
  { key: "themes", label: "Custom theme", group: "Website CMS" },
  { key: "marketing", label: "Marketing", group: "Website CMS" },
  { key: "marketing-video", label: "Marketing video", group: "Website CMS" },
  { key: "inquiries", label: "Inquiries CRM", group: "CRM" },
  { key: "enquiries", label: "Enquiries", group: "CRM" },
  { key: "packages", label: "Packages", group: "Inventory" },
  { key: "customers", label: "Customers", group: "Accounts" },
  { key: "flight-search", label: "Flight search", group: "Analytics" },
];

export const ADMIN_PAGE_PERMISSIONS: AdminPermissionDefinition[] = [
  ...ADMIN_BASE_PERMISSIONS,
  ...WEBSITE_SECTIONS.map((section) => ({
    key: `websites/${section.slug}`,
    label: `Manage websites · ${section.label}`,
    group: "Website CMS",
  })),
];

export function permissionForAdminPath(pathname: string): string | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/dashboard")) return "bookings";
  if (pathname.startsWith("/admin/profile")) return null;
  if (pathname.startsWith("/admin/bookings")) return "bookings";
  if (pathname.startsWith("/admin/themes")) return "themes";
  if (pathname.startsWith("/admin/marketing-video")) return "marketing-video";
  if (pathname.startsWith("/admin/marketing")) return "marketing";
  if (pathname.startsWith("/admin/inquiries")) return "inquiries";
  if (pathname.startsWith("/admin/enquiries")) return "enquiries";
  if (pathname.startsWith("/admin/packages")) return "packages";
  if (pathname.startsWith("/admin/customers")) return "customers";
  if (pathname.startsWith("/admin/flight-search")) return "flight-search";
  if (pathname.startsWith("/admin/websites/")) {
    const section = pathname.replace("/admin/websites/", "").split("/")[0];
    return section ? `websites/${section}` : "websites/general";
  }
  if (pathname.startsWith("/admin/websites")) return "websites/general";
  if (pathname.startsWith("/admin/access/")) return null;
  return null;
}
