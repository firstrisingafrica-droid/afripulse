import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const result = await zai.functions.invoke('page_reader', { url });

    if (!result || !result.data) {
      return NextResponse.json(
        { success: false, error: 'Failed to read article' },
        { status: 500 }
      );
    }

    // Extract plain text from HTML
    const htmlContent = result.data.html || '';
    const plainText = htmlContent
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<br\s*\/>?/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<h[1-6][^>]*>/gi, '\n## ')
      .replace(/<\/h[1-6]>/gi, '\n')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();

    return NextResponse.json({
      success: true,
      data: {
        title: result.data.title || 'Untitled',
        url: result.data.url || url,
        content: plainText,
        htmlContent: htmlContent,
        publishedTime: result.data.publishedTime || null,
      },
    });
  } catch (error) {
    console.error('Read article error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to read article',
      },
      { status: 500 }
    );
  }
}
