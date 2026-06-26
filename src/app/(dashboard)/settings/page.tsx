import { createClient } from '@/lib/supabase/server';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single();

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold text-apple-text-primary font-heading mb-8">
        Settings
      </h1>

      <div className="bg-white rounded-2xl shadow-sm border border-apple-divider p-8 space-y-6">
        <div>
          <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
            Email
          </label>
          <p className="text-apple-text-primary">{user?.email}</p>
        </div>

        <div>
          <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
            Name
          </label>
          <p className="text-apple-text-primary">
            {profile?.full_name || 'Not set'}
          </p>
        </div>

        <div>
          <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
            Company
          </label>
          <p className="text-apple-text-primary">
            {profile?.company || 'Not set'}
          </p>
        </div>
      </div>

      <div className="mt-8 p-6 bg-apple-surface rounded-2xl">
        <h2 className="text-lg font-medium text-apple-text-primary mb-3">
          Environment Status
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-apple-text-secondary">Supabase</span>
            <span className="text-apple-success">Configured</span>
          </div>
          <div className="flex justify-between">
            <span className="text-apple-text-secondary">DeepSeek V4 Pro</span>
            <span className={process.env.DEEPSEEK_API_KEY ? 'text-apple-success' : 'text-red-500'}>
              {process.env.DEEPSEEK_API_KEY ? 'Configured' : 'API key needed'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-apple-text-secondary">Stripe</span>
            <span className={process.env.STRIPE_SECRET_KEY ? 'text-apple-success' : 'text-red-500'}>
              {process.env.STRIPE_SECRET_KEY ? 'Configured' : 'API key needed'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
