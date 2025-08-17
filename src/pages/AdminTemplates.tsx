import { useState } from 'react';
import { useContractTemplates } from '@/hooks/useContractTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';

export default function AdminTemplates() {
  const { templates, loading, error, createTemplate, updateTemplate, deleteTemplate } = useContractTemplates();
  const { toast } = useToast();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const { settings } = useGlobalSettings();
  const [drafts, setDrafts] = useState<Record<string, { name: string; content: string }>>({});

  const getDraft = (id: string, field: 'name' | 'content', fallback: string) => {
    const d = drafts[id];
    return d ? d[field] : fallback;
  };

  const setDraftField = (id: string, field: 'name' | 'content', value: string, tpl: { name: string; content: string }) => {
    setDrafts(prev => ({
      ...prev,
      [id]: { name: prev[id]?.name ?? tpl.name, content: prev[id]?.content ?? tpl.content, [field]: value },
    }));
  };

  const renderTemplate = (content: string, ctx: Record<string, any>) =>
    content.replace(/{{\s*([\w\.]+)\s*}}/g, (_m, key) => {
      const parts = String(key).split('.');
      let cur: any = ctx;
      for (const p of parts) {
        cur = cur?.[p];
        if (cur === undefined || cur === null) return '';
      }
      return String(cur);
    });

  const mockCtx = {
    employee: { id: 'E001', first_name: 'Jane', last_name: 'Doe' },
    contract: {
      id: 'C123',
      role_title: 'General Worker',
      contract_type: 'fixed_term',
      status: 'active',
      start_date: '2025-08-01',
      end_date: '2026-07-31',
      pay_type: 'monthly',
      currency: 'ZMW',
      rate: '12000.00',
      cost_center: 'OPS-001',
    },
    company: (settings?.companyInformation) || { name: 'Your Company', address: 'Address', phone: '000', email: 'info@example.com', taxNumber: 'TPIN' },
    meta: { generated_at: new Date().toISOString() },
  };

  const onCreate = async () => {
    try {
      await createTemplate({
        name: 'New Contract Template',
        content: 'EMPLOYMENT CONTRACT\n\nEmployee: {{employee.first_name}} {{employee.last_name}} ({{employee.id}})\nContract: {{contract.id}}\nRole: {{contract.role_title}}\nStart: {{contract.start_date}}  End: {{contract.end_date}}\nPay: {{contract.currency}} {{contract.rate}} ({{contract.pay_type}})\nGenerated: {{meta.generated_at}}',
        variables: {},
      });
      toast({ title: 'Template created' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  const onSaveAll = async (id: string, tpl: { name: string; content: string }) => {
    const draft = drafts[id] ?? tpl;
    try {
      await updateTemplate(id, { name: draft.name, content: draft.content } as any);
      setDrafts(prev => { const { [id]: _, ...rest } = prev; return rest; });
      toast({ title: 'Template saved' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  const onCancel = (id: string) => {
    setDrafts(prev => { const { [id]: _, ...rest } = prev; return rest; });
  };

  const onDelete = async (id: string) => {
    try {
      await deleteTemplate(id);
      toast({ title: 'Template deleted' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Contract Templates</h2>
        <Button onClick={onCreate}>New Template</Button>
      </div>

      {loading && <div>Loading templates…</div>}
      {error && <div className="text-red-600">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t) => (
          <Card key={t.id}>
            <CardHeader>
              <CardTitle>
                <div className="flex items-center gap-2">
                  <Input
                    value={getDraft(t.id, 'name', t.name)}
                    onChange={(e) => setDraftField(t.id, 'name', e.target.value, { name: t.name, content: t.content })}
                    className="font-medium"
                  />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Content (use {'{{placeholders}}'})</Label>
                <Textarea
                  value={getDraft(t.id, 'content', t.content)}
                  onChange={(e) => setDraftField(t.id, 'content', e.target.value, { name: t.name, content: t.content })}
                  className="min-h-[200px]"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Available fields: employee.id, employee.first_name, employee.last_name, contract.id, contract.role_title, contract.contract_type, contract.status, contract.start_date, contract.end_date, contract.pay_type, contract.currency, contract.rate, contract.cost_center, company.name, company.address, company.phone, company.email, company.taxNumber, meta.generated_at
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button onClick={() => onSaveAll(t.id, { name: t.name, content: t.content })}>
                  Save
                </Button>
                <Button variant="outline" onClick={() => onCancel(t.id)}>
                  Cancel
                </Button>
                <Button variant="outline" onClick={() => setPreviewId(p => (p === t.id ? null : t.id))}>
                  {previewId === t.id ? 'Hide Preview' : 'Preview'}
                </Button>
                <Button variant="destructive" onClick={() => onDelete(t.id)}>Delete</Button>
              </div>

              {previewId === t.id && (
                <div className="border rounded p-3 whitespace-pre-wrap text-sm bg-gray-50">
                  {renderTemplate(getDraft(t.id, 'content', t.content), mockCtx)}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {templates.length === 0 && !loading && (
        <Card>
          <CardContent className="p-6 text-sm text-gray-600">
            No templates yet. Click "New Template" to create your first one.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
