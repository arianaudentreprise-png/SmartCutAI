import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Clapperboard, 
  Settings, 
  Scissors, 
  Video,
  CreditCard,
  Plus,
  Search,
  ChevronDown,
  Sparkles,
  Layers,
  History
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Sidebar({ className }: { className?: string }) {
  const mainNav = [
    { icon: Search, label: "Recherche", active: false, shortcut: "⌘K" },
    { icon: Video, label: "Vue d'ensemble", active: true },
    { icon: Clapperboard, label: "Mes Projets", active: false },
    { icon: History, label: "Historique", active: false },
  ];

  const tools = [
    { icon: Scissors, label: "Montage Auto", color: "text-blue-500" },
    { icon: Sparkles, label: "Sous-titres IA", color: "text-purple-500" },
    { icon: Layers, label: "Export Vertical", color: "text-orange-500" },
  ];

  const workspace = { name: "SmartCut Studio", plan: "Pro" };

  return (
    <div className={cn("hidden md:flex flex-col w-64 bg-background border-r h-screen sticky top-0 font-sans", className)} id="sidebar">
      {/* Workspace Switcher */}
      <div className="p-3">
        <button className="flex items-center justify-between w-full p-2 hover:bg-secondary/80 rounded-md transition-colors group" id="workspace-switcher">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary text-primary-foreground rounded flex items-center justify-center font-bold text-[10px]">
              SC
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold leading-tight">{workspace.name}</p>
              <p className="text-[10px] text-muted-foreground">{workspace.plan} Plan</p>
            </div>
          </div>
          <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
        </button>
      </div>
      
      {/* Search & Main Nav */}
      <div className="px-3 py-2 space-y-0.5">
        {mainNav.map((item) => (
          <button
            key={item.label}
            className={cn(
              "flex items-center justify-between w-full px-2 py-1.5 text-xs font-medium rounded-md transition-all duration-200 group",
              item.active 
                ? "bg-secondary text-primary" 
                : "text-muted-foreground hover:bg-secondary/50 hover:text-primary"
            )}
            id={`nav-${item.label.toLowerCase()}`}
          >
            <div className="flex items-center gap-2.5">
              <item.icon className={cn("w-3.5 h-3.5", item.active ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
              {item.label}
            </div>
            {item.shortcut && <span className="text-[9px] text-muted-foreground font-mono">{item.shortcut}</span>}
          </button>
        ))}
      </div>

      <div className="mt-4 px-5">
        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-2">Automations</p>
      </div>

      <div className="px-3 space-y-0.5">
        {tools.map((tool) => (
          <button
            key={tool.label}
            className="flex items-center gap-2.5 w-full px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary/50 hover:text-primary rounded-md transition-all group"
          >
            <tool.icon className={cn("w-3.5 h-3.5", tool.color)} />
            {tool.label}
          </button>
        ))}
      </div>
      
      <div className="mt-auto p-4 border-t border-border/50">
        <div className="bg-secondary/30 rounded-lg p-3 border border-border/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-muted-foreground/70">Usage</span>
            <span className="text-[10px] font-bold">80%</span>
          </div>
          <div className="h-1 w-full bg-muted rounded-full overflow-hidden mb-2">
            <div className="h-full bg-primary w-[80%]" />
          </div>
          <p className="text-[9px] text-muted-foreground">12/15h ce mois</p>
        </div>
        
        <div className="flex items-center gap-3 mt-4 px-1 group cursor-pointer">
          <Avatar className="h-6 w-6">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>AA</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-semibold truncate group-hover:text-primary">Ari Aude</p>
          </div>
          <Settings className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
        </div>
      </div>
    </div>
  );
}
