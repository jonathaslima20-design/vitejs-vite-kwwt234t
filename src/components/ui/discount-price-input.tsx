import { useState, useEffect } from 'react';
import { NumericFormat } from 'react-number-format';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { FormDescription } from '@/components/ui/form';
import { formatCurrency } from '@/lib/utils';

interface DiscountPriceInputProps {
  originalPrice: string;
  discountedPrice: string;
  onOriginalPriceChange: (value: string) => void;
  onDiscountedPriceChange: (value: string) => void;
  currency?: string;
  locale?: string;
}

export function DiscountPriceInput({
  originalPrice,
  discountedPrice,
  onOriginalPriceChange,
  onDiscountedPriceChange,
  currency = 'BRL',
  locale = 'pt-BR'
}: DiscountPriceInputProps) {
  const [originalPriceDisplay, setOriginalPriceDisplay] = useState('');
  const [discountedPriceDisplay, setDiscountedPriceDisplay] = useState('');

  // Get currency symbol
  const getCurrencySymbol = (currencyCode: string) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(0).replace(/\d/g, '').trim();
    } catch {
      return currencyCode;
    }
  };

  const currencySymbol = getCurrencySymbol(currency);

  // Convert number to formatted currency string
  const numberToCurrency = (value: number) => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Convert currency string to number
  const currencyToNumber = (value: string) => {
    if (!value) return 0;
    // Remove currency symbols and spaces, keep only numbers and decimal separators
    let cleanValue = value.replace(/[^\d.,]/g, '');
    
    if (!cleanValue) return '';
    
    // Handle different decimal separators based on locale
    const normalizedValue = locale.includes('pt') || locale.includes('es') 
      ? cleanValue.replace(',', '.') 
      : cleanValue;
    const result = parseFloat(normalizedValue);
    return isNaN(result) ? 0 : result;
  };

  // Update display values when props change
  useEffect(() => {
    if (originalPrice) {
      const numValue = currencyToNumber(originalPrice);
      if (numValue > 0) {
        setOriginalPriceDisplay(numberToCurrency(numValue));
      } else {
        setOriginalPriceDisplay('');
      }
    } else {
      setOriginalPriceDisplay('');
    }
  }, [originalPrice, currency, locale]);

  useEffect(() => {
    if (discountedPrice) {
      const numValue = currencyToNumber(discountedPrice);
      if (numValue > 0) {
        setDiscountedPriceDisplay(numberToCurrency(numValue));
      } else {
        setDiscountedPriceDisplay('');
      }
    } else {
      setDiscountedPriceDisplay('');
    }
  }, [discountedPrice, currency, locale]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onChange: (value: string) => void,
    isOriginal: boolean = true
  ) => {
    const input = e.target;
    const cursorPosition = input.selectionStart || 0;
    const inputValue = input.value;
    
    // Get the raw numeric value without formatting
    const numericValue = inputValue.replace(/[^\d.,]/g, '');
    
    // Store the raw value without currency formatting
    onChange(numericValue);
    
    // Don't format while typing - let the value prop handle display
    setTimeout(() => {
      // Restore cursor position after React re-renders
      const newCursorPos = Math.min(cursorPosition, input.value.length);
      input.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleOriginalPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setOriginalPriceDisplay(value);
    
    // Convert to number and back to formatted string for parent component
    const numValue = currencyToNumber(value);
    if (numValue > 0) {
      onOriginalPriceChange(numberToCurrency(numValue));
    } else {
      onOriginalPriceChange('');
    }
  };

  const handleDiscountedPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDiscountedPriceDisplay(value);
    
    // Convert to number and back to formatted string for parent component
    const numValue = currencyToNumber(value);
    if (numValue > 0) {
      onDiscountedPriceChange(numberToCurrency(numValue));
    } else {
      onDiscountedPriceChange('');
    }
  };

  // Calculate discount percentage
  const originalNum = currencyToNumber(originalPrice);
  const discountedNum = currencyToNumber(discountedPrice);
  const hasDiscount = discountedNum > 0 && originalNum > 0 && discountedNum < originalNum;
  const discountPercentage = hasDiscount 
    ? Math.round(((originalNum - discountedNum) / originalNum) * 100)
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="original-price">
            Preço Original ({currencySymbol})
          </Label>
          <NumericFormat
            value={originalPrice}
            onValueChange={(values) => onOriginalPriceChange(values.formattedValue)}
            customInput={Input}
            thousandSeparator="."
            decimalSeparator=","
            prefix={currencySymbol}
            decimalScale={2}
            fixedDecimalScale={true}
            allowNegative={false}
            placeholder={`${currencySymbol}0,00`}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="discounted-price">
              Preço com Desconto ({currencySymbol}) - Opcional
            </Label>
            {hasDiscount && (
              <Badge className="bg-green-600 text-white">
                -{discountPercentage}% OFF
              </Badge>
            )}
          </div>
          <NumericFormat
            value={discountedPrice}
            onValueChange={(values) => onDiscountedPriceChange(values.formattedValue)}
            customInput={Input}
            thousandSeparator="."
            decimalSeparator=","
            prefix={currencySymbol}
            decimalScale={2}
            fixedDecimalScale={true}
            allowNegative={false}
            placeholder={`${currencySymbol}0,00`}
          />
        </div>
      </div>

      {hasDiscount && (
        <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                Desconto de {discountPercentage}%
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                Economia de {formatCurrency(originalNum - discountedNum, currency, locale)}
              </p>
            </div>
            <Badge className="bg-green-600 text-white">
              -{discountPercentage}% OFF
            </Badge>
          </div>
        </div>
      )}

      {discountedNum > 0 && originalNum > 0 && discountedNum >= originalNum && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-800 dark:text-red-200">
            O preço com desconto deve ser menor que o preço original
          </p>
        </div>
      )}
    </div>
  );
}