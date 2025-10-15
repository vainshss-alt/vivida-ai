import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useSubscription = (planType: 'image' | 'video' | 'combo') => {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkSubscription = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsPremium(false);
        setLoading(false);
        return;
      }

      // Check for specific plan or combo plan
      const { data, error } = await supabase
        .from('subscriptions')
        .select('status, plan_type')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .or(`plan_type.eq.${planType},plan_type.eq.combo`);

      if (error) {
        setIsPremium(false);
      } else {
        setIsPremium(data && data.length > 0);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
      setIsPremium(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSubscription();
  }, [planType]);

  return { isPremium, loading, refreshSubscription: checkSubscription };
};
