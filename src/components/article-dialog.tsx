'use client';

import { ExternalLink, Calendar, Building2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useState } from 'react';
import type { SearchResult } from '@/lib/store';

interface ArticleDialogProps {
  article: SearchResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArticleDialog({ article, open, onOpenChange }: ArticleDialogProps) {
  const [fullContent, setFullContent] = useState<string>('');

  const readArticleMutation = useMutation({
    mutationFn: async (url: string) => {
      const res = await fetch('/api/read-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!res.ok) throw new Error('Failed to fetch article');
      const data = await res.json();
      return (data.data?.content || '') as string;
    },
    onSuccess: (content) => {
      setFullContent(content);
      toast.success('Article loaded successfully');
    },
    onError: () => {
      toast.error('Could not load the full article. The source may block automated access.');
      setFullContent('');
    },
  });

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setFullContent('');
    }
    onOpenChange(newOpen);
  };

  const handleReadFull = () => {
    if (article?.url) {
      readArticleMutation.mutate(article.url);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl leading-snug text-gray-900 pr-8">
            {article?.title || 'Article'}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-3 text-sm not-italic">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              <Building2 className="size-3 mr-1" />
              {article?.source}
            </Badge>
            {article?.date && (
              <span className="flex items-center gap-1 text-gray-400">
                <Calendar className="size-3" />
                {format(new Date(article.date), 'MMMM d, yyyy')}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2">
          {readArticleMutation.isPending && (
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[90%]" />
              <Skeleton className="h-4 w-[95%]" />
              <Skeleton className="h-4 w-[85%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[88%]" />
              <Skeleton className="h-4 w-[92%]" />
              <Skeleton className="h-4 w-[80%]" />
            </div>
          )}

          {!readArticleMutation.isPending && fullContent && (
            <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
              <ReactMarkdown>{fullContent}</ReactMarkdown>
            </div>
          )}

          {!readArticleMutation.isPending && !fullContent && !readArticleMutation.isError && article && (
            <div className="space-y-4">
              <p className="text-gray-600 leading-relaxed">{article.snippet}</p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  onClick={handleReadFull}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Load Full Article
                </Button>
                <Button variant="outline" asChild>
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    Open Original Source
                    <ExternalLink className="size-3 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          )}

          {readArticleMutation.isError && !fullContent && article && (
            <div className="space-y-4">
              <p className="text-gray-600 leading-relaxed">{article.snippet}</p>
              <Button variant="outline" asChild>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  Read on Original Site
                  <ExternalLink className="size-3 ml-2" />
                </a>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
