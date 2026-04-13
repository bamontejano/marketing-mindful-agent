import { useState } from "react";
import { z } from "zod";
import { SegmentSelector, type Segment } from "@/components/SegmentSelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles, Mail, Target, Lightbulb, Copy, Download, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PreviewModal } from "@/components/PreviewModal";
import { exportToPDF, exportToText } from "@/lib/export-helpers";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Video, MessageSquare, Wand2, RefreshCw } from "lucide-react";
import { NotificationPanel } from "@/components/NotificationPanel";

export default function Dashboard() {
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>("professional");
  const [refinementText, setRefinementText] = useState("");
  const [commentToReply, setCommentToReply] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Fetch segments
  const { data: segments = [], isLoading: segmentsLoading } = trpc.segments.list.useQuery();
  const utils = trpc.useUtils();

  // Mutations
  const strategyMutation = trpc.agents.strategy.useMutation();
  const socialContentMutation = trpc.agents.socialContent.useMutation();
  const emailSequenceMutation = trpc.agents.emailSequence.useMutation();
  const prospectingMutation = trpc.agents.prospecting.useMutation();
  const videoScriptMutation = trpc.agents.videoScript.useMutation();
  const commentReplyMutation = trpc.agents.commentReply.useMutation();

  const handleGenerateStrategy = async () => {
    if (!selectedSegment) {
      toast.error("Por favor selecciona un segmento");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await strategyMutation.mutateAsync({ 
        segmentId: selectedSegment.id,
        tone: selectedTone,
        parentId: isRefinement ? generatedContent.id : undefined,
        refinementPrompt: isRefinement ? refinementText : undefined
      });
      setGeneratedContent({
        id: result.id,
        agentType: "strategy",
        content: result.content,
        segmentName: result.segmentName,
      });
      if (isRefinement) setRefinementText("");
      setShowPreview(true);
      await utils.generations.list.invalidate();
      toast.success(isRefinement ? "Plan refinado exitosamente" : "Plan estratégico generado exitosamente");
    } catch (error) {
      toast.error("Error al procesar la estrategia");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVideoScript = async () => {
    if (!selectedSegment) return toast.error("Selecciona un segmento");
    setIsGenerating(true);
    try {
      const result = await videoScriptMutation.mutateAsync({ 
        segmentId: selectedSegment.id, 
        tone: selectedTone 
      });
      setGeneratedContent({
        id: result.id,
        agentType: "video_script",
        content: result.scripts,
        segmentName: result.segmentName,
      });
      setShowPreview(true);
      toast.success("Guiones de video generados");
    } catch (error) {
      toast.error("Error al generar guiones");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSocialContent = async (platform: "instagram" | "linkedin" | "twitter") => {
    if (!selectedSegment) {
      toast.error("Por favor selecciona un segmento");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await socialContentMutation.mutateAsync({
        segmentId: selectedSegment.id,
        platform,
      });
      setGeneratedContent({
        id: result.id,
        agentType: "content_social",
        content: result.posts,
        segmentName: result.segmentName,
      });
      setShowPreview(true);
      await utils.generations.list.invalidate();
      toast.success(`Posts para ${platform} generados exitosamente`);
    } catch (error) {
      toast.error(`Error al generar posts para ${platform}`);
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCommentReply = async () => {
    if (!commentToReply) return toast.error("Escribe un comentario");
    setIsGenerating(true);
    try {
      const result = await commentReplyMutation.mutateAsync({ 
        commentText: commentToReply, 
        tone: selectedTone 
      });
      setGeneratedContent({
        agentType: "comment_reply",
        content: { reply: result.reply },
        segmentName: "Community Management",
      });
      setShowPreview(true);
      toast.success("Sugerencia de respuesta generada");
    } catch (error) {
      toast.error("Error al generar respuesta");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateEmailSequence = async () => {
    if (!selectedSegment) {
      toast.error("Por favor selecciona un segmento");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await emailSequenceMutation.mutateAsync({ segmentId: selectedSegment.id });
      setGeneratedContent({
        id: result.id,
        agentType: "email",
        content: result.emails,
        segmentName: result.segmentName,
      });
      setShowPreview(true);
      await utils.generations.list.invalidate();
      toast.success("Secuencia de emails generada exitosamente");
    } catch (error) {
      toast.error("Error al generar la secuencia de emails");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateProspecting = async () => {
    if (!selectedSegment) {
      toast.error("Por favor selecciona un segmento");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await prospectingMutation.mutateAsync({ 
        segmentId: selectedSegment.id, 
        tone: selectedTone 
      });
      setGeneratedContent({
        id: result.id,
        agentType: "prospecting",
        content: result.channels,
        segmentName: result.segmentName,
      });
      setShowPreview(true);
      await utils.generations.list.invalidate();
      toast.success("Lista de prospección generada");
    } catch (error) {
      toast.error("Error al generar la lista");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyContent = () => {
    if (generatedContent) {
      const text = JSON.stringify(generatedContent.content, null, 2);
      navigator.clipboard.writeText(text);
      toast.success("Contenido copiado al portapapeles");
    }
  };

  const exportMutation = trpc.generations.export.useMutation();
  
  const handleDownloadContent = async () => {
    if (generatedContent) {
      exportToPDF(generatedContent.segmentName, generatedContent.content);
      toast.success("Generando PDF...");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Mindful30 Marketing Agent Network</h1>
            <p className="text-lg text-muted-foreground">
              Estrategias personalizadas impulsadas por IA
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <NotificationPanel />
            <div className="flex items-center gap-3 bg-card p-2 rounded-lg border shadow-sm h-10 px-3">
              <span className="text-sm font-medium text-muted-foreground">Tono:</span>
              <Select value={selectedTone} onValueChange={setSelectedTone}>
                <SelectTrigger className="w-[140px] border-none shadow-none focus:ring-0 h-8">
                  <SelectValue placeholder="Selecciona tono" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Profesional</SelectItem>
                  <SelectItem value="empathetic">Empático</SelectItem>
                  <SelectItem value="inspirational">Inspirador</SelectItem>
                  <SelectItem value="direct">Directo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>


        {/* Segment Selector */}
        <SegmentSelector
          segments={segments}
          selectedSegment={selectedSegment}
          onSelectSegment={setSelectedSegment}
          isLoading={segmentsLoading || isGenerating}
        />

        {/* Generated Content Preview */}
        <AnimatePresence>
          {generatedContent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20 dark:border-green-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-green-900 dark:text-green-100 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-green-600" />
                      Contenido Generado
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setGeneratedContent(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-white dark:bg-slate-950 p-6 rounded-xl shadow-inner max-h-96 overflow-y-auto border">
                    <pre className="text-sm whitespace-pre-wrap break-words font-mono leading-relaxed">
                      {JSON.stringify(generatedContent.content, null, 2)}
                    </pre>
                  </div>

                  {/* Refinement Loop */}
                  <div className="bg-background/50 p-4 rounded-lg border border-dashed flex flex-col md:flex-row gap-3 items-end">
                    <div className="flex-1 space-y-2 w-full">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Refinar Resultado</label>
                      <Input 
                        placeholder="Ej: Hazlo más corto, cambia el enfoque a..." 
                        value={refinementText}
                        onChange={(e) => setRefinementText(e.target.value)}
                        className="bg-white dark:bg-black"
                      />
                    </div>
                    <Button 
                      onClick={() => handleGenerateStrategy(true)} 
                      disabled={isGenerating || !refinementText}
                      variant="secondary"
                      className="gap-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                      Refinar
                    </Button>
                  </div>

                  <div className="flex gap-3 flex-wrap pt-2">
                    <Button onClick={() => setShowPreview(true)} variant="default" className="gap-2 shadow-lg shadow-primary/20">
                      <Wand2 className="w-4 h-4" />
                      Ver Diseño Final
                    </Button>
                    <Button onClick={handleCopyContent} variant="outline" className="gap-2">
                      <Copy className="w-4 h-4" />
                      Copiar
                    </Button>
                    <Button onClick={handleDownloadContent} variant="outline" className="gap-2">
                      <Download className="w-4 h-4" />
                      Descargar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Agents Section */}
        {selectedSegment && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-2">Agentes de Marketing</h2>
              <p className="text-muted-foreground">
                Selecciona qué contenido deseas generar para {selectedSegment.name}
              </p>
            </div>

            <Tabs defaultValue="strategy" className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="strategy">Estrategia</TabsTrigger>
                <TabsTrigger value="content">Social</TabsTrigger>
                <TabsTrigger value="video">Video</TabsTrigger>
                <TabsTrigger value="email">Emails</TabsTrigger>
                <TabsTrigger value="prospecting">Canales</TabsTrigger>
                <TabsTrigger value="engagement">Engagement</TabsTrigger>
              </TabsList>

              {/* Strategy Tab */}
              <TabsContent value="strategy" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      Agente Estratega
                    </CardTitle>
                    <CardDescription>
                      Genera un plan de marketing completo con propuesta de valor, mensajes clave,
                      objeciones y argumentos de venta basados en psicología
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleGenerateStrategy}
                      disabled={isGenerating}
                      size="lg"
                      className="gap-2"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Generando...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Generar Plan Estratégico
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Content Tab */}
              <TabsContent value="content" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Agente de Contenido Social
                    </CardTitle>
                    <CardDescription>
                      Genera 5 posts únicos con imágenes para cada plataforma, adaptados al segmento
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Button
                        onClick={() => handleGenerateSocialContent("instagram")}
                        disabled={isGenerating}
                        variant="outline"
                        className="gap-2"
                      >
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        Instagram
                      </Button>
                      <Button
                        onClick={() => handleGenerateSocialContent("linkedin")}
                        disabled={isGenerating}
                        variant="outline"
                        className="gap-2"
                      >
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        LinkedIn
                      </Button>
                      <Button
                        onClick={() => handleGenerateSocialContent("twitter")}
                        disabled={isGenerating}
                        variant="outline"
                        className="gap-2"
                      >
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        Twitter/X
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Email Tab */}
              <TabsContent value="email" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      Agente de Email Marketing
                    </CardTitle>
                    <CardDescription>
                      Genera una secuencia de 4 correos personalizados para el segmento
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleGenerateEmailSequence} disabled={isGenerating} size="lg" className="gap-2">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                      Generar Emails
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Video Tab */}
              <TabsContent value="video" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Video className="w-5 h-5 text-purple-600" />
                      Agente de Video Scripts
                    </CardTitle>
                    <CardDescription>
                      Crea guiones virales para Reels y TikTok con ganchos psicológicos
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleGenerateVideoScript} disabled={isGenerating} size="lg" className="gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
                      Generar Guiones de Video
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Prospecting Tab */}
              <TabsContent value="prospecting" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Agente de Prospección
                    </CardTitle>
                    <CardDescription>
                      Genera una lista de 15-20 canales y comunidades con mensajes de outreach
                      personalizados
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleGenerateProspecting}
                      disabled={isGenerating}
                      size="lg"
                      className="gap-2"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Generando...
                        </>
                      ) : (
                        <>
                          <Target className="w-4 h-4" />
                          Generar Lista de Prospección
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
              {/* Engagement Tab */}
              <TabsContent value="engagement" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-pink-500" />
                      Agente de Engagement
                    </CardTitle>
                    <CardDescription>
                      Pega un comentario de tus redes y obtén una respuesta empática y profesional
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input 
                      placeholder="Pega aquí el comentario del usuario..." 
                      value={commentToReply}
                      onChange={(e) => setCommentToReply(e.target.value)}
                    />
                    <Button onClick={handleGenerateCommentReply} disabled={isGenerating || !commentToReply} size="lg" className="gap-2">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      Generar Respuesta
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* No Segment Selected */}
        {!selectedSegment && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Selecciona un segmento para comenzar</h3>
              <p className="text-muted-foreground">
                Elige un segmento de audiencia arriba para ver los agentes disponibles
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Preview Modal */}
      {showPreview && generatedContent && (
        <PreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          title={`${generatedContent.agentType} - ${selectedSegment?.name || generatedContent.segmentName}`}
          content={generatedContent.content}
          type={
            generatedContent.agentType === 'strategy' ? 'strategy' : 
            generatedContent.agentType === 'content_social' ? 'social' : 
            generatedContent.agentType === 'email' ? 'email' : 
            generatedContent.agentType === 'video_script' ? 'video_script' :
            generatedContent.agentType === 'comment_reply' ? 'comment_reply' :
            'prospecting'
          }
        />
      )}
    </div>
  );
}
