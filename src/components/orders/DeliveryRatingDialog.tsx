import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeliveryRatingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  storeName?: string;
}

const DeliveryRatingDialog: React.FC<DeliveryRatingDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  storeName,
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const handleSubmit = () => {
    onSubmit(rating, comment);
    setRating(5);
    setComment('');
  };

  const displayRating = hoveredRating ?? rating;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <ThumbsUp className="w-8 h-8 text-primary" />
            </div>
          </div>
          <AlertDialogTitle className="text-center text-xl">
            Pedido Entregue!
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Como foi a sua experiência com {storeName || 'a loja'}?
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          {/* Star Rating */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(null)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    'w-10 h-10 transition-colors',
                    star <= displayRating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-muted-foreground/30'
                  )}
                />
              </button>
            ))}
          </div>

          {/* Rating Text */}
          <p className="text-center text-sm text-muted-foreground mb-4">
            {displayRating === 1 && 'Muito ruim'}
            {displayRating === 2 && 'Ruim'}
            {displayRating === 3 && 'Regular'}
            {displayRating === 4 && 'Bom'}
            {displayRating === 5 && 'Excelente'}
          </p>

          {/* Comment */}
          <Textarea
            placeholder="Deixe um comentário (opcional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="resize-none"
            rows={3}
          />
        </div>

        <AlertDialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={handleSubmit} className="w-full">
            Enviar Avaliação
          </Button>
          <Button variant="ghost" onClick={onClose} className="w-full">
            Pular
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeliveryRatingDialog;
