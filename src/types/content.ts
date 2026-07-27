export type PublishState = 'draft' | 'published';
export type MediaKind = 'image' | 'video' | 'poster' | 'document';

export interface SiteIdentity {
  name: string;
  title: string;
  rolePhrases: string[];
  introduction: string;
  careerGoal: string;
  availability: string | null;
  location: string;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  resumeUrl: string | null;
}

export interface MediaItem {
  id: string;
  storageBucket: string;
  storagePath: string | null;
  thumbnailPath: string | null;
  mediaType: MediaKind;
  width: number;
  height: number;
  aspectRatio: number;
  title: string;
  caption: string | null;
  alt: string;
  tags: string[];
  category: string;
  focalPoint: { x: number; y: number };
  dominantColor: string;
  featured: boolean;
  state: PublishState;
  displayOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: number | null;
  role: string;
  technologies: string[];
  clientName: string | null;
  liveUrl: string | null;
  repositoryUrl: string | null;
  videoUrl: string | null;
  challenge: string;
  process: string;
  solution: string;
  result: string;
  metrics: Array<{ label: string; value: string }>;
  confidentialityStatus: 'public' | 'confidential' | 'private';
  featured: boolean;
  state: PublishState;
  displayOrder: number;
  media: MediaItem[];
}

export interface ServiceArea {
  number: string;
  title: string;
  description: string;
  previewLabel: string;
}

export interface ExperienceItem {
  label: string;
  title: string;
  detail: string;
}

export interface Gallery {
  id: string;
  slug: string;
  title: string;
  description: string;
  state: PublishState;
  displayOrder: number;
  media: MediaItem[];
}
