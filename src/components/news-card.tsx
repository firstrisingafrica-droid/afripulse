'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Calendar, Building2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import type { SearchResult } from '@/lib/store';

interface NewsCardProps {
  result: SearchResult;
  index: number;
  onReadFull: (result: SearchResult) => void;
}

export function NewsCard({ result, index, onReadFull }: NewsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Card className="group border-amber-100 bg-white hover:border-amber-300 hover:shadow-md transition-all duration-300 hover:scale-[1.02]">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-amber-700 transition-colors">
              {result.title}
            </h3>
            <Badge variant="outline" className="shrink-0 bg-amber-50 text-amber-700 border-amber-200 text-xs">
              {result.source}
            </Badge>
          </div>
          <p className="text-sm text-gray-600 line-clamp-3 mb-4 leading-relaxed">
            {result.snippet}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Building2 className="size-3" />
                {result.source}
              </span>
              {result.date && (
                <span className="flex items-center gap-1">
                  <Calendar className="size-3" />
                  {format(new Date(result.date), 'MMM d, yyyy')}
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-700 hover:text-amber-800 hover:bg-amber-50 text-xs"
              onClick={() => onReadFull(result)}
            >
              Read Full Article
              <ExternalLink className="size-3 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
