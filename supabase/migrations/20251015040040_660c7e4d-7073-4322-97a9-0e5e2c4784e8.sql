-- Add foreign key constraints to ensure referential integrity
ALTER TABLE public.user_credits
ADD CONSTRAINT user_credits_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES auth.users(id)
ON DELETE CASCADE;

ALTER TABLE public.subscriptions
ADD CONSTRAINT subscriptions_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES auth.users(id)
ON DELETE CASCADE;

-- Add DELETE policies for user_credits (users should be able to delete their own credits)
CREATE POLICY "Users can delete their own credits"
ON public.user_credits
FOR DELETE
USING (auth.uid() = user_id);

-- For subscriptions, use soft delete by adding deleted_at column instead of allowing direct deletion
ALTER TABLE public.subscriptions
ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;

-- Add index for better query performance on deleted subscriptions
CREATE INDEX idx_subscriptions_deleted_at ON public.subscriptions(deleted_at) WHERE deleted_at IS NOT NULL;