import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Users, Briefcase, Heart, BookOpen, Stethoscope, TrendingUp } from "lucide-react";

export interface Segment {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  painPoints: unknown;
  valueProposition: string | null;
  keyMessages?: unknown;
  targetChannels?: unknown;
  psychologyBasis?: string | null;
  createdAt?: Date;
}

interface SegmentSelectorProps {
  segments: Segment[];
  selectedSegment: Segment | null;
  onSelectSegment: (segment: Segment) => void;
  isLoading?: boolean;
}

const segmentIcons: Record<string, React.ReactNode> = {
  bienestar_general: <Brain className="w-5 h-5" />,
  padres_bebes: <Heart className="w-5 h-5" />,
  padres_ninos: <Users className="w-5 h-5" />,
  padres_adolescentes: <TrendingUp className="w-5 h-5" />,
  autonomos: <Briefcase className="w-5 h-5" />,
  parados: <TrendingUp className="w-5 h-5" />,
  docentes: <BookOpen className="w-5 h-5" />,
  enfermeria: <Stethoscope className="w-5 h-5" />,
};

const segmentColors: Record<string, string> = {
  bienestar_general: "from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800",
  padres_bebes: "from-pink-50 to-pink-100 dark:from-pink-900 dark:to-pink-800",
  padres_ninos: "from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800",
  padres_adolescentes: "from-indigo-50 to-indigo-100 dark:from-indigo-900 dark:to-indigo-800",
  autonomos: "from-green-50 to-green-100 dark:from-green-900 dark:to-green-800",
  parados: "from-amber-50 to-amber-100 dark:from-amber-900 dark:to-amber-800",
  docentes: "from-cyan-50 to-cyan-100 dark:from-cyan-900 dark:to-cyan-800",
  enfermeria: "from-red-50 to-red-100 dark:from-red-900 dark:to-red-800",
};

export function SegmentSelector({
  segments,
  selectedSegment,
  onSelectSegment,
  isLoading = false,
}: SegmentSelectorProps) {
  if (isLoading && segments.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="h-40">
              <CardHeader className="h-16 bg-muted/30" />
              <CardContent className="pt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-1 pt-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-2">Selecciona tu Segmento</h2>
        <p className="text-muted-foreground">
          Elige el segmento de audiencia para personalizar toda tu estrategia de marketing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {segments.map((segment) => (
          <button
            key={segment.id}
            onClick={() => onSelectSegment(segment)}
            disabled={isLoading}
            className="text-left transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent rounded-lg"
          >
            <Card
              className={`h-full cursor-pointer transition-all duration-300 ${
                selectedSegment?.id === segment.id
                  ? "ring-2 ring-accent shadow-lg"
                  : "hover:shadow-md"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <CardHeader className={`bg-gradient-to-br ${segmentColors[segment.slug]} pb-3`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      {segmentIcons[segment.slug]}
                      {segment.name}
                    </CardTitle>
                  </div>
                  {selectedSegment?.id === segment.id && (
                    <Badge className="ml-2 bg-accent text-accent-foreground">Seleccionado</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {segment.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Array.isArray(segment.painPoints) &&
                    segment.painPoints.slice(0, 2).map((point: any, idx: number) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {typeof point === "string" ? point.split(" ").slice(0, 2).join(" ") : ""}
                      </Badge>
                    ))}
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
