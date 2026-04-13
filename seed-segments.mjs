import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const segmentsData = [
  {
    slug: 'bienestar_general',
    name: 'Bienestar General',
    description: 'Audiencia amplia interesada en mejorar su salud emocional y bienestar general',
    painPoints: JSON.stringify([
      'Estrés diario',
      'Ansiedad generalizada',
      'Falta de motivación',
      'Problemas de sueño',
      'Baja autoestima',
    ]),
    valueProposition: 'Mejora tu bienestar emocional en 30 días con técnicas científicamente probadas',
    keyMessages: JSON.stringify([
      'Solo 10 minutos al día',
      'Basado en TCC y mindfulness',
      'Resultados comprobados',
      'Comunidad de apoyo',
    ]),
    targetChannels: JSON.stringify([
      'Comunidades de bienestar en Facebook',
      'Grupos de meditación en WhatsApp',
      'Influencers de wellness en Instagram',
      'Podcasts de salud mental',
    ]),
    psychologyBasis: 'Terapia Cognitivo-Conductual (TCC) + Mindfulness',
  },
  {
    slug: 'padres_bebes',
    name: 'Padres de Bebés',
    description: 'Padres con recién nacidos (0-12 meses) enfrentando estrés y ansiedad postparto',
    painPoints: JSON.stringify([
      'Estrés postparto',
      'Insomnio y agotamiento',
      'Ansiedad sobre el cuidado del bebé',
      'Falta de apoyo emocional',
      'Sentimientos de culpa',
    ]),
    valueProposition: 'Recupera tu paz mental en 30 días: técnicas de TCC para padres agotados',
    keyMessages: JSON.stringify([
      'Diseñado para padres con bebés',
      'Microtareas de 10 minutos',
      'Comunidad de madres y padres',
      'Apoyo emocional profesional',
    ]),
    targetChannels: JSON.stringify([
      'Grupos de madres en Facebook',
      'Comunidades de lactancia',
      'Foros de paternidad',
      'Grupos de WhatsApp de mamás',
    ]),
    psychologyBasis: 'TCC para depresión postparto + Mindfulness para padres',
  },
  {
    slug: 'padres_ninos',
    name: 'Padres de Niños',
    description: 'Padres con hijos de 3-12 años navegando desafíos de crianza y estrés familiar',
    painPoints: JSON.stringify([
      'Conflictos con los hijos',
      'Estrés por comportamiento infantil',
      'Culpa por no ser "buen padre"',
      'Falta de paciencia',
      'Problemas de comunicación familiar',
    ]),
    valueProposition: 'Mejora tu relación con tus hijos: herramientas de TCC para padres conscientes',
    keyMessages: JSON.stringify([
      'Técnicas de comunicación efectiva',
      'Manejo del estrés parental',
      'Mindfulness en familia',
      'Comunidad de padres que entienden',
    ]),
    targetChannels: JSON.stringify([
      'Grupos de padres en Facebook',
      'Comunidades escolares',
      'Foros de crianza',
      'Grupos de WhatsApp de padres',
    ]),
    psychologyBasis: 'TCC para padres + Comunicación no violenta + Mindfulness familiar',
  },
  {
    slug: 'padres_adolescentes',
    name: 'Padres de Adolescentes',
    description: 'Padres con hijos de 13-18 años enfrentando desafíos de la adolescencia',
    painPoints: JSON.stringify([
      'Conflictos intensos con adolescentes',
      'Preocupación por salud mental del hijo',
      'Falta de comunicación',
      'Estrés y ansiedad parental',
      'Sentimiento de pérdida de control',
    ]),
    valueProposition: 'Navega la adolescencia con confianza: TCC y mindfulness para padres de adolescentes',
    keyMessages: JSON.stringify([
      'Entiende la mente adolescente',
      'Comunicación efectiva con teens',
      'Manejo de conflictos',
      'Autocuidado emocional para padres',
    ]),
    targetChannels: JSON.stringify([
      'Grupos de padres de adolescentes',
      'Comunidades educativas',
      'Foros de crianza de teens',
      'Grupos de WhatsApp de padres',
    ]),
    psychologyBasis: 'TCC para adolescentes + Psicología del desarrollo + Mindfulness',
  },
  {
    slug: 'autonomos',
    name: 'Autónomos',
    description: 'Emprendedores y trabajadores independientes enfrentando estrés laboral y síndrome del impostor',
    painPoints: JSON.stringify([
      'Estrés laboral constante',
      'Síndrome del impostor',
      'Procrastinación',
      'Burnout y agotamiento',
      'Falta de límites entre trabajo y vida personal',
    ]),
    valueProposition: 'Productividad emocional: domina el estrés y el síndrome del impostor en 30 días',
    keyMessages: JSON.stringify([
      'Para emprendedores y autónomos',
      'Técnicas de TCC aplicadas al trabajo',
      'Mindfulness para productividad',
      'Comunidad de emprendedores',
    ]),
    targetChannels: JSON.stringify([
      'Comunidades de emprendedores',
      'LinkedIn profesional',
      'Grupos de autónomos',
      'Podcasts de negocios',
    ]),
    psychologyBasis: 'TCC para síndrome del impostor + Mindfulness para productividad',
  },
  {
    slug: 'parados',
    name: 'Parados',
    description: 'Personas en búsqueda de empleo enfrentando ansiedad, depresión y baja autoestima',
    painPoints: JSON.stringify([
      'Ansiedad sobre el futuro',
      'Depresión por desempleo',
      'Baja autoestima',
      'Falta de motivación',
      'Presión social y familiar',
    ]),
    valueProposition: 'Recupera tu confianza y motivación: TCC y mindfulness para personas en búsqueda de empleo',
    keyMessages: JSON.stringify([
      'Gestiona la ansiedad del desempleo',
      'Reconstruye tu autoestima',
      'Técnicas de TCC probadas',
      'Comunidad de apoyo',
    ]),
    targetChannels: JSON.stringify([
      'Grupos de búsqueda de empleo',
      'Comunidades de desempleados',
      'Foros de orientación laboral',
      'Grupos de LinkedIn',
    ]),
    psychologyBasis: 'TCC para depresión + Técnicas de resiliencia + Mindfulness',
  },
  {
    slug: 'docentes',
    name: 'Docentes',
    description: 'Profesores y educadores enfrentando estrés en aula, frustración y agotamiento profesional',
    painPoints: JSON.stringify([
      'Estrés en el aula',
      'Frustración con estudiantes',
      'Falta de límites emocionales',
      'Agotamiento profesional',
      'Síndrome del burnout docente',
    ]),
    valueProposition: 'Bienestar docente: gestiona el estrés en aula con TCC y mindfulness',
    keyMessages: JSON.stringify([
      'Diseñado para docentes',
      'Técnicas para gestionar emociones',
      'Mindfulness en el aula',
      'Comunidad de educadores',
    ]),
    targetChannels: JSON.stringify([
      'Grupos de docentes en WhatsApp',
      'Foros educativos',
      'Comunidades de profesores',
      'Asociaciones de educadores',
    ]),
    psychologyBasis: 'TCC para burnout docente + Mindfulness educativo',
  },
  {
    slug: 'enfermeria',
    name: 'Enfermería',
    description: 'Profesionales de la salud (enfermeros, médicos) enfrentando estrés laboral y síndrome de burnout',
    painPoints: JSON.stringify([
      'Estrés laboral extremo',
      'Síndrome de burnout',
      'Compasión fatiga',
      'Turnos agotadores',
      'Impacto emocional del sufrimiento ajeno',
    ]),
    valueProposition: 'Autocuidado emocional para profesionales de la salud: TCC y mindfulness en 30 días',
    keyMessages: JSON.stringify([
      'Para profesionales de la salud',
      'Gestión del estrés y burnout',
      'Técnicas de autocuidado',
      'Comunidad de profesionales de salud',
    ]),
    targetChannels: JSON.stringify([
      'Grupos profesionales de enfermería',
      'Comunidades de salud mental',
      'Redes de profesionales sanitarios',
      'Foros de enfermería',
    ]),
    psychologyBasis: 'TCC para burnout sanitario + Mindfulness para compasión fatiga',
  },
];

async function seedSegments() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    console.log('🌱 Iniciando seed de segmentos...');

    // Limpiar segmentos existentes (opcional)
    // await connection.execute('DELETE FROM segments');

    for (const segment of segmentsData) {
      const query = `
        INSERT INTO segments (slug, name, description, painPoints, valueProposition, keyMessages, targetChannels, psychologyBasis, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          description = VALUES(description),
          painPoints = VALUES(painPoints),
          valueProposition = VALUES(valueProposition),
          keyMessages = VALUES(keyMessages),
          targetChannels = VALUES(targetChannels),
          psychologyBasis = VALUES(psychologyBasis)
      `;

      await connection.execute(query, [
        segment.slug,
        segment.name,
        segment.description,
        segment.painPoints,
        segment.valueProposition,
        segment.keyMessages,
        segment.targetChannels,
        segment.psychologyBasis,
      ]);

      console.log(`✅ Segmento insertado: ${segment.name}`);
    }

    console.log('🎉 Seed completado exitosamente');
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seedSegments();
