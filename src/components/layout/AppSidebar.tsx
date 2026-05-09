import React from "react";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  PlusCircle, 
  Video, 
  History, 
  Settings, 
  LogOut,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProjects } from "@/store/ProjectStore";

const items = [
  { title: "Tableau de Bord", icon: LayoutDashboard, id: "dashboard" },
  { title: "Nouveau Projet", icon: PlusCircle, id: "new-project" },
  { title: "Mes Vidéos", icon: Video, id: "my-videos" },
  { title: "Historique", icon: History, id: "history" },
];

export function AppSidebar() {
  const { currentView, setCurrentView } = useProjects();

  return (
    <Sidebar collapsible="icon" className="border-r border-border/40 glass">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,0,0,0.1)] group-data-[collapsible=icon]:size-8transition-transform hover:scale-105 duration-300">
            <Zap className="size-5 fill-current" />
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="font-black leading-none tracking-tighter text-lg">SmartCut</span>
            <span className="text-[9px] font-black text-primary/60 uppercase tracking-[0.2em] leading-none">Studio Engine</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden px-3 text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => setCurrentView(item.id)}
                    isActive={currentView === item.id}
                    tooltip={item.title}
                    className={cn(
                      "h-11 rounded-xl transition-all duration-200 px-3",
                      currentView === item.id 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <item.icon className={cn("size-4", currentView === item.id ? "fill-current/20" : "")} />
                    <span className="font-bold text-sm">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Paramètres">
                  <Settings className="size-4" />
                  <span>Paramètres</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/50">
         <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
            <div className="size-8 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold">JD</div>
            <div className="flex flex-col gap-0.5 overflow-hidden group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-medium leading-none">Utilisateur Pro</span>
              <span className="text-[10px] text-muted-foreground truncate italic">Premium Plan</span>
            </div>
            <LogOut className="size-3.5 ml-auto text-muted-foreground hover:text-destructive transition-colors cursor-pointer group-data-[collapsible=icon]:hidden" />
         </div>
      </SidebarFooter>
    </Sidebar>
  );
}
