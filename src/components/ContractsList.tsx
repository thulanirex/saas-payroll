import { useMemo, useState } from 'react';
import { useContracts } from '@/hooks/useContracts';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { useContractTemplates } from '@/hooks/useContractTemplates';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';

interface ContractsListProps {
  employeeId: string;
}

export function ContractsList({ employeeId }: ContractsListProps) {
  const { contracts, loading, error, createContract, updateContract, endContract } = useContracts(employeeId);
  const { templates } = useContractTemplates();
  const { settings } = useGlobalSettings();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    start_date: '',
    end_date: '',
    pay_type: 'monthly' as 'monthly' | 'daily' | 'hourly',
    rate: '' as any,
    contract_type: 'fixed_term' as 'fixed_term' | 'casual' | 'consultancy',
    currency: 'ZMW',
  });
  const { toast } = useToast();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const sorted = useMemo(() => contracts.slice().sort((a, b) => (a.start_date < b.start_date ? 1 : -1)), [contracts]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.start_date || !form.end_date || !form.rate) return;
    // Overlap validation: check existing active/suspended contracts that overlap
    try {
      const start = form.start_date;
      const end = form.end_date;
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error } = await (supabase as any)
        .from('contracts')
        .select('id, start_date, end_date, status')
        .eq('employee_id', employeeId)
        .in('status', ['active', 'suspended'])
        .lte('start_date', end)
        .gte('end_date', start);
      if (error) throw error;
      if ((data?.length || 0) > 0) {
        toast({ title: 'Cannot create contract', description: 'Overlapping contract exists for this employee.', variant: 'destructive' });
        return;
      }
    } catch (err: any) {
      toast({ title: 'Validation failed', description: err.message || 'Overlap check failed', variant: 'destructive' });
      return;
    }
    await createContract({
      start_date: form.start_date,
      end_date: form.end_date,
      pay_type: form.pay_type,
      rate: parseFloat(form.rate),
      contract_type: form.contract_type,
      currency: form.currency,
      status: 'active',
    } as any);
    setShowForm(false);
    setForm({ start_date: '', end_date: '', pay_type: 'monthly', rate: '', contract_type: 'fixed_term', currency: 'ZMW' });
  };

  function nextDay(d: string) {
    const dt = new Date(d + 'T00:00:00Z');
    dt.setUTCDate(dt.getUTCDate() + 1);
    return dt.toISOString().slice(0, 10);
  }

  function generateContractPDF(c: any) {
    const doc = new jsPDF();
    let y = 20;
    const addLine = (label: string, value: string) => {
      doc.text(`${label}: ${value}`, 14, y);
      y += 8;
    };
    doc.setFontSize(16);
    doc.text('Employment Contract Summary', 14, y);
    y += 12;
    doc.setFontSize(11);
    addLine('Employee ID', employeeId);
    addLine('Contract ID', c.id);
    addLine('Type', c.contract_type);
    addLine('Status', c.status);
    addLine('Start Date', c.start_date);
    addLine('End Date', c.end_date);
    addLine('Pay Type', c.pay_type);
    addLine('Rate', `${c.currency} ${Number(c.rate).toLocaleString()}`);
    if (c.role_title) addLine('Role', c.role_title);
    if (c.cost_center) addLine('Cost Center', c.cost_center);
    doc.save(`Contract_${employeeId}_${c.id}.pdf`);
  }

  function renderTemplate(content: string, ctx: Record<string, any>) {
    return content.replace(/{{\s*([\w\.]+)\s*}}/g, (_m, key) => {
      const parts = String(key).split('.');
      let cur: any = ctx;
      for (const p of parts) {
        cur = cur?.[p];
        if (cur === undefined || cur === null) return '';
      }
      return String(cur);
    });
  }

  function generateTemplatePDF(c: any) {
    if (!selectedTemplateId) {
      toast({ title: 'Select a template', description: 'Pick a template to generate the PDF', variant: 'destructive' });
      return;
    }
    const tpl = templates.find(t => t.id === selectedTemplateId);
    if (!tpl) {
      toast({ title: 'Template not found', description: 'Please reselect a template', variant: 'destructive' });
      return;
    }
    const ctx = {
      contract: c,
      employee: { id: employeeId },
      company: settings?.companyInformation || {},
      meta: { generated_at: new Date().toISOString() }
    };
    const text = renderTemplate(tpl.content, ctx);
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 40;
    const maxWidth = 515; // ~595 - margins
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, margin, margin);
    doc.save(`${tpl.name.replace(/\s+/g, '_')}_${employeeId}_${c.id}.pdf`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h3 className="text-lg font-semibold">Contracts</h3>
        <div className="flex items-center gap-2">
          {templates.length > 0 && (
            <select
              className="border rounded px-3 py-2"
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
            >
              <option value="">Select template</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          )}
          <Button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New Contract'}</Button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-3 p-4 border rounded-lg bg-white">
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Start Date</label>
            <input type="date" className="border rounded px-3 py-2" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">End Date</label>
            <input type="date" className="border rounded px-3 py-2" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Pay Type</label>
            <select className="border rounded px-3 py-2" value={form.pay_type} onChange={(e) => setForm({ ...form, pay_type: e.target.value as any })}>
              <option value="monthly">Monthly</option>
              <option value="daily">Daily</option>
              <option value="hourly">Hourly</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Rate</label>
            <input type="number" step="0.01" className="border rounded px-3 py-2" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} />
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">Contract Type</label>
            <select className="border rounded px-3 py-2" value={form.contract_type} onChange={(e) => setForm({ ...form, contract_type: e.target.value as any })}>
              <option value="fixed_term">Fixed Term</option>
              <option value="casual">Casual</option>
              <option value="consultancy">Consultancy</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full">Save</Button>
          </div>
        </form>
      )}

      {loading && <div className="text-gray-500">Loading...</div>}
      {error && <div className="text-red-600">{error}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2 border">Status</th>
              <th className="text-left p-2 border">Start</th>
              <th className="text-left p-2 border">End</th>
              <th className="text-left p-2 border">Pay Type</th>
              <th className="text-left p-2 border">Rate</th>
              <th className="text-left p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="p-2 border">{c.status}</td>
                <td className="p-2 border">{c.start_date}</td>
                <td className="p-2 border">{c.end_date}</td>
                <td className="p-2 border">{c.pay_type}</td>
                <td className="p-2 border">{c.currency} {Number(c.rate).toLocaleString()}</td>
                <td className="p-2 border space-x-2">
                  {c.status !== 'ended' && (
                    <Button variant="outline" onClick={() => endContract(c.id, new Date().toISOString().slice(0, 10))}>End</Button>
                  )}
                  <Button variant="outline" onClick={() => generateContractPDF(c)}>PDF</Button>
                  {templates.length > 0 && (
                    <Button variant="outline" onClick={() => generateTemplatePDF(c)}>Template PDF</Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setForm({
                        start_date: nextDay(c.end_date),
                        end_date: '',
                        pay_type: c.pay_type as any,
                        rate: String(c.rate),
                        contract_type: c.contract_type as any,
                        currency: c.currency,
                      });
                      setShowForm(true);
                    }}
                  >
                    Renew
                  </Button>
                  {c.status !== 'ended' && (
                    <Button
                      variant="outline"
                      onClick={async () => {
                        const newEnd = window.prompt('New end date (YYYY-MM-DD):', c.end_date);
                        if (!newEnd || newEnd === c.end_date) return;
                        await updateContract(c.id, { end_date: newEnd } as any);
                      }}
                    >
                      Extend
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && !loading && (
              <tr>
                <td className="p-4 text-gray-500" colSpan={6}>No contracts yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
