import fs from 'fs';
import path from 'path';

/**
 * Módulo de almacenamiento (Simulación de S3)
 * En una implementación real, aquí se usaría el SDK de AWS (@aws-sdk/client-s3)
 */

interface StorageResult {
  url: string;
  key: string;
}

export async function uploadToStorage(buffer: Buffer, filename: string): Promise<StorageResult> {
  // Simulación: Guardamos localmente en una carpeta 'uploads' que sea servida estáticamente
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);

  // Devolvemos la URL pública (asumiendo que /uploads se sirve desde public)
  const publicUrl = `/uploads/${filename}`;
  
  return {
    url: publicUrl,
    key: `uploads/${filename}`
  };
}

/**
 * Función para descargar una imagen de una URL y subirla a S3
 */
export async function persistRemoteImage(url: string, prefix: string = 'gen'): Promise<StorageResult> {
  try {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const filename = `${prefix}_${Date.now()}.png`;
    return await uploadToStorage(buffer, filename);
  } catch (error) {
    console.error("Error persisting image:", error);
    throw error;
  }
}
