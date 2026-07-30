import sharp from 'sharp';

export class ImageOptimizationUtil {
  static async optimizeBuffer(
    buffer: Buffer,
    options: {
      maxWidth: number;
      maxHeight: number;
      quality: number;
      format: 'webp' | 'jpeg' | 'png' | 'auto';
      stripMetadata?: boolean;
    },
  ): Promise<{ buffer: Buffer }> {
    let pipeline = sharp(buffer);

    pipeline = pipeline.resize(options.maxWidth, options.maxHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    });

    if (options.format === 'webp') {
      pipeline = pipeline.webp({ quality: options.quality });
    } else if (options.format === 'png') {
      pipeline = pipeline.png({ quality: options.quality });
    } else if (options.format === 'jpeg') {
      pipeline = pipeline.jpeg({ quality: options.quality });
    } else {
      pipeline = pipeline.webp({ quality: options.quality });
    }

    const optimizedBuffer = await pipeline.toBuffer();
    return { buffer: optimizedBuffer };
  }
}
