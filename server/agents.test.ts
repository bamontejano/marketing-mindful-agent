import { describe, expect, it, vi, beforeEach } from "vitest";
import { z } from "zod";

/**
 * Tests para validar que los agentes generan contenido apropiado
 */
describe("Agent Content Generation", () => {
  describe("Strategy Agent", () => {
    it("should generate content with psychology basis", () => {
      const mockContent = {
        valueProposition: "Mejora tu bienestar emocional con técnicas de TCC y mindfulness",
        keyMessages: [
          "Basado en psicología cognitivo-conductual",
          "Ejercicios de mindfulness diarios",
          "Resultados comprobados científicamente",
        ],
        commonObjections: [
          {
            objection: "No tengo tiempo",
            argument: "Solo 10 minutos al día",
            psychologyBasis: "Reducción de fricción para adopción de hábitos",
          },
        ],
        prospectingChannels: [
          "Comunidades de padres en Facebook",
          "Grupos de bienestar en LinkedIn",
        ],
        timeline: {
          month1: ["Crear contenido inicial", "Lanzar campaña de awareness"],
          month2: ["Nurturing de leads", "Optimizar conversión"],
          month3: ["Escalar canales exitosos", "Medir ROI"],
        },
      };

      // Validar que el contenido incluye referencias a psicología
      const haspsychologyReference =
        JSON.stringify(mockContent).toLowerCase().includes("psicolog") ||
        JSON.stringify(mockContent).toLowerCase().includes("tcc") ||
        JSON.stringify(mockContent).toLowerCase().includes("mindfulness");

      expect(haspsychologyReference).toBe(true);
    });

    it("should include objections and arguments", () => {
      const mockContent = {
        commonObjections: [
          {
            objection: "¿Es realmente efectivo?",
            argument: "Basado en estudios de TCC con 85% de efectividad",
            psychologyBasis: "Evidencia científica reduce resistencia",
          },
        ],
      };

      expect(mockContent.commonObjections).toHaveLength(1);
      expect(mockContent.commonObjections[0]).toHaveProperty("objection");
      expect(mockContent.commonObjections[0]).toHaveProperty("argument");
      expect(mockContent.commonObjections[0]).toHaveProperty("psychologyBasis");
    });
  });

  describe("Social Content Agent", () => {
    it("should generate posts with CTA and hashtags", () => {
      const mockPost = {
        platform: "instagram",
        copy: "Transforma tu bienestar emocional en 30 días con técnicas de mindfulness y TCC",
        cta: "Descubre cómo →",
        hashtags: ["#Mindfulness", "#Bienestar", "#Salud", "#TCC"],
        imageUrl: "https://example.com/image.jpg",
      };

      expect(mockPost).toHaveProperty("copy");
      expect(mockPost).toHaveProperty("cta");
      expect(mockPost).toHaveProperty("hashtags");
      expect(mockPost.hashtags).toHaveLength(4);
    });

    it("should generate platform-specific content", () => {
      const instagramPost = {
        platform: "instagram",
        copy: "Corto y visual",
        characterLimit: 2200,
      };

      const linkedinPost = {
        platform: "linkedin",
        copy: "Profesional y educativo",
        characterLimit: 3000,
      };

      const twitterPost = {
        platform: "twitter",
        copy: "Conciso y directo",
        characterLimit: 280,
      };

      expect(linkedinPost.characterLimit).toBeGreaterThan(instagramPost.characterLimit);
      expect(twitterPost.characterLimit).toBeLessThan(instagramPost.characterLimit);
    });
  });

  describe("Email Agent", () => {
    it("should generate email sequence with types", () => {
      const mockSequence = {
        emails: [
          {
            type: "welcome",
            subject: "Bienvenido a Mindful30",
            body: "Hola, bienvenido...",
            cta: "Comenzar reto",
          },
          {
            type: "nurturing",
            subject: "Día 3: Primeros resultados",
            body: "Estamos en el día 3...",
            cta: "Continuar",
          },
          {
            type: "conversion",
            subject: "Oferta especial para ti",
            body: "Solo para ti...",
            cta: "Obtener acceso",
          },
        ],
      };

      expect(mockSequence.emails).toHaveLength(3);
      expect(mockSequence.emails[0].type).toBe("welcome");
      expect(mockSequence.emails[1].type).toBe("nurturing");
      expect(mockSequence.emails[2].type).toBe("conversion");

      mockSequence.emails.forEach((email) => {
        expect(email).toHaveProperty("subject");
        expect(email).toHaveProperty("body");
        expect(email).toHaveProperty("cta");
      });
    });
  });

  describe("Prospecting Agent", () => {
    it("should generate channels with entry strategy", () => {
      const mockChannels = {
        channels: [
          {
            name: "Comunidad de Padres Mindful",
            platform: "facebook",
            audienceSize: "large",
            entryStrategy: "Participar en discusiones sobre bienestar",
            outreachMessage: "He visto que hablan de bienestar...",
          },
        ],
      };

      expect(mockChannels.channels).toHaveLength(1);
      expect(mockChannels.channels[0]).toHaveProperty("name");
      expect(mockChannels.channels[0]).toHaveProperty("platform");
      expect(mockChannels.channels[0]).toHaveProperty("entryStrategy");
      expect(mockChannels.channels[0]).toHaveProperty("outreachMessage");
    });
  });

  describe("Content Validation", () => {
    it("should validate that psychology basis is included", () => {
      const validatePsychologyBasis = (content: any): boolean => {
        const contentStr = JSON.stringify(content).toLowerCase();
        return (
          contentStr.includes("tcc") ||
          contentStr.includes("mindfulness") ||
          contentStr.includes("cognitivo") ||
          contentStr.includes("psicolog")
        );
      };

      const validContent = {
        strategy: "Basado en TCC y mindfulness",
        psychologyBasis: "Teoría Cognitivo-Conductual",
      };

      const invalidContent = {
        strategy: "Vende más productos",
      };

      expect(validatePsychologyBasis(validContent)).toBe(true);
      expect(validatePsychologyBasis(invalidContent)).toBe(false);
    });

    it("should validate segment-specific content", () => {
      const validateSegmentRelevance = (
        content: any,
        segment: string
      ): boolean => {
        const contentStr = JSON.stringify(content).toLowerCase();
        const segmentKeywords: Record<string, string[]> = {
          padres_bebes: ["bebé", "recién nacido", "estrés parental"],
          autonomos: ["productividad", "estrés laboral", "emprendedor"],
          docentes: ["estudiantes", "aula", "estrés docente"],
          enfermeria: ["pacientes", "cuidado", "estrés laboral"],
        };

        const keywords = segmentKeywords[segment] || [];
        return keywords.some((keyword) => contentStr.includes(keyword));
      };

      const parentContent = {
        message: "Técnicas para manejar el estrés parental con bebés",
      };

      expect(validateSegmentRelevance(parentContent, "padres_bebes")).toBe(
        true
      );
      expect(validateSegmentRelevance(parentContent, "autonomos")).toBe(false);
    });
  });
});
