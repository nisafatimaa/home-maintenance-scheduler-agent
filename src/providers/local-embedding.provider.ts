import type { EmbeddingProvider } from '@hazeljs/rag';

export class LocalMaintenanceEmbeddingProvider implements EmbeddingProvider {
  private readonly vocabulary = [
    'plumbing',
    'electrical',
    'hvac',
    'landscaping',
    'cleaning',
    'structural',
    'appliance',
    'maintenance',
    'repair',
    'inspection',
    'filter',
    'gutter',
    'water heater',
    'smoke detector',
    'lawn',
    'refrigerator',
    'roof',
    'diy',
    'professional',
    'monthly',
    'quarterly',
    'annual',
    'schedule',
    'reminder',
    'provider',
    'service',
  ];

  async embed(text: string): Promise<number[]> {
    const normalized = text.toLowerCase();
    return this.vocabulary.map((term) => {
      const matches = normalized.match(new RegExp(`\\b${term}\\b`, 'g'));
      return matches?.length ?? 0;
    });
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((text) => this.embed(text)));
  }

  getDimension(): number {
    return this.vocabulary.length;
  }
}
