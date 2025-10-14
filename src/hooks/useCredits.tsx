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
        setCredits(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No credits record, create one with 3 free credits
          const { data: newCredits, error: insertError } = await supabase
            .from('user_credits')
            .insert({ user_id: user.id, credits: 3 })
            .select()
            .single();

          if (insertError) {
            console.error('Error creating credits:', insertError);
            toast({
              variant: "destructive",
              title: "Error",
              description: "Failed to initialize credits"
            });
            return;
          }
          setCredits(newCredits.credits);
        } else {
          console.error('Error fetching credits:', error);
        }
      } else {
        setCredits(data.credits);
      }
    } catch (error) {
      console.error('Error in fetchCredits:', error);
    } finally {
      setLoading(false);
    }
  };

  const deductCredit = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { data: currentCredits } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', user.id)
        .single();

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
      return false;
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
