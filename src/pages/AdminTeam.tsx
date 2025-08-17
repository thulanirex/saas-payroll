import { useEffect, useMemo, useState } from 'react';
import { useOrg } from '@/contexts/OrgContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const ROLES = ['admin','hr_manager','viewer'] as const;

type Member = { organization_id: string; user_id: string; role: typeof ROLES[number]; created_at: string; email: string | null };

export default function AdminTeam() {
  const { activeOrgId, createOrg } = useOrg();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [addUserId, setAddUserId] = useState('');
  const [addRole, setAddRole] = useState<typeof ROLES[number]>('viewer');
  const [orgName, setOrgName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<typeof ROLES[number]>('viewer');

  const canManage = true; // UI only; RLS enforces admin role

  const fetchMembers = async () => {
    if (!activeOrgId) { setMembers([]); return; }
    setLoading(true); setError(null);
    type MemberRow = { organization_id: string; user_id: string; role: typeof ROLES[number]; created_at: string; email: string | null };
    const { data, error } = await supabase
      .from('organization_members')
      .select('organization_id, user_id, role, created_at, email')
      .eq('organization_id', activeOrgId)
      .order('created_at', { ascending: true });
    if (error) {
      setError(error.message);
      setMembers([]);
    } else {
      setMembers(((data ?? []) as unknown as MemberRow[]));
    }
    setLoading(false);
  };

  useEffect(() => { fetchMembers(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [activeOrgId]);

  const addMember = async () => {
    if (!activeOrgId || !addUserId) return;
    const { error } = await supabase.from('organization_members').insert({ organization_id: activeOrgId, user_id: addUserId, role: addRole });
    if (error) { setError(error.message); return; }
    setAddUserId(''); setAddRole('viewer');
    fetchMembers();
  };

  const updateRole = async (userId: string, role: typeof ROLES[number]) => {
    if (!activeOrgId) return;
    const { error } = await supabase
      .from('organization_members')
      .update({ role })
      .eq('organization_id', activeOrgId)
      .eq('user_id', userId);
    if (error) { setError(error.message); return; }
    fetchMembers();
  };

  const removeMember = async (userId: string) => {
    if (!activeOrgId) return;
    const { error } = await supabase
      .from('organization_members')
      .delete()
      .eq('organization_id', activeOrgId)
      .eq('user_id', userId);
    if (error) { setError(error.message); return; }
    fetchMembers();
  };

  const inviteByEmail = async () => {
    if (!activeOrgId || !inviteEmail) return;
    setLoading(true); setError(null);
    const { error } = await supabase.functions.invoke('invite-user', {
      body: { organization_id: activeOrgId, email: inviteEmail, role: inviteRole },
    });
    setLoading(false);
    if (error) { setError(error.message); return; }
    setInviteEmail('');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          {!activeOrgId && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">No active organization selected.</p>
              <div className="flex items-end gap-2 max-w-md">
                <div className="flex-1">
                  <Label htmlFor="org-name">Create Organization</Label>
                  <Input id="org-name" placeholder="e.g. Acme Ltd" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                </div>
                <Button onClick={async () => { if (!orgName) return; await createOrg(orgName); setOrgName(''); }}>Create</Button>
              </div>
            </div>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {activeOrgId && (
            <div className="space-y-3">
              <div className="grid gap-2 md:grid-cols-3 items-end max-w-3xl">
                <div>
                  <Label htmlFor="invite-email">Invite by email</Label>
                  <Input id="invite-email" type="email" placeholder="person@company.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="invite-role">Role</Label>
                  <select id="invite-role" className="border rounded h-10 px-2 w-full" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as any)}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <Button disabled={loading || !inviteEmail} onClick={inviteByEmail}>Send Invite</Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="py-2 pr-4">Member</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(m => (
                      <tr key={m.user_id} className="border-b last:border-0">
                        <td className="py-2 pr-4">
                          <div className="flex flex-col">
                            {m.email ? <span>{m.email}</span> : null}
                            <span className="text-xs text-muted-foreground font-mono">{m.user_id}</span>
                          </div>
                        </td>
                        <td className="py-2 pr-4">
                          <select
                            className="border rounded h-8 px-2"
                            value={m.role}
                            onChange={(e) => updateRole(m.user_id, e.target.value as any)}
                          >
                            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                        <td className="py-2 pr-4">
                          <Button variant="destructive" size="sm" onClick={() => removeMember(m.user_id)}>Remove</Button>
                        </td>
                      </tr>
                    ))}
                    {members.length === 0 && (
                      <tr><td className="py-3 text-gray-500" colSpan={3}>{loading ? 'Loading…' : 'No members yet.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t space-y-2">
                <p className="text-sm text-gray-700">Add existing user by their User ID (temporary MVP)</p>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Label htmlFor="user-id">User ID</Label>
                    <Input id="user-id" value={addUserId} onChange={(e) => setAddUserId(e.target.value)} placeholder="uuid-of-user" />
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <select id="role" className="border rounded px-2 py-2" value={addRole} onChange={(e) => setAddRole(e.target.value as any)}>
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <Button onClick={addMember} disabled={!addUserId}>Add</Button>
                </div>
                <p className="text-xs text-gray-500">For email invites, we can add an Edge Function to send magic links later.</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
