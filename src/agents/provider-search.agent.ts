import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import type { ServiceProvider } from '../data/maintenance-fixtures';
import { serviceProviders } from '../data/maintenance-fixtures';

@Agent({
  name: 'ProviderSearchAgent',
  description: 'Finds service providers based on category, rating, and availability.',
  systemPrompt: 'You are a provider search specialist. Find reliable service providers for maintenance tasks.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class ProviderSearchAgent {
  @Tool({
    name: 'findProviders',
    description: 'Find service providers based on category and location.',
    parameters: [
      {
        name: 'category',
        type: 'string',
        description: 'Service provider category',
        required: true,
      },
      {
        name: 'location',
        type: 'string',
        description: 'Service location',
        required: true,
      },
    ],
  })
  async findProviders(input: { category: string; location: string }) {
    const filteredProviders = this.filterProviders(input.category);
    const rankedProviders = this.rankProviders(filteredProviders);

    return {
      category: input.category,
      location: input.location,
      providers: rankedProviders.map((provider) => ({
        name: provider.name,
        category: provider.category,
        rating: provider.rating,
        availability: provider.availability,
        contact: provider.contact,
        services: provider.services,
        pricing: provider.pricing,
      })),
      providerSummary: this.calculateProviderSummary(rankedProviders),
    };
  }

  private filterProviders(category: string): ServiceProvider[] {
    if (category === 'general') {
      return serviceProviders;
    }
    return serviceProviders.filter((provider) => provider.category === category);
  }

  private rankProviders(providers: ServiceProvider[]): ServiceProvider[] {
    return providers.sort((a, b) => b.rating - a.rating);
  }

  private calculateProviderSummary(providers: ServiceProvider[]) {
    if (providers.length === 0) {
      return {
        totalProviders: 0,
        avgRating: 0,
        topRated: null,
      };
    }

    const avgRating = providers.reduce((sum, provider) => sum + provider.rating, 0) / providers.length;

    return {
      totalProviders: providers.length,
      avgRating: Number(avgRating.toFixed(1)),
      topRated: providers[0].name,
    };
  }
}
