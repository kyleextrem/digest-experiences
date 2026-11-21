import React from 'react';
import {
  Coffee,
  Footprints,
  Heart,
  Mic2,
  Mountain,
  Palette,
  Sparkles,
  CircleDot,
  Users,
  Utensils,
  ChefHat,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  utensils: Utensils,
  footprints: Footprints,
  circle: CircleDot,
  users: Users,
  coffee: Coffee,
  palette: Palette,
  mountain: Mountain,
  chef: ChefHat,
  heart: Heart,
  mic: Mic2,
  spark: Sparkles,
};

export function IdeaIcon({
  iconKey,
  size = 18,
  className,
}: {
  iconKey: string;
  size?: number;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] || Sparkles;
  return <Icon size={size} className={className} />;
}
