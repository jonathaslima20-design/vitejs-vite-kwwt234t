import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types';
import { useTranslation, formatCurrencyI18n, type SupportedLanguage, type SupportedCurrency } from '@/lib/i18n';

interface ProductCardProps {
  product: Product;
  corretorSlug?: string;
  index?: number;
  isDragMode?: boolean;
  currency?: SupportedCurrency;
  language?: SupportedLanguage;
}

export default function ProductCard({ 
  product, 
  corretorSlug = '', 
  index = 0, 
  isDragMode = false,
  currency = 'BRL',
  language = 'pt-BR'
}: ProductCardProps) {
  const { t } = useTranslation(language);
  
  console.log('💰 PRODUCT CARD CURRENCY/LANGUAGE:', {
    productTitle: product.title,
    currency,
    language,
    price: product.price,
    discountedPrice: product.discounted_price
  });
  
  const featuredImage = product.featured_image_url || 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg';

  // Determinar qual preço mostrar e se há desconto
  const hasDiscount = product.discounted_price && product.discounted_price < product.price;
  const displayPrice = hasDiscount ? product.discounted_price : product.price;
  const originalPrice = hasDiscount ? product.price : null;

  // Calcular porcentagem de desconto
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.discounted_price!) / product.price) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="h-full"
    >
      {corretorSlug ? (
        <Link to={`/${corretorSlug}/produtos/${product.id}`} className="block h-full">
          <Card className="overflow-hidden h-full flex flex-col hover:shadow-lg transition-all duration-300 cursor-pointer">
            {/* Card content remains the same */}
            <div className="relative aspect-square overflow-hidden p-3">
              <div className="w-full h-full bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                <motion.img 
                  src={featuredImage}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  style={{ 
                    backgroundColor: '#ffffff',
                    backgroundImage: 'none'
                  }}
                />
              </div>
              
              {hasDiscount && discountPercentage && (
                <div className="absolute top-5 right-5">
                  <Badge className="bg-green-600 hover:bg-green-700 text-white border-transparent text-xs px-2 py-1">
                    -{discountPercentage}%
                  </Badge>
                </div>
              )}
              
              {product.status !== 'disponivel' && (
                <div className="absolute bottom-5 right-5">
                  <Badge variant="destructive" className="bg-destructive/90 backdrop-blur-sm text-xs px-2 py-1">
                    {product.status === 'vendido' ? 'Vendido' : 'Reservado'}
                  </Badge>
                </div>
              )}
            </div>

            <CardContent className="p-4 flex-1 flex flex-col">
              <h3 className="font-semibold text-sm leading-tight mb-3 line-clamp-2 h-[35px]">
                {product.title}
              </h3>

              <div className="mt-auto">
                {hasDiscount ? (
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground line-through">
                      {product.is_starting_price ? t('product.starting_from') + ' ' : ''}
                      {formatCurrencyI18n(originalPrice!, currency, language)}
                    </div>
                    <div className="text-lg font-bold text-primary">
                      {product.is_starting_price ? t('product.starting_from') + ' ' : ''}
                      {formatCurrencyI18n(displayPrice!, currency, language)}
                    </div>
                  </div>
                ) : (
                  <div className="text-lg font-bold text-primary">
                    {product.is_starting_price ? t('product.starting_from') + ' ' : ''}
                    {formatCurrencyI18n(displayPrice!, currency, language)}
                  </div>
                )}

                {product.short_description && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-1 md:line-clamp-2">
                    {product.short_description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
      ) : (
        <Card className="overflow-hidden h-full flex flex-col hover:shadow-lg transition-all duration-300 cursor-pointer">
          {/* Card content for dashboard view without link */}
          <div className="relative aspect-square overflow-hidden p-3">
            <div className="w-full h-full bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm">
              <motion.img 
                src={featuredImage}
                alt={product.title}
                className="w-full h-full object-cover"
                loading="lazy"
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
                style={{ 
                  backgroundColor: '#ffffff',
                  backgroundImage: 'none'
                }}
              />
            </div>
            
            {/* Discount Badge - Top Right - VERDE */}
            {hasDiscount && discountPercentage && (
              <div className="absolute top-5 right-5">
                <Badge className="bg-green-600 hover:bg-green-700 text-white border-transparent text-xs px-2 py-1">
                  -{discountPercentage}%
                </Badge>
              </div>
            )}
            
            {/* Status Badge - Only for sold/reserved */}
            {product.status !== 'disponivel' && (
              <div className="absolute bottom-5 right-5">
                <Badge variant="destructive" className="bg-destructive/90 backdrop-blur-sm text-xs px-2 py-1">
                  {product.status === 'vendido' ? 'Vendido' : 'Reservado'}
                </Badge>
              </div>
            )}
          </div>

          <CardContent className="p-4 flex-1 flex flex-col">
            {/* Title */}
            <h3 className="font-semibold text-sm leading-tight mb-3 line-clamp-2 h-[35px]">
              {product.title}
            </h3>

            {/* Price Section */}
            <div className="mt-auto">
              {hasDiscount ? (
                <div className="space-y-1">
                  {/* Original price with strikethrough */}
                  <div className="text-xs text-muted-foreground line-through">
                    {formatCurrencyI18n(originalPrice!, currency, language)}
                  </div>
                  {/* Discounted price */}
                  <div className="text-lg font-bold text-primary">
                    {product.is_starting_price ? t('product.starting_from') + ' ' : ''}
                    {formatCurrencyI18n(displayPrice!, currency, language)}
                  </div>
                </div>
              ) : (
                <div className="text-lg font-bold text-primary">
                  {product.is_starting_price ? t('product.starting_from') + ' ' : ''}
                  {formatCurrencyI18n(displayPrice!, currency, language)}
                </div>
              )}

              {/* Short Description (Promotional phrase) */}
              {product.short_description && (
                <p className="text-xs text-muted-foreground mt-2 line-clamp-1 md:line-clamp-2">
                  {product.short_description}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}