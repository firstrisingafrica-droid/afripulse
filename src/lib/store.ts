import { create } from 'zustand';

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  date?: string;
  content?: string;
}

interface AfriPulseState {
  searchQuery: string;
  selectedCategory: string;
  outputFormat: string;
  tones: string[];
  tvType: string;
  tvGuests: string;
  podcastSpeakers: string;
  positivePrompt: string;
  negativePrompt: string;
  searchResults: SearchResult[];
  generatedContent: string;
  isSearching: boolean;
  isGenerating: boolean;
  activeSection: string;
  posterImage: string | null;
  posterAnalysis: string | null;
  isAnalyzingPoster: boolean;

  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setOutputFormat: (format: string) => void;
  toggleTone: (tone: string) => void;
  setTones: (tones: string[]) => void;
  setTvType: (tvType: string) => void;
  setTvGuests: (guests: string) => void;
  setPodcastSpeakers: (speakers: string) => void;
  setPositivePrompt: (prompt: string) => void;
  setNegativePrompt: (prompt: string) => void;
  setSearchResults: (results: SearchResult[]) => void;
  setGeneratedContent: (content: string) => void;
  setIsSearching: (searching: boolean) => void;
  setIsGenerating: (generating: boolean) => void;
  setActiveSection: (section: string) => void;
  setPosterImage: (image: string | null) => void;
  setPosterAnalysis: (analysis: string | null) => void;
  setIsAnalyzingPoster: (analyzing: boolean) => void;
}

export const useAfriPulseStore = create<AfriPulseState>((set) => ({
  searchQuery: '',
  selectedCategory: 'all',
  outputFormat: 'tv-script',
  tones: ['professional'],
  tvType: 'interview',
  tvGuests: '2',
  podcastSpeakers: '2',
  positivePrompt: '',
  negativePrompt: '',
  searchResults: [],
  generatedContent: '',
  isSearching: false,
  isGenerating: false,
  activeSection: 'hero',
  posterImage: null,
  posterAnalysis: null,
  isAnalyzingPoster: false,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setOutputFormat: (format) => set({ outputFormat: format }),
  toggleTone: (tone) =>
    set((s) => ({
      tones: s.tones.includes(tone)
        ? s.tones.length > 1
          ? s.tones.filter((t) => t !== tone)
          : s.tones // keep at least one
        : [...s.tones, tone],
    })),
  setTones: (tones) => set({ tones: tones.length > 0 ? tones : ['professional'] }),
  setTvType: (tvType) => set({ tvType: tvType }),
  setTvGuests: (guests) => set({ tvGuests: guests }),
  setPodcastSpeakers: (speakers) => set({ podcastSpeakers: speakers }),
  setPositivePrompt: (prompt) => set({ positivePrompt: prompt }),
  setNegativePrompt: (prompt) => set({ negativePrompt: prompt }),
  setSearchResults: (results) => set({ searchResults: results }),
  setGeneratedContent: (content) => set({ generatedContent: content }),
  setIsSearching: (searching) => set({ isSearching: searching }),
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  setActiveSection: (section) => set({ activeSection: section }),
  setPosterImage: (image) => set({ posterImage: image }),
  setPosterAnalysis: (analysis) => set({ posterAnalysis: analysis }),
  setIsAnalyzingPoster: (analyzing) => set({ isAnalyzingPoster: analyzing }),
}));
