import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Map } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/layout/Header';
import CategoryList from '@/components/home/CategoryList';
import ProductCard from '@/components/home/ProductCard';
import StoreCard from '@/components/home/StoreCard';
import LocationPermissionBanner from '@/components/maps/LocationPermissionBanner';
import StoresMap from '@/components/maps/StoresMap';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGeolocation } from '@/hooks/useGeolocation';

export default function Index() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  
  const { 
    latitude, 
    longitude, 
    loading: locationLoading, 
    error: locationError,
    permissionStatus,
    requestPermission 
  } = useGeolocation();

  // Fetch featured products
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['products', selectedCategory, searchQuery],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select(`
          *,
          store:stores!inner(id, name, category_id, is_active)
        `)
        .eq('is_active', true)
        .eq('store.is_active', true)
        .limit(12);

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Fetch stores
  const { data: stores, isLoading: storesLoading } = useQuery({
    queryKey: ['stores', selectedCategory],
    queryFn: async () => {
      let query = supabase
        .from('stores')
        .select(`
          *,
          category:categories(name, icon)
        `)
        .eq('is_active', true)
        .limit(8);

      if (selectedCategory) {
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', selectedCategory)
          .single();
        
        if (cat) {
          query = query.eq('category_id', cat.id);
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const showLocationBanner = !bannerDismissed && permissionStatus !== 'granted';

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="gradient-kula py-8 px-4">
        <div className="container">
          <h1 className="text-3xl md:text-4xl font-extrabold text-primary-foreground mb-2">
            Entrega rápida
          </h1>
          <p className="text-primary-foreground/80 mb-6">
            Comida, mercado e muito mais na sua porta 🚀
          </p>

          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos ou lojas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background/95 border-0 shadow-lg"
              />
            </div>
            <Button 
              variant={permissionStatus === 'granted' ? 'default' : 'secondary'} 
              size="icon" 
              className="shrink-0"
              onClick={requestPermission}
              disabled={locationLoading}
            >
              <MapPin className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Location status */}
          {permissionStatus === 'granted' && latitude && longitude && (
            <p className="text-primary-foreground/70 text-xs mt-2 flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              Localização ativa • Mostrando lojas perto de você
            </p>
          )}
        </div>
      </section>

      <main className="container py-6 space-y-8">
        {/* Location Permission Banner */}
        {showLocationBanner && (
          <LocationPermissionBanner
            onRequestPermission={requestPermission}
            onDismiss={() => setBannerDismissed(true)}
            loading={locationLoading}
            error={locationError}
            permissionStatus={permissionStatus}
          />
        )}

        {/* Categories */}
        <section>
          <h2 className="text-lg font-bold mb-4">Categorias</h2>
          <CategoryList
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* Featured Products */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">
              {searchQuery ? `Resultados para "${searchQuery}"` : 'Produtos em destaque'}
            </h2>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Nenhum produto encontrado</p>
              <p className="text-sm mt-1">Adicione lojas e produtos para começar!</p>
            </div>
          )}
        </section>

        {/* Map Section */}
        {stores && stores.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" />
                Lojas no mapa
              </h2>
            </div>
            <StoresMap
              stores={stores}
              userLocation={latitude && longitude ? { lat: latitude, lng: longitude } : null}
              className="h-72 md:h-80"
            />
          </section>
        )}

        {/* Stores */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Lojas perto de você</h2>
            <Button variant="ghost" size="sm">
              Ver todas
            </Button>
          </div>

          {storesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-32 rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : stores && stores.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Nenhuma loja encontrada</p>
              <p className="text-sm mt-1">Seja o primeiro a abrir uma loja!</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 mt-12">
        <div className="container text-center text-sm text-muted-foreground">
          <p className="font-bold text-foreground mb-2">KULA EXPRESS</p>
          <p>Entrega rápida em Angola 🇦🇴</p>
          <p className="mt-4">© 2024 KULA EXPRESS. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
