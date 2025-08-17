
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, AlignJustify } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
import { useOrg } from "@/contexts/OrgContext";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { signOut, user } = useAuth();
  const { settings } = useGlobalSettings();
  const { organizations, activeOrgId, setActiveOrgId, loading: orgLoading } = useOrg();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            {/* Mobile hamburger menu - more recognizable */}
            <SidebarTrigger className="md:hidden p-2 hover:bg-gray-100 rounded-md">
              <AlignJustify className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </SidebarTrigger>
            {/* Desktop sidebar toggle */}
            <SidebarTrigger className="hidden md:flex p-2 hover:bg-gray-100 rounded-md">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle sidebar</span>
            </SidebarTrigger>
            <h1 className="text-lg font-semibold truncate">{settings.companyInformation.name}</h1>
            {/* Organization switcher */}
            <div className="ml-3">
              <label className="sr-only" htmlFor="org-switcher">Organization</label>
              <select
                id="org-switcher"
                className="border rounded-md px-2 py-1 text-sm"
                value={activeOrgId || ''}
                onChange={(e) => setActiveOrgId(e.target.value || null)}
                disabled={orgLoading || organizations.length <= 1}
              >
                {organizations.length === 0 && (
                  <option value="">No organization</option>
                )}
                {organizations.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 hidden sm:block">
              Welcome, {user?.user_metadata?.first_name || user?.email}
            </span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
