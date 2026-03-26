"use client"

import * as React from "react"
import { 
  Star, 
  Sparkles, 
  Target, 
  Key, 
  MessageSquare, 
  Compass, 
  Tag, 
  Loader2,
  CheckCircle2
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { useLanguage } from "@/components/language-provider"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

interface ReviewFormDialogProps {
  propertyId: string;
  propertyName: string;
  trigger?: React.ReactNode;
}

const METRIC_ICONS: Record<string, any> = {
  cleanliness: Sparkles,
  accuracy: Target,
  check_in: Key,
  communication: MessageSquare,
  location: Compass,
  value: Tag,
};

export function ReviewFormDialog({ propertyId, propertyName, trigger }: ReviewFormDialogProps) {
  const { t } = useLanguage();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [metrics, setMetrics] = React.useState<Record<string, number>>({
    cleanliness: 5,
    accuracy: 5,
    check_in: 5,
    communication: 5,
    location: 5,
    value: 5,
  });
  const [comment, setComment] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const handleMetricChange = (key: string, val: number[]) => {
    setMetrics(prev => ({ ...prev, [key]: val[0] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    setIsSubmitting(true);

    const overallRating = Object.values(metrics).reduce((a, b) => a + b, 0) / Object.keys(metrics).length;

    const reviewData = {
      studentId: user.uid,
      studentName: user.displayName || user.email?.split('@')[0] || "Student",
      propertyId,
      propertyName,
      rating: Number(overallRating.toFixed(1)),
      metrics,
      comment,
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "reviews"), reviewData);
      setIsSuccess(true);
      toast({ title: "Review Shared!", description: "Thank you for helping the community." });
      setTimeout(() => {
        setOpen(false);
        setIsSuccess(false);
        setComment("");
      }, 2000);
    } catch (error: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'reviews',
        operation: 'create',
        requestResourceData: reviewData
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md rounded-[2rem] p-12 text-center space-y-6">
          <div className="mx-auto h-20 w-20 bg-green-50 rounded-full flex items-center justify-center text-green-600">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">Review Submitted!</h2>
          <p className="text-muted-foreground font-medium">Your feedback is live and helping other students in Nagpur.</p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button variant="outline" className="rounded-xl font-bold">{t("rate_your_stay")}</Button>}
      </DialogTrigger>
      <DialogContent className="max-w-2xl h-[90vh] p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl flex flex-col bg-white">
        <DialogHeader className="p-8 border-b bg-primary text-white shrink-0">
          <DialogTitle className="text-2xl font-black font-headline tracking-tight">{t("review_metrics_title")}</DialogTitle>
          <DialogDescription className="text-white/80 font-medium">For {propertyName}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
          <form onSubmit={handleSubmit} id="review-form" className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {Object.keys(metrics).map((key) => {
                const Icon = METRIC_ICONS[key];
                return (
                  <div key={key} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Icon className="h-4 w-4 text-foreground" />
                        {t(key)}
                      </Label>
                      <span className="text-sm font-black text-primary">{metrics[key].toFixed(1)}</span>
                    </div>
                    <Slider 
                      min={1} 
                      max={5} 
                      step={0.1} 
                      value={[metrics[key]]} 
                      onValueChange={(val) => handleMetricChange(key, val)}
                      className="py-2"
                    />
                  </div>
                );
              })}
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t("reviews")} (Optional)</Label>
              <Textarea 
                placeholder="Share more about your experience... what did you love? what could be better?"
                className="min-h-[120px] rounded-2xl border-border bg-muted/5 p-4 text-base focus-visible:ring-primary/20"
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
            </div>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-muted/5 shrink-0">
          <div className="w-full flex items-center justify-between gap-4">
            <DialogClose asChild>
              <Button variant="ghost" className="font-black h-12 rounded-xl text-muted-foreground">Cancel</Button>
            </DialogClose>
            <Button 
              type="submit" 
              form="review-form"
              disabled={isSubmitting}
              className="h-12 px-8 rounded-xl font-black bg-primary text-white shadow-xl min-w-[160px]"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : t("submit_review")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
