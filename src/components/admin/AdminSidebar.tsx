import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Calendar,
  MessageSquare,
  Settings,
  User,
  ImageIcon,
  Star,
} from 'lucide-react';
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
} from '@/components/ui/sidebar';
import bushLogo from '@/assets/bush-logo.png';

const menuItems = [
  { title: 'Dashboard', url: '/admin', icon: LayoutDashboard },
  { title: 'Packages', url: '/admin/packages', icon: Package },
  { title: 'Bookings', url: '/admin/bookings', icon: Calendar },
  { title: 'Contacts', url: '/admin/contacts', icon: MessageSquare },
  { title: 'Comments', url: '/admin/reviews', icon: Star },
  { title: 'Images', url: '/admin/gallery', icon: ImageIcon },
  { title: 'Site Settings', url: '/admin/settings', icon: Settings },
  { title: 'My Account', url: '/admin/account', icon: User },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const collapsed = state === 'collapsed';

  const isActive = (url: string) => {
    if (url === '/admin') return location.pathname === url;
    return location.pathname.startsWith(url);
  };

  return (
    <Sidebar className={`${collapsed ? 'w-16' : 'w-64'} bg-card border-r border-border`} collapsible="icon">
      <SidebarContent className="bg-card">
        <div className={`p-4 border-b border-border ${collapsed ? 'flex justify-center' : ''}`}>
          <img 
            src={bushLogo} 
            alt="Bush & Wine Adventures" 
            className={collapsed ? 'h-8 w-auto' : 'h-12 w-auto'}
          />
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className={`${collapsed ? 'sr-only' : ''} text-muted-foreground`}>
            Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        isActive
                          ? 'bg-primary text-primary-foreground font-medium'
                          : 'text-foreground hover:bg-accent hover:text-accent-foreground'
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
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
