// Sharp service with explicit per-format quality written into the transform cache key.
import type { ImageTransform, LocalImageService } from 'astro';
import sharpService from 'astro/assets/services/sharp';

export const formatQuality: Record<string, number> = { avif: 70, webp: 86 };

const service: LocalImageService = {
  ...sharpService,
  async validateOptions(options, imageConfig, logger) {
    const validated: ImageTransform = await sharpService.validateOptions!(options, imageConfig, logger);
    if (validated.quality === undefined && typeof validated.format === 'string' && validated.format in formatQuality) {
      validated.quality = formatQuality[validated.format];
    }
    return validated;
  },
};

export default service;
