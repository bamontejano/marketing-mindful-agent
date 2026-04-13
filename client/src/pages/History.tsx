import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import { GenerationCard, type Generation } from "@/components/GenerationCard";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { format, startOfDay, eachDayOfInterval, subDays } from 'date-fns';
import { es } from 'date-fns/locale';

export default function History() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string | null>(null);

  // Fetch user generations
  const { data: generations = [], isLoading } = trpc.generations.list.useQuery();

  // Delete mutation
  const deleteMutation = trpc.generations.delete.useMutation({
    onSuccess: () => {
      toast.success("Generación eliminada");
    },
    onError: () => {
      toast.error("Error al eliminar la generación");
    },
  });

  const handleDelete = async (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta generación?")) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const exportMutation = trpc.generations.export.useMutation();
  
  const handleExport = async (id: number) => {
    try {
      const result = await exportMutation.mutateAsync({ 
        id, 
        format: "text" 
      });
      
      const element = document.createElement("a");
      element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(result.content));
      element.setAttribute("download", result.filename);
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("Archivo descargado");
    } catch (error) {
      toast.error("Error al exportar el archivo");
    }
  };

  const filteredGenerations = generations.filter((gen: any) => {
    const matchesSearch =
      gen.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (typeof gen.content === "string" && gen.content.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterType === null || gen.agentType === filterType;
    return matchesSearch && matchesFilter;
  });

  const agentTypes = Array.from(
    new Set(generations.map((g: any) => g.agentType))
  );

  // Analytics Data
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayLabel = format(d, 'eee', { locale: es });
    const count = generations.filter((g: any) => 
      format(new Date(g.createdAt), 'yyyy-MM-dd') === dateStr
    ).length;
    return { name: dayLabel, count, date: dateStr };
  }).reverse();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Historial y Analíticas</h1>
          <p className="text-lg text-muted-foreground">
            Monitoriza tu actividad de marketing y revisa contenidos pasados
          </p>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Actividad de Generación (7 días)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                    />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#colorCount)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Distribución por Agente</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-4 pt-2">
                 {[
                   { label: 'Estrategia', key: 'strategy', color: 'bg-blue-500' },
                   { label: 'Contenido', key: 'content_social', color: 'bg-purple-500' },
                   { label: 'Email', key: 'email', color: 'bg-green-500' },
                   { label: 'Prospección', key: 'prospecting', color: 'bg-orange-500' }
                 ].map(item => {
                   const count = generations.filter((g: any) => g.agentType === item.key).length;
                   const percentage = generations.length > 0 ? (count / generations.length) * 100 : 0;
                   return (
                     <div key={item.key} className="space-y-1">
                       <div className="flex justify-between text-xs font-medium">
                         <span>{item.label}</span>
                         <span>{count}</span>
                       </div>
                       <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                         <div 
                           className={`h-full ${item.color} transition-all duration-500`} 
                           style={{ width: `${percentage}%` }}
                         />
                       </div>
                     </div>
                   )
                 })}
               </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar generaciones..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={filterType === null ? "default" : "outline"}
                  onClick={() => setFilterType(null)}
                  size="sm"
                >
                  Todas
                </Button>
                {agentTypes.map((type: string) => (
                  <Button
                    key={type}
                    variant={filterType === type ? "default" : "outline"}
                    onClick={() => setFilterType(type as string)}
                    size="sm"
                  >
                    {type === "strategy"
                      ? "Estrategia"
                      : type === "content_social"
                        ? "Contenido"
                        : type === "email"
                          ? "Emails"
                          : "Prospección"}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Generations Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Cargando generaciones...</p>
          </div>
        ) : filteredGenerations.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center">
              <p className="text-muted-foreground mb-4">No hay generaciones que mostrar</p>
              <Button variant="outline" onClick={() => window.location.href = "/dashboard"}>
                Ir al Dashboard
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGenerations.map((generation: any) => (
              <GenerationCard
                key={generation.id}
                generation={generation}
                onDelete={handleDelete}
                onExport={handleExport}
              />
            ))}
          </div>
        )}

        {/* Stats */}
        {generations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Estadísticas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Generaciones</p>
                  <p className="text-2xl font-bold">{generations.length}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Planes Estratégicos</p>
                  <p className="text-2xl font-bold">
                    {generations.filter((g: any) => g.agentType === "strategy").length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Posts Generados</p>
                  <p className="text-2xl font-bold">
                    {generations.filter((g: any) => g.agentType === "content_social").reduce((acc: number, gen: any) => {
                      try {
                        const content = typeof gen.content === "string" ? JSON.parse(gen.content) : gen.content;
                        return acc + (Array.isArray(content) ? content.length : 0);
                      } catch {
                        return acc;
                      }
                    }, 0)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Secuencias de Email</p>
                  <p className="text-2xl font-bold">
                    {generations.filter((g: any) => g.agentType === "email").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
