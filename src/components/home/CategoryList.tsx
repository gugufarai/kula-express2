import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

interface CategoryListProps {
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
}

export default function CategoryList({ selectedCategory, onSelectCategory }: CategoryListProps) {
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data as Category[];
    },
  });

  if (isLoading) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-20 rounded-xl flex-shrink-0" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onSelectCategory(null)}
        className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all flex-shrink-0 min-w-[80px] ${
          selectedCategory === null
            ? 'bg-primary text-primary-foreground shadow-lg'
            : 'bg-card hover:bg-muted border border-border'
        }`}
      >
        <span className="text-2xl mb-1">🏠</span>
        <span className="text-xs font-medium">Todos</span>
      </button>
      
      {categories?.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelectCategory(category.slug)}
          className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all flex-shrink-0 min-w-[80px] ${
            selectedCategory === category.slug
              ? 'bg-primary text-primary-foreground shadow-lg'
              : 'bg-card hover:bg-muted border border-border'
          }`}
        >
          <span className="text-2xl mb-1">{category.icon || '📦'}</span>
          <span className="text-xs font-medium">{category.name}</span>
        </button>
      ))}
    </div>
  );
}
