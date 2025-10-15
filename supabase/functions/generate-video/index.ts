import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get JWT from Authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create authenticated Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify user authentication
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { prompt, style } = await req.json();

    if (!prompt || !style) {
      return new Response(
        JSON.stringify({ error: 'Prompt and style are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check subscription status server-side
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('plan_type, status')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .or('plan_type.eq.video,plan_type.eq.combo')
      .maybeSingle();

    const isPremium = !!subscription;

    // Determine max duration based on server-side subscription check
    const maxDuration = isPremium ? 20 : 10;

    // For non-premium users, check and deduct credits
    if (!isPremium) {
      const { data: credits } = await supabase
        .from('user_credits')
        .select('credits')
        .eq('user_id', user.id)
        .single();

      if (!credits || credits.credits < 1) {
        return new Response(
          JSON.stringify({ error: 'No credits available. Please subscribe to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Deduct credit
      const { error: updateError } = await supabase
        .from('user_credits')
        .update({ credits: credits.credits - 1 })
        .eq('user_id', user.id);

      if (updateError) {
        return new Response(
          JSON.stringify({ error: 'Failed to process credit deduction' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Call generate-image function to get the frame
    const { data: imageData, error: imageError } = await supabase.functions.invoke('generate-image', {
      body: { prompt, style }
    });

    if (imageError || !imageData?.image) {
      // Refund credit if image generation failed and user is not premium
      if (!isPremium) {
        const { data: currentCredits } = await supabase
          .from('user_credits')
          .select('credits')
          .eq('user_id', user.id)
          .single();
        
        if (currentCredits) {
          await supabase
            .from('user_credits')
            .update({ credits: currentCredits.credits + 1 })
            .eq('user_id', user.id);
        }
      }
      
      return new Response(
        JSON.stringify({ error: imageError?.message || 'Image generation failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Return validated parameters
    return new Response(
      JSON.stringify({ 
        image: imageData.image, 
        maxDuration,
        isPremium
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error?.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
