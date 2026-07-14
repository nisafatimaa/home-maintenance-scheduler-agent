export interface MaintenanceTask {
  id: string;
  name: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'landscaping' | 'cleaning' | 'structural' | 'appliance';
  frequency: 'monthly' | 'quarterly' | 'semi-annual' | 'annual' | 'as-needed';
  difficulty: 'diy' | 'professional' | 'either';
  estimatedDuration: number;
  estimatedCost: number;
  description: string;
  tools: string[];
  season: 'spring' | 'summer' | 'fall' | 'winter' | 'all';
  priority: 'low' | 'medium' | 'high';
}

export interface ServiceProvider {
  id: string;
  name: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'landscaping' | 'cleaning' | 'structural' | 'appliance';
  rating: number;
  availability: string;
  contact: string;
  services: string[];
  pricing: string;
}

export const maintenanceDocuments = [
  {
    id: 'task-1',
    content: 'HVAC Filter Replacement: Replace air filters every 1-3 months to maintain air quality and system efficiency. 15-30 minutes. DIY or professional service available.',
    metadata: {
      taskId: 'task-1',
      category: 'hvac',
      frequency: 'monthly',
      difficulty: 'diy',
      estimatedDuration: 30,
      estimatedCost: 20,
      season: 'all',
      priority: 'medium',
      tools: ['screwdriver', 'new filter'],
    },
  },
  {
    id: 'task-2',
    content: 'Gutter Cleaning: Clean gutters twice a year to prevent water damage and foundation issues. 2-4 hours. Can be DIY or hire professional.',
    metadata: {
      taskId: 'task-2',
      category: 'landscaping',
      frequency: 'semi-annual',
      difficulty: 'either',
      estimatedDuration: 180,
      estimatedCost: 150,
      season: 'fall',
      priority: 'high',
      tools: ['ladder', 'gloves', 'trowel'],
    },
  },
  {
    id: 'task-3',
    content: 'Water Heater Flush: Flush water heater annually to remove sediment and extend lifespan. 1-2 hours. Professional recommended for safety.',
    metadata: {
      taskId: 'task-3',
      category: 'plumbing',
      frequency: 'annual',
      difficulty: 'professional',
      estimatedDuration: 120,
      estimatedCost: 100,
      season: 'all',
      priority: 'medium',
      tools: ['garden hose', 'bucket'],
    },
  },
  {
    id: 'task-4',
    content: 'Smoke Detector Battery Replacement: Replace batteries in smoke detectors every 6 months. 5-10 minutes per detector. Simple DIY task.',
    metadata: {
      taskId: 'task-4',
      category: 'electrical',
      frequency: 'semi-annual',
      difficulty: 'diy',
      estimatedDuration: 10,
      estimatedCost: 5,
      season: 'all',
      priority: 'high',
      tools: ['new batteries', 'ladder'],
    },
  },
  {
    id: 'task-5',
    content: 'Lawn Aeration: Aerate lawn annually to improve water and nutrient absorption. 2-3 hours. Can rent equipment or hire professional.',
    metadata: {
      taskId: 'task-5',
      category: 'landscaping',
      frequency: 'annual',
      difficulty: 'either',
      estimatedDuration: 180,
      estimatedCost: 80,
      season: 'spring',
      priority: 'low',
      tools: ['aerator', 'rake'],
    },
  },
  {
    id: 'task-6',
    content: 'Refrigerator Coil Cleaning: Clean refrigerator coils annually to improve efficiency. 30-45 minutes. DIY task with vacuum and brush.',
    metadata: {
      taskId: 'task-6',
      category: 'appliance',
      frequency: 'annual',
      difficulty: 'diy',
      estimatedDuration: 45,
      estimatedCost: 0,
      season: 'all',
      priority: 'low',
      tools: ['vacuum', 'coil brush'],
    },
  },
  {
    id: 'task-7',
    content: 'Roof Inspection: Inspect roof annually for damage, leaks, or missing shingles. 1-2 hours. Professional recommended for safety.',
    metadata: {
      taskId: 'task-7',
      category: 'structural',
      frequency: 'annual',
      difficulty: 'professional',
      estimatedDuration: 120,
      estimatedCost: 200,
      season: 'spring',
      priority: 'high',
      tools: ['ladder', 'binoculars'],
    },
  },
  {
    id: 'task-8',
    content: 'Deep Cleaning: Perform deep cleaning of home quarterly including baseboards, windows, and appliances. 4-6 hours. DIY or hire service.',
    metadata: {
      taskId: 'task-8',
      category: 'cleaning',
      frequency: 'quarterly',
      difficulty: 'either',
      estimatedDuration: 300,
      estimatedCost: 200,
      season: 'all',
      priority: 'medium',
      tools: ['cleaning supplies', 'vacuum', 'mop'],
    },
  },
];

export const maintenanceTasks: MaintenanceTask[] = [
  {
    id: 'task-1',
    name: 'HVAC Filter Replacement',
    category: 'hvac',
    frequency: 'monthly',
    difficulty: 'diy',
    estimatedDuration: 30,
    estimatedCost: 20,
    description: 'Replace air filters to maintain air quality and system efficiency',
    tools: ['screwdriver', 'new filter'],
    season: 'all',
    priority: 'medium',
  },
  {
    id: 'task-2',
    name: 'Gutter Cleaning',
    category: 'landscaping',
    frequency: 'semi-annual',
    difficulty: 'either',
    estimatedDuration: 180,
    estimatedCost: 150,
    description: 'Clean gutters to prevent water damage and foundation issues',
    tools: ['ladder', 'gloves', 'trowel'],
    season: 'fall',
    priority: 'high',
  },
  {
    id: 'task-3',
    name: 'Water Heater Flush',
    category: 'plumbing',
    frequency: 'annual',
    difficulty: 'professional',
    estimatedDuration: 120,
    estimatedCost: 100,
    description: 'Flush water heater to remove sediment and extend lifespan',
    tools: ['garden hose', 'bucket'],
    season: 'all',
    priority: 'medium',
  },
  {
    id: 'task-4',
    name: 'Smoke Detector Battery Replacement',
    category: 'electrical',
    frequency: 'semi-annual',
    difficulty: 'diy',
    estimatedDuration: 10,
    estimatedCost: 5,
    description: 'Replace batteries in smoke detectors for safety',
    tools: ['new batteries', 'ladder'],
    season: 'all',
    priority: 'high',
  },
  {
    id: 'task-5',
    name: 'Lawn Aeration',
    category: 'landscaping',
    frequency: 'annual',
    difficulty: 'either',
    estimatedDuration: 180,
    estimatedCost: 80,
    description: 'Aerate lawn to improve water and nutrient absorption',
    tools: ['aerator', 'rake'],
    season: 'spring',
    priority: 'low',
  },
  {
    id: 'task-6',
    name: 'Refrigerator Coil Cleaning',
    category: 'appliance',
    frequency: 'annual',
    difficulty: 'diy',
    estimatedDuration: 45,
    estimatedCost: 0,
    description: 'Clean refrigerator coils to improve efficiency',
    tools: ['vacuum', 'coil brush'],
    season: 'all',
    priority: 'low',
  },
  {
    id: 'task-7',
    name: 'Roof Inspection',
    category: 'structural',
    frequency: 'annual',
    difficulty: 'professional',
    estimatedDuration: 120,
    estimatedCost: 200,
    description: 'Inspect roof for damage, leaks, or missing shingles',
    tools: ['ladder', 'binoculars'],
    season: 'spring',
    priority: 'high',
  },
  {
    id: 'task-8',
    name: 'Deep Cleaning',
    category: 'cleaning',
    frequency: 'quarterly',
    difficulty: 'either',
    estimatedDuration: 300,
    estimatedCost: 200,
    description: 'Deep cleaning of home including baseboards, windows, and appliances',
    tools: ['cleaning supplies', 'vacuum', 'mop'],
    season: 'all',
    priority: 'medium',
  },
];

export const serviceProviders: ServiceProvider[] = [
  {
    id: 'provider-1',
    name: 'QuickFix Plumbing',
    category: 'plumbing',
    rating: 4.5,
    availability: 'Mon-Fri 8am-6pm',
    contact: '555-0101',
    services: ['water heater flush', 'pipe repair', 'drain cleaning'],
    pricing: '$75/hour',
  },
  {
    id: 'provider-2',
    name: 'Bright Electric',
    category: 'electrical',
    rating: 4.8,
    availability: '24/7 emergency',
    contact: '555-0102',
    services: ['electrical inspection', 'wiring repair', 'panel upgrade'],
    pricing: '$90/hour',
  },
  {
    id: 'provider-3',
    name: 'Green Thumb Landscaping',
    category: 'landscaping',
    rating: 4.3,
    availability: 'Sat-Sun 7am-5pm',
    contact: '555-0103',
    services: ['lawn care', 'gutter cleaning', 'tree trimming'],
    pricing: '$60/hour',
  },
  {
    id: 'provider-4',
    name: 'Comfort HVAC',
    category: 'hvac',
    rating: 4.7,
    availability: 'Mon-Sat 7am-7pm',
    contact: '555-0104',
    services: ['HVAC maintenance', 'installation', 'repair'],
    pricing: '$85/hour',
  },
  {
    id: 'provider-5',
    name: 'Sparkle Clean',
    category: 'cleaning',
    rating: 4.6,
    availability: 'Mon-Fri 9am-5pm',
    contact: '555-0105',
    services: ['deep cleaning', 'regular cleaning', 'move-out cleaning'],
    pricing: '$50/hour',
  },
];
