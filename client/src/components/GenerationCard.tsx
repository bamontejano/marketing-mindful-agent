import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Download, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { PreviewModal } from "./PreviewModal";

export interface Generation {
  id: number;
  title: string;
  agentType: string;
  generationType: string;
  content: string;
  imageUrl?: string;
  createdAt: Date;
  status: "draft" | "completed" | "exported";
}

interface GenerationCardProps {
  generation: Generation;
  onDelete?: (id: number) => void;
  onExport?: (id: number) => void;
  onPreview?: (generation: Generation) => void;
}

const agentTypeLabels: Record<string, string> = {
  strategy: "Plan Estratégico",
  content_social: "Contenido Social",
  email: "Email Marketing",
  prospecting: "Prospección",
  image: "Imagen Generada",
};

const agentTypeColors: Record<string, string> = {
  strategy: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  content_social: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  email: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  prospecting: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  image: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
};

const typeToAgentType: Record<string, "strategy" | "social" | "email" | "prospecting"> = {
  strategy: "strategy",
  content_social: "social",
  email: "email",
  prospecting: "prospecting",
};

export function GenerationCard({
  generation,
  onDelete,
  onExport,
  onPreview,
}: GenerationCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  const handleCopy = async () => {
    try {
      const content = JSON.parse(generation.content);
      const textContent = JSON.stringify(content, null, 2);
      await navigator.clipboard.writeText(textContent);
      toast.success("Contenido copiado al portapapeles");
    } catch (error) {
      toast.error("Error al copiar el contenido");
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const parsedContent = (() => {
    try {
      return typeof generation.content === "string" ? JSON.parse(generation.content) : generation.content;
    } catch {
      return { raw: generation.content };
    }
  })();

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow duration-300">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">{generation.title}</CardTitle>
              <CardDescription>{formatDate(generation.createdAt)}</CardDescription>
            </div>
            <Badge className={agentTypeColors[generation.agentType]}>
              {agentTypeLabels[generation.agentType]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {generation.imageUrl && (
              <div className="relative w-full h-40 rounded-lg overflow-hidden bg-muted">
                <img
                  src={generation.imageUrl}
                  alt={generation.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="text-sm text-muted-foreground line-clamp-3">
              {(() => {
                try {
                  const parsed = typeof generation.content === "string" ? JSON.parse(generation.content) : generation.content;
                  if (parsed.valueProposition) {
                    return parsed.valueProposition.substring(0, 150);
                  } else if (Array.isArray(parsed) && parsed[0]) {
                    return JSON.stringify(parsed[0]).substring(0, 150);
                  } else if (parsed.copy) {
                    return parsed.copy.substring(0, 150);
                  }
                  return JSON.stringify(parsed).substring(0, 150);
                } catch {
                  return generation.content.substring(0, 150);
                }
              })()}
              ...
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowPreview(true)}
                className="gap-2"
              >
                <Eye className="w-4 h-4" />
                Ver
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopy}
                className="gap-2"
              >
                <Copy className="w-4 h-4" />
                Copiar
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onExport?.(generation.id)}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDelete?.(generation.id)}
                className="gap-2 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <PreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title={generation.title}
        content={parsedContent}
        type={typeToAgentType[generation.agentType]}
      />
    </>
  );
}
