import { trpc } from "@/lib/trpc";
import { 
  Bell, 
  CheckCircle2, 
  Info, 
  AlertCircle,
  Clock
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export function NotificationPanel() {
  const { data: notifications = [], refetch } = trpc.notifications.list.useQuery();
  const markAsRead = trpc.notifications.markAsRead.useMutation();

  const handleRead = async (id: number) => {
    await markAsRead.mutateAsync({ id });
    refetch();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "strategy_complete":
      case "content_batch_complete":
      case "email_sequence_complete":
      case "prospecting_list_complete":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader className="pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            Notificaciones
            {unreadCount > 0 && (
              <span className="text-xs font-normal bg-muted px-2 py-1 rounded-full text-muted-foreground">
                {unreadCount} nuevas
              </span>
            )}
          </SheetTitle>
          <SheetDescription>
            Mantente al día con el progreso de tus agentes de marketing.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-120px)] pt-4">
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="w-12 h-12 text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground">No hay notificaciones aún</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={`p-4 rounded-xl border transition-all ${n.read ? 'opacity-60 bg-muted/20' : 'bg-card shadow-sm border-blue-100 dark:border-blue-900'}`}
                  onClick={() => !n.read && handleRead(n.id)}
                >
                  <div className="flex gap-3">
                    <div className="mt-1">{getIcon(n.type)}</div>
                    <div className="flex-1 space-y-1">
                      <p className={`text-sm font-semibold ${n.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {n.content}
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 pt-1">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: es })}
                      </p>
                    </div>
                    {!n.read && (
                      <div className="h-2 w-2 rounded-full bg-blue-600 mt-2" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
