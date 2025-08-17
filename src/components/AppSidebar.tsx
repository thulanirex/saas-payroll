
import { useState } from "react";
import { 
  Calendar, 
  FileText, 
  Settings, 
  List,
  ListCheck,
  CalendarDays,
  X,
  Users
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useGlobalSettings } from "@/hooks/useGlobalSettings";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const menuItems = [
  { title: "Dashboard", url: "/", icon: List },
  { title: "Employees", url: "/employees", icon: ListCheck },
  { title: "Payroll", url: "/payroll", icon: Calendar },
  { title: "Leave", url: "/leave", icon: CalendarDays },
  { title: "Reports", url: "/reports", icon: FileText },
  { title: "Templates", url: "/admin/templates", icon: FileText },
  { title: "Team", url: "/admin/team", icon: Users },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const location = useLocation();
  const { settings } = useGlobalSettings();
  const currentPath = location.pathname;
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-blue-100 text-blue-700 font-medium" : "hover:bg-gray-100 text-gray-700";

  // Get company initials from company name
  const getCompanyInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  const companyInitials = getCompanyInitials(settings.companyInformation.name);

  const handleLinkClick = () => {
    // Close mobile sidebar when a link is clicked
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleCloseMobile = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar 
      className={isCollapsed && !isMobile ? "w-14" : "w-64"} 
      collapsible="icon"
      variant={isMobile ? "sidebar" : "sidebar"}
    >
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
              {settings.companyInformation.logo ? (
                <img 
                  src={settings.companyInformation.logo} 
                  alt="Company Logo" 
                  className="w-8 h-8 rounded-lg object-contain"
                />
              ) : (
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{companyInitials}</span>
                </div>
              )}
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-gray-900 truncate text-base">{settings.companyInformation.name}</h2>
              </div>
            )}
          </div>
          {/* Close button for mobile */}
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCloseMobile}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close menu</span>
            </Button>
          )}
        </div>
        {(!isCollapsed || isMobile) && (
          <p className="text-xs text-gray-500 mt-2">Powered by Synergy Plus Business Solutions</p>
        )}
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => getNavCls({ isActive })}
                      onClick={handleLinkClick}
                    >
                      <item.icon className="h-4 w-4" />
                      {(!isCollapsed || isMobile) && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
