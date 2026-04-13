import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface GeneratedContentDisplayProps {
  agentType: string;
  content: any;
  segmentName: string;
}

export function GeneratedContentDisplay({
  agentType,
  content,
  segmentName,
}: GeneratedContentDisplayProps) {
  if (agentType === "strategy") {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">📌 Propuesta de Valor</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {content.valueProposition}
          </p>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">🎯 Mensajes Clave</h3>
          <ul className="space-y-2">
            {content.keyMessages?.map((msg: string, idx: number) => (
              <li key={idx} className="flex gap-2 text-sm">
                <span className="text-blue-600 font-bold">•</span>
                <span>{msg}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">🚧 Objeciones Comunes</h3>
          <div className="space-y-4">
            {content.commonObjections?.map((obj: any, idx: number) => (
              <Card key={idx} className="bg-amber-50 border-amber-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">❓ {obj.objection}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm">{obj.argument}</p>
                  <Badge variant="outline" className="text-xs">
                    {obj.psychologyBasis}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">🎪 Canales de Prospección</h3>
          <ul className="space-y-2">
            {content.prospectingChannels?.map((channel: string, idx: number) => (
              <li key={idx} className="flex gap-2 text-sm">
                <span className="text-green-600 font-bold">✓</span>
                <span>{channel}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-3">📅 Timeline de 90 Días</h3>
          <div className="space-y-4 text-sm">
            {content.timeline && Object.entries(content.timeline).map(([month, actions]: any) => (
              <div key={month}>
                <h4 className="font-semibold text-blue-600 mb-2">
                  {month.replace("month", "Mes ")}
                </h4>
                <ul className="space-y-1 ml-4">
                  {Array.isArray(actions) ? (
                    actions.map((action: string, idx: number) => (
                      <li key={idx} className="text-xs text-muted-foreground">
                        • {action}
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-muted-foreground">• {actions}</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (agentType === "content_social") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="default">Posts Generados</Badge>
          <span className="text-sm text-muted-foreground">
            {content.length} posts listos para publicar
          </span>
        </div>

        {Array.isArray(content) ? (
          content.map((post: any, idx: number) => (
            <Card key={idx} className="bg-gradient-to-br from-blue-50 to-purple-50">
              <CardHeader>
                <CardTitle className="text-base">📱 Post {idx + 1}</CardTitle>
                <CardDescription>{post.platform || "Social Media"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-1">Copy:</p>
                  <p className="text-sm whitespace-pre-wrap">{post.copy}</p>
                </div>
                {post.hashtags && (
                  <div>
                    <p className="text-sm font-semibold mb-1">Hashtags:</p>
                    <p className="text-sm text-blue-600">{post.hashtags}</p>
                  </div>
                )}
                {post.cta && (
                  <div>
                    <p className="text-sm font-semibold mb-1">CTA:</p>
                    <p className="text-sm text-green-600 font-medium">{post.cta}</p>
                  </div>
                )}
                {post.imageUrl && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Imagen Generada:</p>
                    <img
                      src={post.imageUrl}
                      alt={`Post ${idx + 1}`}
                      className="w-full rounded-lg max-h-64 object-cover"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No hay posts para mostrar</p>
        )}
      </div>
    );
  }

  if (agentType === "email") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="default">Secuencia de Emails</Badge>
          <span className="text-sm text-muted-foreground">
            {Array.isArray(content) ? content.length : 1} correos listos
          </span>
        </div>

        {Array.isArray(content) ? (
          content.map((email: any, idx: number) => (
            <Card key={idx} className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardHeader>
                <CardTitle className="text-base">✉️ Email {idx + 1}: {email.type}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-1">Asunto:</p>
                  <p className="text-sm font-medium text-blue-700">{email.subject}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-semibold mb-1">Cuerpo:</p>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{email.body}</p>
                </div>
                {email.cta && (
                  <div>
                    <p className="text-sm font-semibold mb-1">CTA:</p>
                    <p className="text-sm text-green-600 font-medium">{email.cta}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No hay emails para mostrar</p>
        )}
      </div>
    );
  }

  if (agentType === "prospecting") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="default">Lista de Prospección</Badge>
          <span className="text-sm text-muted-foreground">
            {Array.isArray(content) ? content.length : 1} canales identificados
          </span>
        </div>

        {Array.isArray(content) ? (
          content.map((channel: any, idx: number) => (
            <Card key={idx} className="bg-gradient-to-br from-orange-50 to-red-50">
              <CardHeader>
                <CardTitle className="text-base">🎯 {channel.name}</CardTitle>
                <CardDescription>{channel.type}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-1">Descripción:</p>
                  <p className="text-sm">{channel.description}</p>
                </div>
                {channel.strategy && (
                  <div>
                    <p className="text-sm font-semibold mb-1">Estrategia:</p>
                    <p className="text-sm">{channel.strategy}</p>
                  </div>
                )}
                {channel.outreachMessage && (
                  <div>
                    <p className="text-sm font-semibold mb-1">Mensaje de Outreach:</p>
                    <p className="text-sm italic text-blue-700">"{channel.outreachMessage}"</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No hay canales para mostrar</p>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contenido Generado</CardTitle>
      </CardHeader>
      <CardContent>
        <pre className="text-xs overflow-auto max-h-96 p-2 bg-muted rounded">
          {JSON.stringify(content, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
