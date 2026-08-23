'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Copy,
  Save,
  FileText,
  Loader2,
  ExternalLink,
  Check,
  Radio,
  Tv,
  BookOpen,
  Newspaper,
  Megaphone,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  Mic,
  Film,
  MessageSquare,
  AlertTriangle,
  ChevronDown,
  Info,
  Plus,
  Minus,
  ClipboardCopy,
  Zap,
  ImagePlus,
  X,
  Eye,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import { useAfriPulseStore, type SearchResult } from '@/lib/store';
import {
  outputFormats,
  toneOptions,
  primarySources,
  sourceCategories,
  trendingTopics,
  tvProgrammeTypes,
  guestCountOptions,
  speakerCountOptions,
} from '@/lib/sources';

const FORMAT_ICONS: Record<string, React.ElementType> = {
  'podcast-script': Radio,
  'tv-script': Tv,
  'story-script': BookOpen,
  'news-short': Newspaper,
  'campaign-deep-dive': Megaphone,
};

const TV_TYPE_ICONS: Record<string, React.ElementType> = {
  'interview': Users,
  'documentary': Film,
  'news-magazine': Newspaper,
  'panel-discussion': MessageSquare,
  'special-report': AlertTriangle,
};

// Compact format card data for the 2-col grid
const FORMAT_GRID_ITEMS = [
  { value: 'tv-script', label: 'TV Script', icon: Tv, duration: '20-25 min', activeColor: 'amber' as const },
  { value: 'podcast-script', label: 'Podcast', icon: Radio, duration: '10-12 min', activeColor: 'emerald' as const },
  { value: 'news-short', label: 'News Short', icon: Newspaper, duration: '3-5 min', activeColor: 'stone' as const },
  { value: 'story-script', label: 'Doc/Feature', icon: BookOpen, duration: '15-20 min', activeColor: 'amber' as const },
  { value: 'campaign-deep-dive', label: 'Campaign Ad', icon: Megaphone, duration: '60 sec', activeColor: 'rose' as const },
];

// Duration info per format
const FORMAT_DURATION_INFO: Record<string, { range: string; words: string; description: string }> = {
  'tv-script': {
    range: '20–25 min',
    words: '~3,500–4,500 words',
    description: 'Full broadcast-ready TV programme',
  },
  'podcast-script': {
    range: '10–12 min',
    words: '~1,600–2,000 words',
    description: 'Professional radio production',
  },
  'news-short': {
    range: '3–5 min',
    words: '~500–800 words',
    description: 'Detailed news bulletin',
  },
  'campaign-deep-dive': {
    range: '60 sec',
    words: '~140–160 spoken words',
    description: 'Political campaign ad jiggle/montage',
  },
  'story-script': {
    range: '15–20 min',
    words: '~2,500–3,500 words',
    description: 'Cinematic feature or documentary script',
  },
};

// Color classes per format for the compact grid
const FORMAT_ACTIVE_STYLES: Record<string, { border: string; bg: string; icon: string; text: string; badge: string }> = {
  'tv-script': {
    border: 'border-amber-300 ring-1 ring-amber-200',
    bg: 'bg-gradient-to-r from-amber-50 to-orange-50',
    icon: 'text-amber-600',
    text: 'text-amber-800',
    badge: 'bg-amber-200/60 text-amber-700',
  },
  'podcast-script': {
    border: 'border-emerald-300 ring-1 ring-emerald-200',
    bg: 'bg-gradient-to-r from-emerald-50 to-teal-50',
    icon: 'text-emerald-600',
    text: 'text-emerald-800',
    badge: 'bg-emerald-200/60 text-emerald-700',
  },
  'news-short': {
    border: 'border-stone-300 ring-1 ring-stone-200',
    bg: 'bg-gradient-to-r from-stone-50 to-gray-50',
    icon: 'text-stone-600',
    text: 'text-stone-800',
    badge: 'bg-stone-200/60 text-stone-600',
  },
  'story-script': {
    border: 'border-yellow-300 ring-1 ring-yellow-200',
    bg: 'bg-gradient-to-r from-yellow-50 to-amber-50',
    icon: 'text-yellow-700',
    text: 'text-yellow-800',
    badge: 'bg-yellow-200/60 text-yellow-700',
  },
  'campaign-deep-dive': {
    border: 'border-rose-300 ring-1 ring-rose-200',
    bg: 'bg-gradient-to-r from-rose-50 to-orange-50',
    icon: 'text-rose-600',
    text: 'text-rose-800',
    badge: 'bg-rose-200/60 text-rose-700',
  },
};

export function ContentStudio() {
  const {
    searchQuery,
    selectedCategory,
    outputFormat,
    tones,
    tvType,
    tvGuests,
    podcastSpeakers,
    positivePrompt,
    negativePrompt,
    searchResults,
    generatedContent,
    isSearching,
    isGenerating,
    setSearchQuery,
    setOutputFormat,
    toggleTone,
    setTvType,
    setTvGuests,
    setPodcastSpeakers,
    setPositivePrompt,
    setNegativePrompt,
    setSearchResults,
    setGeneratedContent,
    setIsSearching,
    setIsGenerating,
    posterImage,
    posterAnalysis,
    isAnalyzingPoster,
    setPosterImage,
    setPosterAnalysis,
    setIsAnalyzingPoster,
  } = useAfriPulseStore();

  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [displayedContent, setDisplayedContent] = useState('');
  const [copied, setCopied] = useState(false);
  const [enabledSources, setEnabledSources] = useState<string[]>(primarySources.map(s => s.name));
  const [step, setStep] = useState<'ask' | 'fetched' | 'generated'>('ask');
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Typing effect
  useEffect(() => {
    if (generatedContent && isGenerating) {
      setDisplayedContent('');
      let i = 0;
      const interval = setInterval(() => {
        if (i < generatedContent.length) {
          setDisplayedContent(generatedContent.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
          setIsGenerating(false);
        }
      }, 6);
      return () => clearInterval(interval);
    } else if (generatedContent && !isGenerating) {
      setDisplayedContent(generatedContent);
    }
  }, [generatedContent, isGenerating, setIsGenerating]);

  const toggleSource = (name: string) => {
    setEnabledSources(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  const toggleCategory = (catId: string) => {
    const catSources = primarySources.filter(s => s.category === catId);
    const allEnabled = catSources.every(s => enabledSources.includes(s.name));
    if (allEnabled) {
      setEnabledSources(prev => prev.filter(n => !catSources.some(s => s.name === n)));
    } else {
      setEnabledSources(prev => [...new Set([...prev, ...catSources.map(s => s.name)])]);
    }
  };

  const categorySourceCounts = useMemo(() =>
    sourceCategories
      .map(cat => {
        const sources = primarySources.filter(s => s.category === cat.id);
        const enabledCount = sources.filter(s => enabledSources.includes(s.name)).length;
        return { ...cat, sources, enabledCount };
      })
      .filter(c => c.sources.length > 0),
    [enabledSources]
  );

  // ── Poster Image Upload & Analysis ──
  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPEG, WebP)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPosterImage(dataUrl);
      setPosterAnalysis(null);
      // Auto-analyze
      analyzePoster(dataUrl, file.type);
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be re-uploaded
    e.target.value = '';
  };

  const analyzePoster = async (dataUrl: string, mimeType: string) => {
    setIsAnalyzingPoster(true);
    try {
      const base64 = dataUrl.split(',')[1];
      const res = await fetch('/api/analyze-poster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `Analysis failed (${res.status})`);
      setPosterAnalysis(data.analysis);
      toast.success('Campaign poster analysed!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to analyse poster. Please try again.');
    } finally {
      setIsAnalyzingPoster(false);
    }
  };

  const removePoster = () => {
    setPosterImage(null);
    setPosterAnalysis(null);
    setIsAnalyzingPoster(false);
  };

  // ── Search Mutation ──
  const searchMutation = useMutation({
    mutationFn: async () => {
      // Enrich query with poster analysis if available
      let enrichedQuery = localQuery;
      if (posterAnalysis) {
        enrichedQuery = `${localQuery} ${posterAnalysis.slice(0, 500)}`;
      }
      const res = await fetch('/api/search-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: enrichedQuery, category: selectedCategory, num: 10, sources: enabledSources }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `Search failed (${res.status})`);
      return data;
    },
    onMutate: () => {
      setIsSearching(true);
      setSearchResults([]);
      setGeneratedContent('');
      setDisplayedContent('');
      setStep('fetched');
    },
    onSuccess: (data) => {
      setIsSearching(false);
      setSearchResults(data.results || []);
      setStep('fetched');
      const posterNote = posterAnalysis ? ' (enriched from poster)' : '';
      toast.success(`Fetched ${data.results?.length || 0} articles from ${data.sourcesUsed?.join(', ') || 'African sources'}${posterNote}`);
    },
    onError: (err: Error) => {
      setIsSearching(false);
      toast.error(err.message || 'Search failed. Please try again.');
    },
  });

  // ── Generate Mutation ──
  const generateMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        query: localQuery,
        results: searchResults,
        format: outputFormat,
        tones,
        positivePrompt,
        negativePrompt,
      };
      // Attach poster analysis as extra context if available
      if (posterAnalysis) {
        payload.posterAnalysis = posterAnalysis;
      }
      // Attach format-specific params
      if (outputFormat === 'tv-script') {
        payload.tvType = tvType;
        payload.tvGuests = parseInt(tvGuests);
      }
      if (outputFormat === 'podcast-script') {
        payload.podcastSpeakers = parseInt(podcastSpeakers);
      }
      const res = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `Generation failed (${res.status})`);
      return data;
    },
    onMutate: () => {
      setIsGenerating(true);
      setGeneratedContent('');
      setDisplayedContent('');
      setStep('fetched');
    },
    onSuccess: (data) => {
      if (!data.content) {
        setIsGenerating(false);
        toast.error('The script was empty. Please try again.');
        return;
      }
      setGeneratedContent(data.content);
      setStep('generated');
      toast.success('Script generated successfully!');
    },
    onError: (err: Error) => {
      setIsGenerating(false);
      toast.error(err.message || 'Generation failed. Please try again.');
    },
  });

  const handleSearch = () => {
    if (!localQuery.trim()) { toast.error('Ask something about African business'); return; }
    if (enabledSources.length === 0) { toast.error('Select at least one source'); return; }
    setSearchQuery(localQuery);
    searchMutation.mutate();
  };

  const handleTrending = (topic: string) => {
    setLocalQuery(topic);
    setSearchQuery(topic);
    searchMutation.mutate();
  };

  const handleGenerate = () => {
    if (searchResults.length === 0) { toast.error('Fetch articles first'); return; }
    generateMutation.mutate();
  };

  const handleCopy = async () => {
    const text = displayedContent || generatedContent;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Script copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    const text = displayedContent || generatedContent;
    if (!text) return;
    const fmt = outputFormats.find(f => f.value === outputFormat)?.label || 'script';
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `afripulse-${localQuery.replace(/\s+/g, '-').toLowerCase()}-${outputFormat}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Script saved!');
  };

  const handleFormatSelect = (value: string) => {
    setOutputFormat(value);
  };

  // Derive the current duration info
  const currentDuration = FORMAT_DURATION_INFO[outputFormat];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* ══════ LEFT PANEL ══════ */}
      <div className="lg:col-span-5">
        <div className="overflow-y-auto max-h-[calc(100vh-80px)] space-y-3 pr-1 pb-6 scroll-smooth">

        {/* ═══ STEP 1: ASK ═══ */}
        <Card className="border-amber-100 bg-white">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-6 rounded-full bg-amber-600 text-white text-xs font-bold">1</div>
              <CardTitle className="text-base">Ask Your Question</CardTitle>
            </div>
            <p className="text-xs text-gray-400 mt-1">Type what you want to know — articles will be fetched directly from the sources.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder='e.g. What is trending on African firms now?'
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1"
              />
              {/* Image Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePosterUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzingPoster}
                className="shrink-0 border-dashed border-2 border-gray-300 hover:border-amber-400 hover:bg-amber-50 text-gray-500 hover:text-amber-700"
                title="Upload campaign poster image"
              >
                {isAnalyzingPoster ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
              </Button>
              <Button onClick={handleSearch} disabled={isSearching || isAnalyzingPoster} className="bg-amber-600 hover:bg-amber-700 text-white shrink-0">
                {isSearching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
              </Button>
            </div>

            {/* ── Poster Upload Hint ── */}
            {!posterImage && !isAnalyzingPoster && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-lg border-2 border-dashed border-gray-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all group cursor-pointer"
              >
                <div className="p-1.5 rounded-md bg-gray-100 group-hover:bg-amber-100 transition-colors">
                  <ImagePlus className="size-4 text-gray-400 group-hover:text-amber-600 transition-colors" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-medium text-gray-500 group-hover:text-amber-700 transition-colors">Upload a campaign poster</p>
                  <p className="text-[11px] text-gray-400">AI will analyse the image and enrich your search &amp; scripts</p>
                </div>
              </button>
            )}

            {/* ── Poster Preview & Analysis ── */}
            <AnimatePresence>
              {(posterImage || isAnalyzingPoster) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50/80 to-orange-50/80 overflow-hidden">
                    {/* Poster Header */}
                    <div className="flex items-center justify-between px-3 py-2 bg-amber-100/60 border-b border-amber-200">
                      <div className="flex items-center gap-2">
                        <Eye className="size-3.5 text-amber-700" />
                        <span className="text-xs font-semibold text-amber-800">Campaign Poster Analysis</span>
                      </div>
                      <button
                        onClick={removePoster}
                        className="p-1 rounded-md hover:bg-amber-200/60 transition-colors"
                        title="Remove poster"
                      >
                        <X className="size-3 text-amber-600" />
                      </button>
                    </div>

                    <div className="p-3 flex gap-3">
                      {/* Thumbnail */}
                      {posterImage && (
                        <div className="shrink-0">
                          <img
                            src={posterImage}
                            alt="Uploaded campaign poster"
                            className="w-20 h-28 object-cover rounded-md border border-amber-200 shadow-sm"
                          />
                        </div>
                      )}

                      {/* Analysis Content */}
                      <div className="min-w-0 flex-1">
                        {isAnalyzingPoster ? (
                          <div className="space-y-2 py-2">
                            <div className="flex items-center gap-2">
                              <Loader2 className="size-3.5 text-amber-600 animate-spin" />
                              <span className="text-xs text-amber-700 font-medium">Analysing poster with AI...</span>
                            </div>
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-4/5" />
                            <Skeleton className="h-3 w-3/5" />
                          </div>
                        ) : posterAnalysis ? (
                          <ScrollArea className="max-h-[160px]">
                            <div className="prose prose-[10px] max-w-none text-gray-700 leading-relaxed
                              prose-headings:text-gray-800 prose-headings:font-bold prose-headings:text-xs
                              prose-p:text-[11px] prose-p:leading-relaxed prose-p:my-0.5
                              prose-strong:text-gray-800
                            ">
                              <ReactMarkdown>{posterAnalysis}</ReactMarkdown>
                            </div>
                          </ScrollArea>
                        ) : null}
                      </div>
                    </div>

                    {/* Integration Notice */}
                    {posterAnalysis && !isAnalyzingPoster && (
                      <div className="px-3 pb-2.5">
                        <div className="flex items-start gap-1.5 p-2 rounded-md bg-emerald-50 border border-emerald-200">
                          <CheckCircle2 className="size-3 text-emerald-600 mt-0.5 shrink-0" />
                          <p className="text-[11px] text-emerald-700 leading-relaxed">
                            Poster info will enrich your <strong>search results</strong> and <strong>generated scripts</strong> automatically.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div>
              <p className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-1">
                <TrendingUp className="size-3" /> Quick Trending
              </p>
              <div className="flex flex-wrap gap-1.5">
                {trendingTopics.slice(0, 4).map((topic) => (
                  <button
                    key={topic}
                    onClick={() => handleTrending(topic)}
                    disabled={isSearching}
                    className="px-2.5 py-1 text-xs rounded-full bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors disabled:opacity-50"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ═══ STEP 2: FORMAT SELECTION (compact 2-col grid) ═══ */}
        <Card className="border-orange-100 bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-6 rounded-full bg-orange-600 text-white text-xs font-bold">2</div>
                <CardTitle className="text-base">Format</CardTitle>
              </div>
              {currentDuration && (
                <span className="text-[11px] font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                  <Clock className="size-3 inline mr-0.5 -mt-0.5" />
                  {currentDuration.range} · {currentDuration.words}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {/* Compact 2-column grid of 5 format cards */}
            <div className="grid grid-cols-2 gap-2">
              {FORMAT_GRID_ITEMS.map((fmt) => {
                const isActive = outputFormat === fmt.value;
                const styles = FORMAT_ACTIVE_STYLES[fmt.value];
                const Icon = fmt.icon;
                return (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => handleFormatSelect(fmt.value)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all border ${
                      isActive
                        ? `${styles.border} ${styles.bg}`
                        : 'border-gray-100 hover:bg-gray-50 hover:border-gray-200'
                    }`}
                  >
                    <Icon className={`size-4 shrink-0 ${isActive ? styles.icon : 'text-gray-400'}`} />
                    <div className="min-w-0 flex-1">
                      <span className={`text-xs font-medium block leading-tight ${isActive ? styles.text : 'text-gray-600'}`}>
                        {fmt.label}
                      </span>
                      <span className={`text-[10px] leading-tight block mt-0.5 ${isActive ? styles.badge : 'bg-gray-200 text-gray-500'} px-1.5 py-0 rounded-full inline-block`}>{
                        fmt.duration
                      }</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── Expanded format details (TV type, speakers, etc.) ── */}
            <AnimatePresence>
              {outputFormat === 'tv-script' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3">
                    <Separator />
                    {/* Duration Banner */}
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
                      <div className="p-1.5 rounded-lg bg-amber-100">
                        <Clock className="size-4 text-amber-700" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-amber-800">20–25 Minute TV Programme</p>
                        <p className="text-xs text-amber-600">~3,500–4,500 words · Broadcast-ready with full production cues</p>
                      </div>
                    </div>
                    {/* TV Programme Type */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-gray-500">Programme Type</Label>
                      <div className="space-y-1">
                        {tvProgrammeTypes.map((t) => {
                          const TypeIcon = TV_TYPE_ICONS[t.value] || Tv;
                          const active = tvType === t.value;
                          return (
                            <button
                              key={t.value}
                              onClick={() => setTvType(t.value)}
                              className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-left text-sm transition-all ${
                                active
                                  ? 'bg-amber-50 border border-amber-300 text-amber-800 font-medium'
                                  : 'bg-gray-50 border border-transparent text-gray-600 hover:bg-gray-100'
                              }`}
                            >
                              <TypeIcon className={`size-4 shrink-0 ${active ? 'text-amber-600' : 'text-gray-400'}`} />
                              <div className="min-w-0 flex-1">
                                <span>{t.label}</span>
                                <p className="text-[11px] text-gray-400 font-normal mt-0.5">{t.description}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {/* Guest Count */}
                    {tvType !== 'documentary' && tvType !== 'special-report' && (
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-gray-500">Number of Guests</Label>
                        <div className="grid grid-cols-4 gap-2">
                          {guestCountOptions.map((g) => {
                            const active = tvGuests === g.value;
                            return (
                              <button
                                key={g.value}
                                onClick={() => setTvGuests(g.value)}
                                className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-sm transition-all ${
                                  active
                                    ? 'bg-amber-100 border-2 border-amber-400 text-amber-800 font-semibold'
                                    : 'bg-gray-50 border-2 border-transparent text-gray-500 hover:bg-gray-100'
                                }`}
                              >
                                <Users className="size-3.5" />
                                {g.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Info className="size-3" />
                          {tvType === 'interview' && `1 anchor + ${tvGuests} guest${parseInt(tvGuests) > 1 ? 's' : ''} in-studio`}
                          {tvType === 'panel-discussion' && `1 moderator + ${tvGuests} panellists`}
                          {tvType === 'news-magazine' && `${tvGuests} segment contributor${parseInt(tvGuests) > 1 ? 's' : ''} across the show`}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {outputFormat === 'podcast-script' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3">
                    <Separator />
                    {/* Duration Banner */}
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
                      <div className="p-1.5 rounded-lg bg-emerald-100">
                        <Clock className="size-4 text-emerald-700" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-emerald-800">10–12 Minute Podcast</p>
                        <p className="text-xs text-emerald-600">~1,600–2,000 words · Professional radio station production</p>
                      </div>
                    </div>
                    {/* Speaker Count */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-gray-500">Number of Speakers</Label>
                      <div className="grid grid-cols-4 gap-2">
                        {speakerCountOptions.map((s) => {
                          const active = podcastSpeakers === s.value;
                          return (
                            <button
                              key={s.value}
                              onClick={() => setPodcastSpeakers(s.value)}
                              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-sm transition-all ${
                                active
                                  ? 'bg-emerald-100 border-2 border-emerald-400 text-emerald-800 font-semibold'
                                  : 'bg-gray-50 border-2 border-transparent text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              <Mic className="size-3.5" />
                              {s.label}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1">
                        <Info className="size-3" />
                        {podcastSpeakers === '1' && 'Solo host — monologue with listener call-in cues'}
                        {podcastSpeakers === '2' && '2 co-hosts — banter, interview, and discussion segments'}
                        {podcastSpeakers === '3' && '3 speakers — main host + 2 regular contributors'}
                        {podcastSpeakers === '4' && '4 speakers — panel-style with multiple perspectives'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {outputFormat === 'news-short' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3">
                    <Separator />
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-stone-50 to-gray-50 border border-stone-200">
                      <div className="p-1.5 rounded-lg bg-stone-100">
                        <Clock className="size-4 text-stone-700" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-stone-800">3–5 Minute News Short</p>
                        <p className="text-xs text-stone-600">~500–800 words · Detailed news bulletin with anchor intro and sign-off</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Info className="size-3" />
                      Single-anchor broadcast format. Includes headlines, key details, source attribution, and a closing summary.
                    </p>
                  </div>
                </motion.div>
              )}

              {outputFormat === 'story-script' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3">
                    <Separator />
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
                      <div className="p-1.5 rounded-lg bg-amber-100">
                        <BookOpen className="size-4 text-amber-700" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-amber-800">Feature / Documentary Script</p>
                        <p className="text-xs text-amber-600">~2,500–3,500 words · Cinematic narrative with scene-setting, dialogue, and production cues</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Info className="size-3" />
                      Narrative, cinematic style with vivid scene-setting, protagonist introduction, conflict, journey, impact, and closing scene. Fact-based but emotionally engaging.
                    </p>
                  </div>
                </motion.div>
              )}

              {outputFormat === 'campaign-deep-dive' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3">
                    <Separator />
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-200">
                      <div className="p-1.5 rounded-lg bg-rose-100">
                        <Zap className="size-4 text-rose-700" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-rose-800">60-Second Political Campaign Ad</p>
                        <p className="text-xs text-rose-600">~140–160 spoken words · High-energy jiggle/montage with production cues</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Info className="size-3" />
                      Production-ready script with [VISUAL:], [AUDIO:], [VOICEOVER:], [CANDIDATE:], [CHYRON:] tags. Includes hook, montage, emotional peak, and end card with call-to-action.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* ═══ STEP 3: SOURCES ═══ */}
        <Card className="border-emerald-100 bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-6 rounded-full bg-emerald-600 text-white text-xs font-bold">3</div>
                <CardTitle className="text-base">Sources</CardTitle>
                <Badge variant="secondary" className="text-[10px] font-medium bg-emerald-100 text-emerald-700">{enabledSources.length}/{primarySources.length}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEnabledSources([])}
                  className="text-[11px] text-gray-400 hover:text-gray-600 font-medium"
                >
                  Clear
                </button>
                <button
                  onClick={() => setEnabledSources(primarySources.map(s => s.name))}
                  className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  All
                </button>
                <button
                  onClick={() => setSourcesExpanded(prev => !prev)}
                  className="p-1 rounded-md hover:bg-emerald-50 transition-colors"
                  title={sourcesExpanded ? 'Collapse sources' : 'Expand sources'}
                >
                  <ChevronDown className={`size-4 text-emerald-600 transition-transform duration-200 ${sourcesExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {/* Category Chips — always visible */}
            <div className="flex flex-wrap gap-1.5">
              {categorySourceCounts.map((cat) => {
                const allEnabled = cat.enabledCount === cat.sources.length;
                const noneEnabled = cat.enabledCount === 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                      allEnabled
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : noneEnabled
                        ? 'bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200'
                        : 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
                    }`}
                  >
                    <MapPin className="size-3" />
                    {cat.name} ({cat.enabledCount}/{cat.sources.length})
                  </button>
                );
              })}
            </div>

            {/* Individual Sources — toggle without AnimatePresence to avoid overlay */}
            {sourcesExpanded && (
              <div className="border-t border-gray-100 pt-2">
                <ScrollArea className="max-h-[200px] pr-1">
                  {categorySourceCounts.map((cat) => (
                    <div key={cat.id} className="mb-1">
                      <button
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className="w-full flex items-center gap-2 px-2 py-1 rounded-md hover:bg-gray-50 transition-colors group"
                      >
                        <Checkbox
                          checked={cat.enabledCount === cat.sources.length}
                          className={cat.enabledCount === cat.sources.length ? 'border-emerald-600 bg-emerald-600' : ''}
                        />
                        <MapPin className={`size-3 ${cat.enabledCount === cat.sources.length ? 'text-emerald-600' : 'text-gray-400'}`} />
                        <span className={`text-xs font-semibold flex-1 text-left ${cat.enabledCount === cat.sources.length ? 'text-emerald-700' : 'text-gray-600'}`}>{cat.name}</span>
                        <span className="text-[10px] text-gray-400">{cat.enabledCount}/{cat.sources.length}</span>
                      </button>
                      <div className="ml-5 pl-3 border-l border-gray-100">
                        {cat.sources.map((source) => {
                          const checked = enabledSources.includes(source.name);
                          return (
                            <label
                              key={source.id}
                              className="flex items-center gap-2.5 py-1 pr-1 rounded hover:bg-gray-50/50 cursor-pointer transition-colors group"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => toggleSource(source.name)}
                                className="size-3.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-xs font-medium ${checked ? 'text-emerald-700' : 'text-gray-600'} group-hover:text-emerald-600 transition-colors`}>{source.name}</span>
                                  <a
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-gray-300 hover:text-amber-500 transition-colors"
                                  >
                                    <ExternalLink className="size-2.5" />
                                  </a>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ═══ STEP 4: CONFIGURE & GENERATE ═══ */}
        <Card className="border-orange-100 bg-white">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-6 rounded-full bg-orange-600 text-white text-xs font-bold">4</div>
              <CardTitle className="text-base">Configure &amp; Generate</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Tone — Multi-select blend */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-500">Tone Blend</Label>
                <span className="text-[10px] text-gray-400">Combine for a more human feel</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {toneOptions.map((t) => {
                  const active = tones.includes(t.value);
                  const isComedy = t.value === 'comedy';
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => toggleTone(t.value)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                        active
                          ? isComedy
                            ? 'bg-rose-50 border-rose-300 text-rose-800 shadow-sm'
                            : 'bg-amber-50 border-amber-300 text-amber-800 shadow-sm'
                          : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100 hover:border-gray-300'
                      }`}
                    >
                      {active && <Check className={`size-3 ${isComedy ? 'text-rose-600' : 'text-amber-600'}`} />}
                      {t.label}
                    </button>
                  );
                })}
              </div>
              {tones.length > 1 && (
                <p className="text-[11px] text-amber-600 flex items-center gap-1">
                  <Sparkles className="size-3" />
                  Blending {tones.length} tones for a more natural, human delivery
                </p>
              )}
            </div>

            {/* ── Positive / Negative Prompt Filters ── */}
            {searchResults.length > 0 && (
              <div className="space-y-2.5">
                <Separator />
                <p className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                  <Info className="size-3" />
                  Filter what the script includes or excludes (optional)
                </p>

                {/* Positive Prompt */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
                    <Plus className="size-3" />
                    Include / Focus On
                  </Label>
                  <Textarea
                    value={positivePrompt}
                    onChange={(e) => setPositivePrompt(e.target.value)}
                    placeholder="e.g. Focus on Nigerian fintech companies, mention specific funding amounts, include quotes from founders, emphasise mobile money growth..."
                    className="min-h-[60px] text-sm border-emerald-200 focus-visible:ring-emerald-400 resize-none bg-emerald-50/30 placeholder:text-emerald-300"
                    rows={2}
                  />
                  <p className="text-[11px] text-gray-400">Things you want the script to emphasise or include</p>
                </div>

                {/* Negative Prompt */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-red-500 flex items-center gap-1.5">
                    <Minus className="size-3" />
                    Exclude / Avoid
                  </Label>
                  <Textarea
                    value={negativePrompt}
                    onChange={(e) => setNegativePrompt(e.target.value)}
                    placeholder="e.g. Don't mention crypto, exclude South Africa, no gender-specific language, avoid speculative projections..."
                    className="min-h-[60px] text-sm border-red-200 focus-visible:ring-red-400 resize-none bg-red-50/30 placeholder:text-red-300"
                    rows={2}
                  />
                  <p className="text-[11px] text-gray-400">Things you want the script to skip or leave out</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isSearching || isGenerating || searchResults.length === 0}
              className="w-full bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-700 hover:to-emerald-700 text-white font-semibold"
              size="lg"
            >
              {isGenerating ? (
                <><Loader2 className="size-4 animate-spin mr-2" /> Generating {currentDuration ? `${currentDuration.range} ` : ''}Script...</>
              ) : (
                <><Sparkles className="size-4 mr-2" /> Generate {currentDuration ? `${currentDuration.range} ` : ''}Script</>
              )}
            </Button>

            {searchResults.length > 0 && (
              <p className="text-xs text-center text-gray-400">
                {searchResults.length} articles ready · {currentDuration ? `${currentDuration.range} · ` : ''}Choose format above
              </p>
            )}
          </CardContent>
        </Card>

        </div>{/* end scroll container */}
      </div>{/* end left col */}

      {/* ══════ RIGHT PANEL: Results ══════ */}
      <div className="lg:col-span-7">
        <Card className="border-amber-100 bg-white min-h-[600px] flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="p-1.5 rounded-md bg-gradient-to-br from-amber-100 to-emerald-100">
                  <FileText className="size-4 text-amber-700" />
                </div>
                <span id="studio-output-title">
                  {step === 'generated'
                    ? `Generated ${currentDuration ? `${currentDuration.range} ` : ''}Script`
                    : step === 'fetched'
                    ? `Fetched Articles (${searchResults.length})`
                    : 'Script Output'}
                </span>
              </CardTitle>
              {(displayedContent || generatedContent) && !isGenerating && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="size-3 mr-1" /> : <Copy className="size-3 mr-1" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleSave}>
                    <Save className="size-3 mr-1" /> Save .md
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full max-h-[700px]">
              {/* ── Loading: Searching ── */}
              {isSearching && (
                <div className="space-y-4 pr-4">
                  <div className="flex items-center gap-3 mb-6">
                    <Loader2 className="size-5 text-amber-600 animate-spin" />
                    <span className="text-sm text-gray-500">Fetching from {enabledSources.join(', ')}...</span>
                  </div>
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-4" style={{ width: `${85 + Math.random() * 15}%` }} />
                  ))}
                </div>
              )}

              {/* ── Loading: Generating ── */}
              {isGenerating && displayedContent === '' && (
                <div className="space-y-4 pr-4">
                  <div className="flex items-center gap-3 mb-6">
                    <Sparkles className="size-5 text-emerald-600 animate-pulse" />
                    <span className="text-sm text-gray-500">
                      AI is crafting a {currentDuration ? `${currentDuration.range} ` : ''}script...
                    </span>
                  </div>
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="h-4" style={{ width: `${75 + Math.random() * 25}%` }} />
                  ))}
                </div>
              )}

              {/* ── Fetched Articles List ── */}
              {step === 'fetched' && !isSearching && !isGenerating && searchResults.length > 0 && (
                <div className="space-y-3 pr-4">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 className="size-5 text-emerald-600" />
                    <span className="text-sm font-medium text-gray-700">{searchResults.length} articles fetched from African sources</span>
                  </div>
                  {searchResults.map((result, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-lg border border-gray-100 hover:border-amber-200 hover:bg-amber-50/30 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="text-sm font-medium text-gray-800 group-hover:text-amber-700 transition-colors line-clamp-2 leading-snug">
                            {result.title}
                          </h4>
                          <ExternalLink className="size-3 text-gray-300 group-hover:text-amber-500 shrink-0 mt-0.5" />
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-2 mb-2">{result.snippet}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] px-1.5 py-0">
                            {result.source}
                          </Badge>
                          {result.date && <span>{result.date}</span>}
                        </div>
                      </a>
                    </motion.div>
                  ))}
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <p className="text-center text-sm text-gray-500 mb-3">
                      Select a format and configure it on the left, then click <strong>"Generate Script"</strong>
                    </p>
                    <div className="flex justify-center">
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>Fetched</span>
                        <ArrowRight className="size-3" />
                        <span className="font-medium text-orange-600">Configure Format</span>
                        <ArrowRight className="size-3" />
                        <span className="font-medium text-emerald-600">Generate Script</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Generated Script Content ── */}
              {displayedContent && !isSearching && (
                <motion.div
                  ref={contentRef}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="pr-4 relative"
                >
                  {/* ── Floating Copy Button ── */}
                  {displayedContent && !isGenerating && (
                    <div className="sticky top-4 z-10 flex justify-end mb-3">
                      <Button
                        onClick={handleCopy}
                        className={`shadow-lg transition-all ${
                          copied
                            ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                        }`}
                        size="sm"
                      >
                        {copied ? (
                          <><Check className="size-4 mr-2" /> Copied — Paste in WordPad</>
                        ) : (
                          <><ClipboardCopy className="size-4 mr-2" /> Copy Full Script</>
                        )}
                      </Button>
                    </div>
                  )}

                  {/* Word count indicator */}
                  {displayedContent && !isGenerating && (
                    <div className="flex items-center gap-4 mb-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><FileText className="size-3" /> {displayedContent.split(/\s+/).filter(Boolean).length.toLocaleString()} words</span>
                      {currentDuration && <span className="flex items-center gap-1"><Clock className="size-3" /> {currentDuration.range}</span>}
                    </div>
                  )}

                  <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed
                    prose-headings:text-gray-900 prose-headings:font-bold
                    prose-h1:text-2xl prose-h1:mt-0 prose-h1:mb-4
                    prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
                    prose-h3:text-lg prose-h3:mt-5 prose-h3:mb-2
                    prose-p:text-gray-600 prose-p:leading-relaxed
                    prose-strong:text-gray-800
                    prose-a:text-amber-600 prose-a:no-underline hover:prose-a:underline
                    prose-ul:text-gray-600 prose-ol:text-gray-600
                    prose-blockquote:border-l-amber-500 prose-blockquote:text-gray-500
                    prose-code:text-amber-700 prose-code:bg-amber-50 prose-code:px-1 prose-code:rounded
                  ">
                    <ReactMarkdown>{displayedContent}</ReactMarkdown>
                  </div>
                  {isGenerating && (
                    <span className="inline-block w-2 h-4 bg-amber-600 animate-pulse ml-0.5 align-middle" />
                  )}

                  {/* Bottom copy button for long scripts */}
                  {displayedContent && !isGenerating && (
                    <div className="mt-8 pt-4 border-t border-gray-100 flex justify-center">
                      <Button
                        onClick={handleCopy}
                        variant="outline"
                        className={`border-2 ${
                          copied
                            ? 'border-emerald-400 text-emerald-700 bg-emerald-50'
                            : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                        }`}
                      >
                        {copied ? (
                          <><Check className="size-4 mr-2" /> Copied!</>
                        ) : (
                          <><ClipboardCopy className="size-4 mr-2" /> Copy Full Script to Clipboard</>
                        )}
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Source Citations (after generation) ── */}
              {searchResults.length > 0 && displayedContent && !isGenerating && (
                <div className="mt-6 pt-4 border-t border-gray-100 pr-4">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
                    Sources Referenced
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {searchResults.slice(0, 8).map((result, i) => (
                      <a key={i} href={result.url} target="_blank" rel="noopener noreferrer">
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer">
                          {result.source}
                          <ExternalLink className="size-2.5 ml-1" />
                        </Badge>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Empty State ── */}
              {!displayedContent && !generatedContent && !isSearching && !isGenerating && step === 'ask' && (
                <div className="flex flex-col items-center justify-center h-[500px] text-center px-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-emerald-50 mb-4">
                    <Sparkles className="size-8 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Ask → Fetch → Script</h3>
                  <p className="text-sm text-gray-400 max-w-md leading-relaxed mb-6">
                    Type a question about African business. We'll fetch real articles from TechCabal, Disrupt Africa, CNBC Africa, and more — then convert them into broadcast-ready scripts for TV, podcasts, and news bulletins.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center gap-2 text-xs text-gray-400">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 font-medium">
                      <span>1. Ask</span>
                    </div>
                    <ArrowRight className="size-3 text-gray-300" />
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                      <span>2. Fetch Articles</span>
                    </div>
                    <ArrowRight className="size-3 text-gray-300" />
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 font-medium">
                      <span>3. Generate Script</span>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
