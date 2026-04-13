import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Brain, Mail, Target, Lightbulb, ArrowRight, Check } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const features = [
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: "Agente Estratega",
      description: "Genera planes de marketing completos con propuesta de valor y argumentos basados en psicología",
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: "Contenido Social",
      description: "Crea posts únicos con imágenes para Instagram, LinkedIn y Twitter/X",
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email Marketing",
      description: "Redacta secuencias de correos de venta personalizadas y optimizadas",
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Prospección",
      description: "Identifica canales y comunidades con mensajes de outreach personalizados",
    },
  ];

  const segments = [
    "Bienestar General",
    "Padres de Bebés",
    "Padres de Niños",
    "Padres de Adolescentes",
    "Autónomos",
    "Parados",
    "Docentes",
    "Enfermería",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-accent" />
            <span className="font-bold text-lg">Mindful30 Marketing</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">{user?.name}</span>
                <Button onClick={() => navigate("/dashboard")}>Dashboard</Button>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Iniciar Sesión</a>
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32 space-y-8">
        <div className="space-y-6 max-w-3xl">
          <Badge className="w-fit bg-accent/10 text-accent border-accent/20">
            Powered by AI
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight">
            Red de Agentes de IA para Marketing de Mindful30
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Genera estrategias de marketing personalizadas, contenido social, emails y listas de prospección
            adaptadas a cada segmento de audiencia con IA basada en psicología cognitivo-conductual.
          </p>
          <div className="flex gap-4 pt-4">
            {isAuthenticated ? (
              <>
                <Button size="lg" onClick={() => navigate("/dashboard")} className="gap-2">
                  Ir al Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/history")}>
                  Ver Historial
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" asChild className="gap-2">
                  <a href={getLoginUrl()}>
                    Comenzar Ahora
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#features">Conocer Más</a>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="space-y-4 text-center">
          <h2 className="text-4xl font-bold tracking-tight">Agentes Especializados</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Cada agente está diseñado para generar contenido de alta calidad adaptado a tu segmento
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-accent/10 rounded-lg text-accent">
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle>{feature.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Segments Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="space-y-4 text-center">
          <h2 className="text-4xl font-bold tracking-tight">Segmentos Soportados</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Personaliza tu estrategia para cada tipo de audiencia
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {segments.map((segment, idx) => (
            <Card key={idx} className="text-center hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Check className="w-4 h-4 text-accent" />
                  <span className="font-medium">{segment}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="space-y-4 text-center">
          <h2 className="text-4xl font-bold tracking-tight">¿Por Qué Mindful30 Marketing?</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-accent" />
                Basado en Psicología
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Todos los argumentos de venta se fundamentan en principios de TCC y mindfulness
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                Completamente Personalizado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Cada generación se adapta al segmento seleccionado con puntos de dolor específicos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" />
                Listo para Usar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Descarga, copia o exporta todo el contenido generado en segundos
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <Card className="bg-gradient-to-r from-accent/10 to-accent/5 border-accent/20">
          <CardContent className="pt-12 pb-12 text-center space-y-6">
            <h2 className="text-3xl font-bold">¿Listo para revolucionar tu marketing?</h2>
            <p className="text-lg text-muted-foreground">
              Comienza a generar contenido personalizado con IA basada en psicología
            </p>
            {isAuthenticated ? (
              <Button size="lg" onClick={() => navigate("/dashboard")} className="gap-2">
                Ir al Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button size="lg" asChild className="gap-2">
                <a href={getLoginUrl()}>
                  Comenzar Gratis
                  <ArrowRight className="w-4 h-4" />
                </a>
              </Button>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center text-sm text-muted-foreground">
          <p>© 2026 Mindful30 Marketing Agent Network. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
