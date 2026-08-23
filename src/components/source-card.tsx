'use client';

import { motion } from 'framer-motion';
import {
  Globe,
  Rocket,
  Newspaper,
  PenTool,
  Briefcase,
  Award,
  Megaphone,
  Palette,
  BarChart3,
  TrendingUp,
  FileText,
  Linkedin,
  Hash,
  Bell,
  ExternalLink,
  Zap,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Source } from '@/lib/sources';
import { categoryColors } from '@/lib/sources';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe, Rocket, Newspaper, PenTool, Briefcase, Award,
  Megaphone, Palette, BarChart3, TrendingUp, FileText,
  Linkedin, Hash, Bell, Zap,
};

const colorMap: Record<string, string> = {
  amber: 'text-amber-600 bg-amber-50',
  orange: 'text-orange-600 bg-orange-50',
  emerald: 'text-emerald-600 bg-emerald-50',
  stone: 'text-stone-600 bg-stone-50',
};

const sourceCategoryLabels: Record<string, string> = {
  dedicated: 'Business & Tech',
  marketing: 'Marketing & Creative',
  financial: 'Financial Wire',
  social: 'Social Listening',
};

interface SourceCardProps {
  source: Source & { isPrimary?: boolean };
  index: number;
}

export function SourceCard({ source, index }: SourceCardProps) {
  const IconComponent = iconMap[source.iconName] || Globe;
  const badgeClass = categoryColors[source.category] || 'bg-gray-100 text-gray-700';
  const iconColorClass = colorMap[source.color] || 'text-gray-600 bg-gray-50';
  const isPrimary = source.isPrimary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <Card className={`group h-full transition-all duration-300 hover:scale-[1.02] ${
          isPrimary
            ? 'border-amber-200 bg-gradient-to-br from-amber-50/50 to-white hover:border-amber-400 hover:shadow-lg'
            : 'border-gray-100 bg-white hover:border-amber-300 hover:shadow-md'
        }`}>
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className={`shrink-0 p-2.5 rounded-lg ${iconColorClass} transition-transform group-hover:scale-110`}>
                <IconComponent className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className={`font-semibold group-hover:text-amber-700 transition-colors truncate ${isPrimary ? 'text-gray-900' : 'text-gray-800'}`}>
                    {source.name}
                  </h3>
                  <ExternalLink className="size-3 text-gray-300 group-hover:text-amber-500 transition-colors shrink-0" />
                  {isPrimary && (
                    <Zap className="size-3 text-amber-500 shrink-0" />
                  )}
                </div>
                <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-3">
                  {source.description}
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={badgeClass}>
                    {sourceCategoryLabels[source.category] || source.category}
                  </Badge>
                  {isPrimary && (
                    <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[10px] px-1.5 py-0">
                      Direct Feed
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </a>
    </motion.div>
  );
}
