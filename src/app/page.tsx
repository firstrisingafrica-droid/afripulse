'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Monitor,
  Megaphone,
  TrendingUp,
  Hash,
  ChevronDown,
  ArrowUp,
  Sparkles,
  Newspaper,
  Globe,
  Zap,
  Heart,
  Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAfriPulseStore, type SearchResult } from '@/lib/store';
import { sources, sourceCategories, searchCategories, primarySources } from '@/lib/sources';
import { NewsCard } from '@/components/news-card';
import { SourceCard } from '@/components/source-card';
import { ContentStudio } from '@/components/content-studio';
import { ArticleDialog } from '@/components/article-dialog';

// ─── Nav Links ────────────────────────────────────────────────
const navLinks = [
  { label: 'Categories', href: '#categories' },
  { label: 'Sources', href: '#sources' },
  { label: 'AI Studio', href: '#studio' },
  { label: 'Trending', href: '#trending' },
];

// ─── Category Cards ───────────────────────────────────────────
const categoryCards = [
  {
    id: 'business-tech',
    label: 'Business & Tech',
    icon: Monitor,
    description: 'Startups, innovation, funding rounds, and digital transformation across Africa.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    id: 'marketing-advertising',
    label: 'Marketing & Advertising',
    icon: Megaphone,
    description: 'Campaign strategies, brand launches, creative awards, and media buying trends.',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    id: 'financial-corporate',
    label: 'Financial & Corporate',
    icon: TrendingUp,
    description: 'Market data, M&A activity, quarterly earnings, and macroeconomic indicators.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'social-trends',
    label: 'Social & Trends',
    icon: Hash,
    description: 'Viral conversations, cultural movements, influencer marketing, and public sentiment.',
    gradient: 'from-amber-400 to-emerald-400',
  },
];

// ─── Page Component ───────────────────────────────────────────
export default function AfriPulsePage() {
  const {
    searchQuery,
    selectedCategory,
    searchResults,
    isSearching,
    setSearchQuery,
    setSelectedCategory,
    setSearchResults,
    setIsSearching,
  } = useAfriPulseStore();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroCategory, setHeroCategory] = useState('all');
  const [articleDialogOpen, setArticleDialogOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<SearchResult | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // ── Scroll listener ──
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ── Hero Search Mutation ──
  const heroSearchMutation = useMutation({
    mutationFn: async (params: { query: string; category: string }) => {
      const res = await fetch('/api/search-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: params.query, category: params.category, num: 8 }),
      });
      if (!res.ok) throw new Error('Search failed');
      return res.json() as Promise<{ results: SearchResult[] }>;
    },
    onMutate: () => setIsSearching(true),
    onSuccess: (data) => {
      setIsSearching(false);
      setSearchResults(data.results || []);
      toast.success(`Found ${data.results?.length || 0} articles`);
      document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
    },
    onError: () => {
      setIsSearching(false);
      toast.error('Search failed. Please try again.');
    },
  });

  // ── Handlers ──
  const handleHeroSearch = () => {
    if (!heroQuery.trim()) {
      toast.error('Please enter a search topic');
      return;
    }
    setSearchQuery(heroQuery);
    setSelectedCategory(heroCategory);
    heroSearchMutation.mutate({ query: heroQuery, category: heroCategory });
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setHeroCategory(categoryId);
    const cat = searchCategories.find((c) => c.value === categoryId);
    const query = cat ? cat.label : 'African business';
    setHeroQuery(query);
    setSearchQuery(query);
    heroSearchMutation.mutate({ query, category: categoryId });
  };

  const handleReadFull = useCallback((result: SearchResult) => {
    setSelectedArticle(result);
    setArticleDialogOpen(true);
  }, []);

  const scrollToSection = (href: string) => {
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* ═══════════ HEADER / NAVBAR ═══════════ */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100'
            : 'bg-transparent'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button onClick={scrollToTop} className="flex items-center gap-2 group">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-emerald-500">
                <Zap className="size-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-emerald-600 bg-clip-text text-transparent">
                AfriPulse
              </span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    scrolled
                      ? 'text-gray-600 hover:text-amber-700 hover:bg-amber-50'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Search CTA */}
            <Button
              onClick={() => scrollToSection('#studio')}
              variant={scrolled ? 'default' : 'outline'}
              className={`shrink-0 ${
                scrolled
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-white/15 border-white/30 text-white hover:bg-white/25 backdrop-blur-sm'
              }`}
              size="sm"
            >
              <Search className="size-4 mr-1.5" />
              Search
            </Button>
          </div>
        </nav>
      </header>

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section id="hero" className="relative pt-16">
        <div className="relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-amber-950 to-emerald-950" />
          <img
            src="/hero-bg.png"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

          {/* Content */}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl mx-auto text-center"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-sm font-medium mb-6">
                  <Sparkles className="size-3.5" />
                  AI-Powered African Intelligence
                </span>
              </motion.div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-white leading-tight mb-6">
                Your AI-Powered{' '}
                <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400 bg-clip-text text-transparent">
                  African Business & Tech
                </span>{' '}
                Intelligence Hub
              </h1>

              <p className="text-lg sm:text-xl text-gray-300 leading-relaxed mb-10 max-w-2xl mx-auto">
                Ask about African business — we fetch articles directly from
                <span className="text-amber-300 font-medium"> TechCabal</span>,
                <span className="text-amber-300 font-medium"> Disrupt Africa</span>,
                <span className="text-amber-300 font-medium"> MarkLives</span>,
                <span className="text-amber-300 font-medium"> Business Insider Africa</span>,
                <span className="text-amber-300 font-medium"> Bloomberg Africa</span>,
                <span className="text-amber-300 font-medium"> CNBC Africa</span>, and
                <span className="text-amber-300 font-medium"> The Africa Report</span> —
                then AI converts them into scripts for your stories, TV programmes, and podcasts.
              </p>

              {/* Search Bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="max-w-2xl mx-auto"
              >
                <div className="flex flex-col sm:flex-row gap-3 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-2.5">
                  <Input
                    placeholder='e.g. What is trending on African firms now?'
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleHeroSearch()}
                    className="flex-1 bg-white/10 border-0 text-white placeholder:text-gray-400 focus-visible:ring-0 text-base h-11 rounded-xl"
                  />
                  <Select value={heroCategory} onValueChange={setHeroCategory}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-white/10 border-0 text-gray-200 h-11 rounded-xl focus:ring-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {searchCategories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleHeroSearch}
                    disabled={heroSearchMutation.isPending}
                    className="bg-amber-600 hover:bg-amber-700 text-white h-11 rounded-xl px-6 shrink-0"
                  >
                    <Search className="size-4 mr-2" />
                    Search
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ CATEGORIES SECTION ═══════════ */}
      <section id="categories" className="py-16 sm:py-20 bg-gradient-to-b from-amber-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-emerald-600 bg-clip-text text-transparent">
                Explore by Category
              </span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Dive into the topics that matter most — from startup funding to viral marketing campaigns.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categoryCards.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                >
                  <Card
                    className="group cursor-pointer border-amber-100 bg-white hover:border-amber-300 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] h-full"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    <CardContent className="p-6">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${cat.gradient} mb-4 w-fit transition-transform group-hover:scale-110`}>
                        <Icon className="size-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-amber-700 transition-colors">
                        {cat.label}
                      </h3>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {cat.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ CURATED SOURCES SECTION ═══════════ */}
      <section id="sources" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-emerald-600 bg-clip-text text-transparent">
                Direct Source Platforms
              </span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Articles are fetched directly from these authoritative African business, tech, and financial platforms.
            </p>
          </motion.div>

          {/* Primary Sources - Grouped by User's Categories */}
          {/* Group 1: Dedicated African Business & Tech News Platforms */}
          <div className="mb-10">
            <h3 className="text-sm font-semibold text-amber-600 uppercase tracking-wider mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              Dedicated African Business & Tech News Platforms
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {primarySources.filter(s => ['techcabal', 'disrupt-africa', 'marklives', 'business-insider-africa'].includes(s.id)).map((source, i) => (
                <SourceCard key={source.id} source={{...source, isPrimary: true}} index={i} />
              ))}
            </div>
          </div>

          {/* Group 2: Financial & Corporate Wires */}
          <div className="mb-12">
            <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              Financial & Corporate Wires
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {primarySources.filter(s => ['bloomberg-africa', 'cnbc-africa', 'africa-report'].includes(s.id)).map((source, i) => (
                <SourceCard key={source.id} source={{...source, isPrimary: true}} index={i} />
              ))}
            </div>
          </div>

          {/* Secondary / Extended Sources by Category */}
          {sourceCategories.map((group) => {
            const groupSources = sources.filter((s) => s.category === group.id && !s.isPrimary);
            return (
              <div key={group.id} className="mb-12 last:mb-0">
                <motion.h3
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2"
                >
                  <div className={`w-2 h-2 rounded-full ${
                    group.color === 'amber' ? 'bg-amber-500' :
                    group.color === 'orange' ? 'bg-orange-500' :
                    group.color === 'emerald' ? 'bg-emerald-500' : 'bg-stone-400'
                  }`} />
                  {group.name}
                </motion.h3>
                <div className={`grid grid-cols-1 ${
                  groupSources.length > 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
                } gap-4`}>
                  {groupSources.map((source, i) => (
                    <SourceCard key={source.id} source={source} index={i} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════ AI CONTENT STUDIO ═══════════ */}
      <section id="studio" className="py-16 sm:py-20 bg-gradient-to-b from-amber-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium mb-4">
              <Sparkles className="size-3.5" />
              Powered by AI
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-emerald-600 bg-clip-text text-transparent">
                AI Content Studio
              </span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Ask anything about African business — we fetch real articles directly from the 7 primary platforms, then AI converts them into production-ready scripts for your stories, TV programmes, and podcasts.
            </p>
          </motion.div>

          <ContentStudio />
        </div>
      </section>

      {/* ═══════════ TRENDING NEWS SECTION ═══════════ */}
      <section id="trending" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4"
          >
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-3">
                <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-emerald-600 bg-clip-text text-transparent">
                  Trending News
                </span>
              </h2>
              <p className="text-gray-500">
                {searchResults.length > 0
                  ? `Showing ${searchResults.length} results for "${searchQuery}"`
                  : 'Search for African news to see results here'}
              </p>
            </div>
            {searchResults.length > 0 && (
              <Button
                variant="outline"
                onClick={() => scrollToSection('#studio')}
                className="border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                <Sparkles className="size-4 mr-2" />
                Generate from Results
              </Button>
            )}
          </motion.div>

          {isSearching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="border-amber-100">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="h-5 w-3/4 bg-gray-100 rounded animate-pulse" />
                      <div className="h-5 w-20 bg-gray-100 rounded animate-pulse shrink-0" />
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="h-3 w-full bg-gray-50 rounded animate-pulse" />
                      <div className="h-3 w-5/6 bg-gray-50 rounded animate-pulse" />
                      <div className="h-3 w-4/6 bg-gray-50 rounded animate-pulse" />
                    </div>
                    <div className="flex justify-between">
                      <div className="h-3 w-24 bg-gray-50 rounded animate-pulse" />
                      <div className="h-3 w-16 bg-gray-50 rounded animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : searchResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {searchResults.map((result, i) => (
                <NewsCard
                  key={i}
                  result={result}
                  index={i}
                  onReadFull={handleReadFull}
                />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center py-16"
            >
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-emerald-50 w-fit mx-auto mb-4">
                <Newspaper className="size-8 text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No articles yet</h3>
              <p className="text-sm text-gray-400 max-w-sm mx-auto">
                Use the search bar above or pick a category to discover the latest African business and tech news.
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="mt-auto bg-gray-950 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-emerald-500">
                  <Zap className="size-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">
                  AfriPulse
                </span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                Your AI-powered hub for African business, marketing, branding, and tech intelligence. Curated sources, instant insights.
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Mail className="size-4" />
                <span>hello@afripulse.africa</span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-gray-400 hover:text-amber-400 transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Top Sources */}
            <div>
              <h4 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4">
                Top Sources
              </h4>
              <ul className="space-y-2.5">
                {['TechCabal', 'Disrupt Africa', 'CNBC Africa', 'MarkLives', 'The Africa Report'].map(
                  (name) => (
                    <li key={name}>
                      <span className="text-sm text-gray-400 flex items-center gap-1.5">
                        <Globe className="size-3" />
                        {name}
                      </span>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4">
                Categories
              </h4>
              <ul className="space-y-2.5">
                {categoryCards.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <li key={cat.id}>
                      <button
                        onClick={() => handleCategoryClick(cat.id)}
                        className="text-sm text-gray-400 hover:text-amber-400 transition-colors flex items-center gap-1.5"
                      >
                        <Icon className="size-3" />
                        {cat.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} AfriPulse. All rights reserved.
            </p>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              Made with <Heart className="size-3 text-red-500 fill-red-500" /> for Africa
            </p>
          </div>
        </div>
      </footer>

      {/* ═══════════ ARTICLE DIALOG ═══════════ */}
      <ArticleDialog
        article={selectedArticle}
        open={articleDialogOpen}
        onOpenChange={setArticleDialogOpen}
      />

      {/* ═══════════ SCROLL TO TOP ═══════════ */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-amber-600 text-white shadow-lg hover:bg-amber-700 transition-colors"
          >
            <ArrowUp className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
