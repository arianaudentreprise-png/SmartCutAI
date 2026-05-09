import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Command, Plus, HelpCircle } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 h-14 bg-background/50 backdrop-blur-xl border-b z-40 px-6 flex items-center justify-between" id="navbar">
      <div className="flex items-center gap-4 text-muted-foreground">
        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-secondary/80 px-2 py-0.5 rounded border">
          <Command className="w-2.5 h-2.5" />
          <span>Feedback</span>
        </div>
        <div className="h-4 w-[1px] bg-border mx-1" />
        <span className="text-xs font-medium hover:text-primary transition-colors cursor-pointer hidden sm:inline">Changelog</span>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 mr-2 sm:mr-4">
          <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary rounded-md transition-all" id="help-btn">
            <HelpCircle className="w-4 h-4" />
          </button>
          <button className="relative p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary rounded-md transition-all" id="notifications-btn">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-primary rounded-full ring-2 ring-background" />
          </button>
        </div>
        
        <Button variant="outline" size="sm" className="h-8 text-xs font-semibold rounded-md border-border/50 hover:bg-secondary transition-all" id="invite-btn">
          Inviter
        </Button>
        <Button size="sm" className="h-8 text-xs font-bold rounded-md bg-primary text-primary-foreground hover:opacity-90 shadow-sm" id="new-btn">
          <Plus className="w-3.5 h-3.5 mr-1" />
          Nouveau
        </Button>
      </div>
    </header>
  );
}
