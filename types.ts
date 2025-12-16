export interface Scene {
  sceneId: number;
  visualDescription: string;
  caption: string;
}

export interface GeneratedScene extends Scene {
  imageUrl?: string;
  isLoading: boolean;
  error?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum ImageSize {
  Size1K = '1K',
  Size2K = '2K',
  Size4K = '4K',
}

// Augment window for the AI Studio specific API
declare global {
  // The error "Property 'aistudio' must be of type 'AIStudio'" indicates 
  // that window.aistudio is already declared with type AIStudio.
  // We augment the AIStudio interface to ensure it has the required methods.
  interface AIStudio {
    hasSelectedApiKey(): Promise<boolean>;
    openSelectKey(): Promise<void>;
  }
}
