// Deno Deploy - Supabase Edge Function: invite-user
// Invites a user via magic link and records an invite. Requires requester to be org admin.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type Payload = {
  organization_id: string;
  email: string;
  role?: 'admin' | 'hr_manager' | 'viewer';
  redirect_to?: string;
};

serve(async (req) => {
  try {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    } as const;

    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders });
    }

    if (req.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    // SUPABASE_* env vars are reserved and injected by the platform.
    // Use a custom secret name (SERVICE_ROLE_KEY) for the service role.
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SERVICE_ROLE_KEY')!;
    const authHeader = req.headers.get('Authorization') || '';

    const body = (await req.json()) as Payload;
    const { organization_id, email } = body;
    const role = body.role ?? 'viewer';
    const redirectTo = body.redirect_to;

    if (!organization_id || !email) {
      return new Response(JSON.stringify({ error: 'organization_id and email are required' }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    // User-scoped client: use ANON key + Authorization header to evaluate caller context
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Admin client: use Service Role key without a user Authorization header
    const adminClient = createClient(supabaseUrl, serviceKey);

    // Validate caller
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }
    const uid = userData.user.id;

    // Check admin membership
    const { data: isAdmin, error: roleErr } = await userClient
      .rpc('has_org_role', { uid, org: organization_id, roles: ['admin'] as any });
    if (roleErr) {
      return new Response(JSON.stringify({ error: roleErr.message }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Forbidden: not an org admin' }), { status: 403, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    // Create auth invite (magic link)
    const { data: inviteRes, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(email, {
      redirectTo: redirectTo,
    });
    if (inviteErr) {
      return new Response(JSON.stringify({ error: inviteErr.message }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    // Record invite row (idempotent upsert by org+email pending invite)
    const { error: dbErr } = await adminClient
      .from('organization_invites')
      .insert({ organization_id, email, role, invited_by: uid })
      .select('id')
      .single();
    if (dbErr && dbErr.code !== '23505') {
      // ignore duplicate errors if unique constraint later added
      return new Response(JSON.stringify({ error: dbErr.message }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    return new Response(JSON.stringify({ ok: true, user: inviteRes.user?.id ?? null }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (e) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    } as const;
    return new Response(JSON.stringify({ error: e?.message ?? 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
  }
});
