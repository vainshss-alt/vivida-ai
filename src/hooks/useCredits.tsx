import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCredits = () => {
  const [credits, setCredits] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCredits = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCredits(3); // Default credits for non-authenticated users
        setLoading(false);
        return;
      }

      // Check if user has active subscription
      const { data: subscriptionData } = await supabase
        .from('subscriptions')
        .select('status')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      const isPremiumUser = !!subscriptionData;
      const initialCredits = isPremiumUser ? 999999 : 60; // Unlimited for premium, 60 for free users

      const { data, error } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching credits:', error);
        setCredits(initialCredits);
      } else if (!data) {
        // No credits record, create one with appropriate credits based on subscription
        const { data: newCredits, error: insertError } = await supabase
          .from('user_credits')
          .insert({ user_id: user.id, credits: initialCredits })
          .select()
          .maybeSingle();

        if (insertError) {
          console.error('Error creating credits:', insertError);
          setCredits(initialCredits);
        } else {
          setCredits(newCredits?.credits ?? initialCredits);
        }
      } else {
        setCredits(data.credits);
      }
    } catch (error) {
      console.error('Error in fetchCredits:', error);
      setCredits(3);
    } finally {
      setLoading(false);
    }
  };

  const deductCredit = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // If no user, allow generation without deducting (for now, until auth is implemented)
      if (!user) {
        return true;
      }

      // Check if user has active subscription
      const { data: subscriptionData } = await supabase
        .from('subscriptions')
        .select('status')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      const isPremiumUser = !!subscriptionData;

      // Premium users have unlimited credits, no deduction needed
      if (isPremiumUser) {
        return true;
      }

      const { data: currentCredits } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!currentCredits || currentCredits.credits <= 0) {
        toast({
          variant: "destructive",
          title: "No Credits",
          description: "Please subscribe to continue generating content"
        });
        return false;
      }

      const { error } = await supabase
        .from('user_credits')
        .update({ credits: currentCredits.credits - 1 })
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deducting credit:', error);
        return false;
      }

      setCredits(currentCredits.credits - 1);
      return true;
    } catch (error) {
      console.error('Error in deductCredit:', error);
      return true; // Allow generation even if credit check fails
    }
  };

  useEffect(() => {
    fetchCredits();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchCredits();
    });

    return () => subscription.unsubscribe();
  }, []);

  return { credits, loading, deductCredit, refreshCredits: fetchCredits };
};
