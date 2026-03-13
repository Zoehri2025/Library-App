"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { createReview } from "@/services/review.service";
import { toast } from "sonner";

const REVIEWS_QUERY_KEY = ["reviews", "my"];

interface GiveReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookId: string;
  bookTitle?: string;
}

export function GiveReviewModal({
  open,
  onOpenChange,
  bookId,
  bookTitle,
}: GiveReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const queryClient = useQueryClient();

  const createReviewMutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      toast.success("Ulasan berhasil dikirim.");
      onOpenChange(false);
      setRating(0);
      setHoverRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: REVIEWS_QUERY_KEY });
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Gagal mengirim ulasan.");
    },
  });

  const handleSend = () => {
    if (rating < 1) {
      toast.error("Pilih rating 1–5 bintang.");
      return;
    }
    createReviewMutation.mutate({ bookId, star: rating, comment: comment.trim() || undefined });
  };

  const displayRating = hoverRating || rating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-6 rounded-2xl border border-border bg-background p-6 shadow-lg sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-sans text-2xl font-bold text-foreground">
            Give Review
          </DialogTitle>
        </DialogHeader>
        {bookTitle && (
          <p className="font-sans text-sm text-muted-foreground">
            {bookTitle}
          </p>
        )}
        <div>
          <p className="mb-2 font-sans text-base font-semibold text-foreground">
            Give Rating
          </p>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i)}
                onMouseEnter={() => setHoverRating(i)}
                onMouseLeave={() => setHoverRating(0)}
                className="rounded p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`${i} bintang`}
              >
                <Star
                  className={`size-10 shrink-0 transition-colors ${
                    i <= displayRating
                      ? "fill-amber-400 text-amber-400"
                      : "fill-muted text-muted"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <label
            htmlFor="review-comment"
            className="mb-2 block font-sans text-base font-semibold text-foreground"
          >
            Ulasan
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tulis pemikiran atau ulasan tentang buku ini..."
            rows={5}
            className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 font-sans text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <Button
          onClick={handleSend}
          disabled={createReviewMutation.isPending}
          className="w-full rounded-full bg-primary font-sans text-base font-bold text-primary-foreground"
        >
          {createReviewMutation.isPending ? "Mengirim..." : "Send"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
