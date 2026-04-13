import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, X } from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: any;
  type?: "strategy" | "social" | "email" | "prospecting" | "video_script" | "comment_reply";
}

export function PreviewModal({ isOpen, onClose, title, content, type }: PreviewModalProps) {
  const handleCopy = async () => {
    try {
      const textContent = JSON.stringify(content, null, 2);
      await navigator.clipboard.writeText(textContent);
      toast.success("Contenido copiado al portapapeles");
    } catch (error) {
      toast.error("Error al copiar el contenido");
    }
  };

  const renderContent = () => {
    if (!content) return null;

    if (type === "strategy") {
      return (
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-2">Propuesta de Valor</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">{content.valueProposition}</p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Mensajes Clave</h3>
            <ul className="space-y-2">
              {Array.isArray(content.keyMessages) &&
                content.keyMessages.map((msg: string, idx: number) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-accent font-semibold">•</span>
                    <span className="text-muted-foreground">{msg}</span>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Objeciones Comunes y Argumentos</h3>
            <div className="space-y-3">
              {Array.isArray(content.commonObjections) &&
                content.commonObjections.map((obj: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-3 space-y-2">
                    <p className="font-medium text-sm">
                      <span className="text-destructive">Objeción:</span> {obj.objection}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Argumento:</span> {obj.argument}
                    </p>
                    <p className="text-xs text-muted-foreground italic">
                      <span className="font-medium">Base Psicológica:</span> {obj.psychologyBasis}
                    </p>
                  </div>
                ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-2">Canales de Prospección</h3>
            <ul className="space-y-1">
              {Array.isArray(content.prospectingChannels) &&
                content.prospectingChannels.map((channel: string, idx: number) => (
                  <li key={idx} className="text-sm text-muted-foreground">• {channel}</li>
                ))}
            </ul>
          </div>

          {content.timeline && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Timeline de 90 Días</h3>
              <div className="space-y-3">
                {["month1", "month2", "month3"].map((month, idx) => (
                  <div key={month}>
                    <p className="font-medium text-sm mb-2">Mes {idx + 1}</p>
                    <ul className="space-y-1 ml-4">
                      {Array.isArray(content.timeline[month]) &&
                        content.timeline[month].map((item: string, itemIdx: number) => (
                          <li key={itemIdx} className="text-sm text-muted-foreground">
                            • {item}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (type === "social") {
      const posts = Array.isArray(content) ? content : content.posts || [];
      return (
        <div className="space-y-6">
          {Array.isArray(posts) &&
            posts.map((post: any, idx: number) => (
              <div key={idx} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <h4 className="font-semibold text-sm">Post {idx + 1}</h4>
                  <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded">
                    {post.platform}
                  </span>
                </div>

                {post.imageUrl && (
                  <div className="relative w-full h-40 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={post.imageUrl}
                      alt={`Post ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium mb-1">Copy:</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{post.copy}</p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">CTA:</p>
                  <p className="text-sm text-accent font-medium">{post.cta}</p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Hashtags:</p>
                  <div className="flex flex-wrap gap-2">
                    {Array.isArray(post.hashtags) &&
                      post.hashtags.map((tag: string, tagIdx: number) => (
                        <span key={tagIdx} className="text-xs bg-muted px-2 py-1 rounded">
                          {tag}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            ))}
        </div>
      );
    }

    if (type === "email") {
      const emails = Array.isArray(content) ? content : content.emails || [];
      return (
        <div className="space-y-6">
          {Array.isArray(emails) &&
            emails.map((email: any, idx: number) => (
              <div key={idx} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <h4 className="font-semibold text-sm">Email {idx + 1}</h4>
                  <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded capitalize">
                    {email.type}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Asunto:</p>
                  <p className="text-sm text-muted-foreground">{email.subject}</p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Cuerpo:</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{email.body}</p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">CTA:</p>
                  <p className="text-sm text-accent font-medium">{email.cta}</p>
                </div>
              </div>
            ))}
        </div>
      );
    }

    if (type === "video_script") {
      const scripts = Array.isArray(content) ? content : content.scripts || [];
      return (
        <div className="space-y-6">
          {Array.isArray(scripts) && scripts.map((script: any, idx: number) => (
            <div key={idx} className="border rounded-xl p-5 bg-purple-50/30 dark:bg-purple-950/20 border-purple-100 dark:border-purple-900">
              <h4 className="font-bold text-lg text-purple-700 dark:text-purple-300 mb-4 flex items-center gap-2">
                <Video className="w-5 h-5" />
                {script.title || `Guion ${idx + 1}`}
              </h4>
              <div className="space-y-4">
                <div className="bg-white dark:bg-black p-3 rounded-lg border">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">Gancho (0-5s)</p>
                  <p className="text-sm italic">"{script.hook}"</p>
                </div>
                <div className="bg-white dark:bg-black p-3 rounded-lg border">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">Cuerpo / Valor</p>
                  <p className="text-sm leading-relaxed">{script.body}</p>
                </div>
                <div className="bg-white dark:bg-black p-3 rounded-lg border">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">Instrucciones Visuales</p>
                  <p className="text-sm text-muted-foreground">{script.visualInstructions}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (type === "comment_reply") {
      return (
        <div className="p-6 bg-pink-50/30 dark:bg-pink-950/10 rounded-2xl border border-pink-100 dark:border-pink-900 border-dashed">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-pink-600 font-bold mb-2">
              <MessageSquare className="w-5 h-5" />
              Sugerencia de Respuesta
            </div>
            <div className="bg-white dark:bg-black p-6 rounded-xl border shadow-sm text-lg leading-relaxed">
              {content.reply}
            </div>
            <p className="text-xs text-muted-foreground italic text-center">
              Recomendación: Personaliza la respuesta con el nombre del usuario si está disponible.
            </p>
          </div>
        </div>
      );
    }

    return <Streamdown>{JSON.stringify(content, null, 2)}</Streamdown>;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Vista previa del contenido generado</DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">{renderContent()}</div>
        </ScrollArea>

        <div className="flex gap-2 pt-4 border-t">
          <Button onClick={handleCopy} variant="outline" className="gap-2" size="sm">
            <Copy className="w-4 h-4" />
            Copiar
          </Button>
          <Button onClick={onClose} variant="outline" size="sm" className="ml-auto">
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
