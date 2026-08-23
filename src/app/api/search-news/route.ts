import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// ═══════════════════════════════════════════════════════════════
// ALL PRIMARY SOURCES — directly crawled with site: operators
// Organised by category for targeted searching
// ═══════════════════════════════════════════════════════════════
const PRIMARY_SOURCES = [
  // ── Dedicated African Business & Tech Platforms ──
  { name: 'TechCabal', domain: 'techcabal.com', categories: ['business-tech', 'all'] },
  { name: 'Disrupt Africa', domain: 'disruptafrica.com', categories: ['business-tech', 'all'] },
  { name: 'MarkLives', domain: 'marklives.com', categories: ['marketing-advertising', 'business-tech', 'all'] },
  { name: 'Business Insider Africa', domain: 'africa.businessinsider.com', categories: ['business-tech', 'financial-corporate', 'all'] },

  // ── Financial & Corporate Wires ──
  { name: 'Bloomberg Africa', domain: 'bloomberg.com', categories: ['financial-corporate', 'all'] },
  { name: 'CNBC Africa', domain: 'cnbcafrica.com', categories: ['financial-corporate', 'all'] },
  { name: 'The Africa Report', domain: 'theafricareport.com', categories: ['financial-corporate', 'all'] },

  // ── Pan-African Broadcasters ──
  { name: 'Africanews', domain: 'africanews.com', categories: ['broadcast-news', 'pan-african', 'all'] },
  { name: 'Arise News', domain: 'arise.tv', categories: ['broadcast-news', 'pan-african', 'all'] },

  // ── West Africa ──
  { name: 'Channels Television', domain: 'channelstv.com', categories: ['broadcast-news', 'pan-african', 'all'] },
  { name: 'News Central TV', domain: 'newscentral.tv', categories: ['broadcast-news', 'all'] },
  { name: 'TV3 Ghana', domain: 'tv3.com', categories: ['broadcast-news', 'all'] },

  // ── Southern Africa ──
  { name: 'eNCA', domain: 'enca.com', categories: ['broadcast-news', 'all'] },
  { name: 'SABC News', domain: 'sabcnews.com', categories: ['broadcast-news', 'pan-african', 'all'] },

  // ── East Africa ──
  { name: 'Citizen TV Kenya', domain: 'citizen.digital', categories: ['broadcast-news', 'all'] },
  { name: 'NTV Uganda', domain: 'ntvuganda.co.ug', categories: ['broadcast-news', 'all'] },

  // ── North Africa ──
  { name: 'Al-Qahera News', domain: 'alqaheranews.com', categories: ['broadcast-news', 'all'] },

  // ── International Bureaus (Africa-focused) ──
  { name: 'BBC Africa', domain: 'bbc.com', categories: ['broadcast-news', 'pan-african', 'all'], extraQuery: 'Africa' },
  { name: 'Reuters Africa', domain: 'reuters.com', categories: ['financial-corporate', 'pan-african', 'all'], extraQuery: 'Africa' },
  { name: 'Associated Press Africa', domain: 'apnews.com', categories: ['pan-african', 'all'], extraQuery: 'Africa' },
];

// ── Supplementary context keywords per category ──
const CATEGORY_CONTEXT: Record<string, string> = {
  'all': 'Africa 2025',
  'business-tech': 'Africa tech startup fintech 2025',
  'marketing-advertising': 'Africa advertising brand campaign 2025',
  'financial-corporate': 'Africa corporate banking economy 2025',
  'social-trends': 'Africa business trends viral 2025',
  'broadcast-news': 'Africa news politics business 2025',
  'pan-african': 'Africa continental news 2025',
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, category = 'all', num = 10, sources: selectedSources } = body;

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Search query is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();
    const numResults = Math.min(Math.max(parseInt(num) || 10, 1), 20);
    const baseQuery = query.trim();
    const catContext = CATEGORY_CONTEXT[category] || CATEGORY_CONTEXT['all'];

    // ── Build search queries using site: operators for primary sources ──
    const searchQueries: string[] = [];

    // Determine which sources to use
    const activeSources = selectedSources?.length
      ? PRIMARY_SOURCES.filter(s => selectedSources.includes(s.name))
      : PRIMARY_SOURCES.filter(s => s.categories.includes(category));

    // Primary: site:-targeted queries for each source
    for (const source of activeSources) {
      const extraQ = (source as { extraQuery?: string }).extraQuery || '';
      searchQueries.push(
        `site:${source.domain} ${baseQuery} ${catContext} ${extraQ}`.trim()
      );
    }

    // Broad fallback: general African news search
    searchQueries.push(
      `${baseQuery} Africa business tech news ${catContext}`
    );

    console.log(`[search-news] Query: "${baseQuery}" | Category: ${category} | Sources: ${activeSources.length} | Queries: ${searchQueries.length}`);

    // Execute all searches in parallel (limit concurrency to avoid rate limits)
    const BATCH_SIZE = 5;
    const allResults: PromiseSettledResult<unknown[]>[] = [];
    for (let i = 0; i < searchQueries.length; i += BATCH_SIZE) {
      const batch = searchQueries.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.allSettled(
        batch.map((q) =>
          zai.functions.invoke('web_search', { query: q, num: Math.ceil(numResults / 2) })
        )
      );
      allResults.push(...batchResults);
    }

    // Collect, deduplicate, and rank results
    const seen = new Set<string>();
    const uniqueResults: Array<{
      title: string;
      snippet: string;
      url: string;
      source: string;
      date: string;
    }> = [];

    // Helper to get clean source name from hostname
    const getCleanSource = (host: string): string => {
      const match = PRIMARY_SOURCES.find(s => host.includes(s.domain));
      return match ? match.name : host.replace('www.', '').split('.')[0];
    };

    // Boost results from primary sources by processing them first
    const primaryResults: typeof uniqueResults = [];
    const secondaryResults: typeof uniqueResults = [];

    for (const result of allResults) {
      if (result.status !== 'fulfilled' || !Array.isArray(result.value)) continue;
      for (const item of result.value) {
        if (!seen.has(item.url) && item.url) {
          seen.add(item.url);
          const entry = {
            url: item.url,
            title: item.name || 'Untitled',
            snippet: item.snippet || '',
            source: getCleanSource(item.host_name || ''),
            date: item.date || '',
          };
          const isPrimary = PRIMARY_SOURCES.some(s => item.host_name?.includes(s.domain));
          if (isPrimary) {
            primaryResults.push(entry);
          } else {
            secondaryResults.push(entry);
          }
        }
      }
    }

    // Primary sources first, then secondary
    const results = [...primaryResults, ...secondaryResults].slice(0, numResults);

    console.log(`[search-news] Found ${results.length} results (${primaryResults.length} primary, ${secondaryResults.length} secondary)`);

    return NextResponse.json({
      success: true,
      query: baseQuery,
      category,
      sourcesUsed: activeSources.map(s => s.name),
      totalResults: results.length,
      primaryCount: primaryResults.length,
      results,
    });
  } catch (error) {
    console.error('Search news error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to search news' },
      { status: 500 }
    );
  }
}
