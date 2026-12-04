import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminFetch } from '../../lib/api';
import {
  calculateCommercialTotals,
  formatAudFromCents,
  type CommercialArrangementType,
} from '../../lib/commercial';
import { bookingStatusLabel } from '../../lib/experienceStatus';
import type { ConfirmedExperienceStatus } from '../../lib/experienceStatus';

interface IdeaOption {
  id: string;
  name: string;
  interest?: number;
}

interface PartnerOption {
  id: string;
  display_name: string;
  slug: string;
}

interface AdminExperienceRow {
  id: string;
  slug: string;
  title: string;
  status: ConfirmedExperienceStatus;
  starts_at: string | null;
  venue: string | null;
  summary: string;
  booking_url: string | null;
  idea_id: string | null;
  partner_id: string | null;
  is_published: boolean;
  ticket_price_cents: number | null;
  capacity: number | null;
  delivery_type: string;
  commercial_arrangement: CommercialArrangementType;
  tickets_sold: number;
  gross_ticket_revenue_cents: number;
  refunds_cents: number;
  revenue_share_percent: number | null;
  provider_fee_per_person_cents: number | null;
  fixed_provider_fee_cents: number | null;
  referral_commission_cents: number | null;
  ticketing_costs_cents: number;
  additional_expenses_cents: number;
  sponsorship_revenue_cents: number;
  provider_allocation_cents: number | null;
  nd_contribution_cents: number | null;
  settlement_status: string;
  commercial_notes: string | null;
  commercialTotals?: ReturnType<typeof calculateCommercialTotals>;
  idea?: { id: string; name: string; slug: string } | null;
  partner?: { id: string; display_name: string } | null;
}

const STATUS_OPTIONS: ConfirmedExperienceStatus[] = [
  'coming_soon',
  'bookable',
  'announced',
  'sold_out',
  'completed',
  'cancelled',
  'archived',
];

const ARRANGEMENTS: { value: CommercialArrangementType; label: string }[] = [
  { value: 'nd_operated', label: 'ND operated' },
  { value: 'revenue_share', label: 'Revenue share' },
  { value: 'fixed_per_person', label: 'Fixed per person' },
  { value: 'fixed_provider_payment', label: 'Fixed provider payment' },
  { value: 'referral_commission', label: 'Referral commission' },
  { value: 'other', label: 'Other' },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

const emptyForm = {
  id: undefined as string | undefined,
  title: '',
  slug: '',
  status: 'coming_soon' as ConfirmedExperienceStatus,
  startsAt: '',
  venue: '',
  summary: '',
  bookingUrl: '',
  ideaId: '',
  partnerId: '',
  ticketPriceCents: '',
  capacity: '',
  deliveryType: 'collaborative',
  bookingProvider: 'humanitix',
  isPublished: false,
  commercialArrangement: 'revenue_share' as CommercialArrangementType,
  ticketsSold: '0',
  grossTicketRevenueCents: '0',
  refundsCents: '0',
  revenueSharePercent: '50',
  providerFeePerPersonCents: '',
  fixedProviderFeeCents: '',
  referralCommissionCents: '',
  ticketingCostsCents: '0',
  additionalExpensesCents: '0',
  sponsorshipRevenueCents: '0',
  settlementStatus: 'not_started',
  commercialNotes: '',
};

interface Props {
  accessToken: string;
  ideas: IdeaOption[];
}

const AdminExperiencesPanel: React.FC<Props> = ({ accessToken, ideas }) => {
  const [experiences, setExperiences] = useState<AdminExperienceRow[]>([]);
  const [partners, setPartners] = useState<PartnerOption[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [notifyPreview, setNotifyPreview] = useState<{
    recipientCount: number;
    emailSendEnabled: boolean;
    alreadySent: boolean;
  } | null>(null);
  const [partnerForm, setPartnerForm] = useState({
    businessName: '',
    displayName: '',
    slug: '',
    websiteUrl: '',
    publicDescription: '',
  });

  const load = async () => {
    const [expData, partnerData] = await Promise.all([
      adminFetch('/api/admin/confirmed', accessToken) as Promise<{ experiences: AdminExperienceRow[] }>,
      adminFetch('/api/admin/partners', accessToken) as Promise<{ partners: PartnerOption[] }>,
    ]);
    setExperiences(expData.experiences || []);
    setPartners(partnerData.partners || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load experiences'));
  }, [accessToken]);

  const totals = useMemo(
    () =>
      calculateCommercialTotals({
        arrangement: form.commercialArrangement,
        ticketPriceCents: form.ticketPriceCents ? Number(form.ticketPriceCents) : null,
        capacity: form.capacity ? Number(form.capacity) : null,
        ticketsSold: Number(form.ticketsSold || 0),
        grossTicketRevenueCents: Number(form.grossTicketRevenueCents || 0),
        refundsCents: Number(form.refundsCents || 0),
        revenueSharePercent: form.revenueSharePercent ? Number(form.revenueSharePercent) : null,
        providerFeePerPersonCents: form.providerFeePerPersonCents
          ? Number(form.providerFeePerPersonCents)
          : null,
        fixedProviderFeeCents: form.fixedProviderFeeCents
          ? Number(form.fixedProviderFeeCents)
          : null,
        referralCommissionCents: form.referralCommissionCents
          ? Number(form.referralCommissionCents)
          : null,
        ticketingCostsCents: Number(form.ticketingCostsCents || 0),
        additionalExpensesCents: Number(form.additionalExpensesCents || 0),
        sponsorshipRevenueCents: Number(form.sponsorshipRevenueCents || 0),
        providerAllocationCents: null,
        ndContributionCents: null,
      }),
    [form]
  );

  const saveExperience = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        id: form.id,
        title: form.title,
        slug: form.slug || slugify(form.title),
        status: form.status,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        venue: form.venue || null,
        summary: form.summary,
        bookingUrl: form.bookingUrl || null,
        ideaId: form.ideaId || null,
        partnerId: form.partnerId || null,
        ticketPriceCents: form.ticketPriceCents ? Number(form.ticketPriceCents) : null,
        capacity: form.capacity ? Number(form.capacity) : null,
        deliveryType: form.deliveryType,
        bookingProvider: form.bookingProvider,
        isPublished: form.isPublished,
        commercialArrangement: form.commercialArrangement,
        ticketsSold: Number(form.ticketsSold || 0),
        grossTicketRevenueCents: Number(form.grossTicketRevenueCents || 0),
        refundsCents: Number(form.refundsCents || 0),
        revenueSharePercent: form.revenueSharePercent ? Number(form.revenueSharePercent) : null,
        providerFeePerPersonCents: form.providerFeePerPersonCents
          ? Number(form.providerFeePerPersonCents)
          : null,
        fixedProviderFeeCents: form.fixedProviderFeeCents
          ? Number(form.fixedProviderFeeCents)
          : null,
        referralCommissionCents: form.referralCommissionCents
          ? Number(form.referralCommissionCents)
          : null,
        ticketingCostsCents: Number(form.ticketingCostsCents || 0),
        additionalExpensesCents: Number(form.additionalExpensesCents || 0),
        sponsorshipRevenueCents: Number(form.sponsorshipRevenueCents || 0),
        settlementStatus: form.settlementStatus,
        commercialNotes: form.commercialNotes || null,
      };
      await adminFetch('/api/admin/confirmed', accessToken, {
        method: form.id ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      setMessage(form.id ? 'Experience updated.' : 'Draft experience created.');
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const editExperience = (row: AdminExperienceRow) => {
    setForm({
      id: row.id,
      title: row.title,
      slug: row.slug,
      status: row.status,
      startsAt: row.starts_at ? row.starts_at.slice(0, 16) : '',
      venue: row.venue || '',
      summary: row.summary || '',
      bookingUrl: row.booking_url || '',
      ideaId: row.idea_id || '',
      partnerId: row.partner_id || '',
      ticketPriceCents: row.ticket_price_cents != null ? String(row.ticket_price_cents) : '',
      capacity: row.capacity != null ? String(row.capacity) : '',
      deliveryType: row.delivery_type || 'collaborative',
      bookingProvider: 'humanitix',
      isPublished: row.is_published,
      commercialArrangement: row.commercial_arrangement || 'nd_operated',
      ticketsSold: String(row.tickets_sold || 0),
      grossTicketRevenueCents: String(row.gross_ticket_revenue_cents || 0),
      refundsCents: String(row.refunds_cents || 0),
      revenueSharePercent:
        row.revenue_share_percent != null ? String(row.revenue_share_percent) : '',
      providerFeePerPersonCents:
        row.provider_fee_per_person_cents != null
          ? String(row.provider_fee_per_person_cents)
          : '',
      fixedProviderFeeCents:
        row.fixed_provider_fee_cents != null ? String(row.fixed_provider_fee_cents) : '',
      referralCommissionCents:
        row.referral_commission_cents != null ? String(row.referral_commission_cents) : '',
      ticketingCostsCents: String(row.ticketing_costs_cents || 0),
      additionalExpensesCents: String(row.additional_expenses_cents || 0),
      sponsorshipRevenueCents: String(row.sponsorship_revenue_cents || 0),
      settlementStatus: row.settlement_status || 'not_started',
      commercialNotes: row.commercial_notes || '',
    });
    setNotifyPreview(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const createFromIdea = (idea: IdeaOption) => {
    setForm({
      ...emptyForm,
      title: idea.name,
      slug: slugify(idea.name),
      ideaId: idea.id,
      summary: `Draft session linked to ${idea.name}.`,
      deliveryType: 'collaborative',
    });
    setMessage(`Draft started from “${idea.name}”. Complete details before publishing.`);
  };

  const savePartner = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await adminFetch('/api/admin/partners', accessToken, {
        method: 'POST',
        body: JSON.stringify({
          businessName: partnerForm.businessName,
          displayName: partnerForm.displayName || partnerForm.businessName,
          slug: partnerForm.slug || slugify(partnerForm.displayName || partnerForm.businessName),
          websiteUrl: partnerForm.websiteUrl || null,
          publicDescription: partnerForm.publicDescription,
          isActive: true,
        }),
      });
      setPartnerForm({
        businessName: '',
        displayName: '',
        slug: '',
        websiteUrl: '',
        publicDescription: '',
      });
      await load();
      setMessage('Partner saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Partner save failed');
    }
  };

  const previewNotify = async () => {
    if (!form.id) {
      setError('Save the experience before previewing launch notifications.');
      return;
    }
    const data = (await adminFetch('/api/admin/notify-launch', accessToken, {
      method: 'POST',
      body: JSON.stringify({ action: 'preview', experienceId: form.id }),
    })) as {
      recipientCount: number;
      emailSendEnabled: boolean;
      alreadySent: boolean;
    };
    setNotifyPreview(data);
  };

  const sendNotify = async () => {
    if (!form.id || !notifyPreview) return;
    if (
      !window.confirm(
        `Send launch email to ${notifyPreview.recipientCount} consented subscribers? This cannot be undone.`
      )
    ) {
      return;
    }
    const result = (await adminFetch('/api/admin/notify-launch', accessToken, {
      method: 'POST',
      body: JSON.stringify({
        action: 'send',
        experienceId: form.id,
        confirmSend: true,
      }),
    })) as { message: string };
    setMessage(result.message);
    setNotifyPreview(null);
  };

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif">Experiences</h2>
            <p className="text-sm text-gray-500 mt-1">
              Draft → publish → bookable. Interest waitlists stay on the related idea.
            </p>
          </div>
          <button type="button" className="text-[10px] uppercase tracking-widest font-black border border-soft px-4 py-2" onClick={() => setForm(emptyForm)}>
            New draft
          </button>
        </div>

        {message ? <p className="text-sm text-brand-tide">{message}</p> : null}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <form onSubmit={saveExperience} className="border border-soft p-5 space-y-4 bg-brand-paper">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Title</span>
              <input
                required
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    title: e.target.value,
                    slug: f.id ? f.slug : slugify(e.target.value),
                  }))
                }
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Slug</span>
              <input
                required
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Status</span>
              <select
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as ConfirmedExperienceStatus }))
                }
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {bookingStatusLabel(status)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                Start (Sydney local input)
              </span>
              <input
                type="datetime-local"
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Linked idea</span>
              <select
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.ideaId}
                onChange={(e) => setForm((f) => ({ ...f, ideaId: e.target.value }))}
              >
                <option value="">None</option>
                {ideas.map((idea) => (
                  <option key={idea.id} value={idea.id}>
                    {idea.name}
                    {idea.interest != null ? ` (${idea.interest})` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Partner</span>
              <select
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.partnerId}
                onChange={(e) => setForm((f) => ({ ...f, partnerId: e.target.value }))}
              >
                <option value="">None (ND original)</option>
                {partners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.display_name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Venue</span>
              <input
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                Booking URL (Humanitix)
              </span>
              <input
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.bookingUrl}
                onChange={(e) => setForm((f) => ({ ...f, bookingUrl: e.target.value }))}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                Ticket price (cents)
              </span>
              <input
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.ticketPriceCents}
                onChange={(e) => setForm((f) => ({ ...f, ticketPriceCents: e.target.value }))}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Capacity</span>
              <input
                className="w-full border border-soft px-3 py-2 bg-white"
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
              />
            </label>
          </div>
          <label className="block space-y-1 text-sm">
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Summary</span>
            <textarea
              required
              rows={3}
              className="w-full border border-soft px-3 py-2 bg-white"
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            />
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            />
            Published (public). Bookable requires date + booking URL.
          </label>

          <div className="border-t border-soft pt-4 space-y-3">
            <h3 className="font-serif text-xl">Commercial tracking</h3>
            <div className="grid md:grid-cols-3 gap-3">
              <label className="block space-y-1 text-sm md:col-span-1">
                <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                  Arrangement
                </span>
                <select
                  className="w-full border border-soft px-3 py-2 bg-white"
                  value={form.commercialArrangement}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      commercialArrangement: e.target.value as CommercialArrangementType,
                    }))
                  }
                >
                  {ARRANGEMENTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <Field
                label="Tickets sold"
                value={form.ticketsSold}
                onChange={(v) => setForm((f) => ({ ...f, ticketsSold: v }))}
              />
              <Field
                label="Gross ticket revenue (cents)"
                value={form.grossTicketRevenueCents}
                onChange={(v) => setForm((f) => ({ ...f, grossTicketRevenueCents: v }))}
              />
              <Field
                label="Refunds (cents)"
                value={form.refundsCents}
                onChange={(v) => setForm((f) => ({ ...f, refundsCents: v }))}
              />
              {form.commercialArrangement === 'revenue_share' ? (
                <Field
                  label="Provider share %"
                  value={form.revenueSharePercent}
                  onChange={(v) => setForm((f) => ({ ...f, revenueSharePercent: v }))}
                />
              ) : null}
              {form.commercialArrangement === 'fixed_per_person' ? (
                <Field
                  label="Provider fee / person (cents)"
                  value={form.providerFeePerPersonCents}
                  onChange={(v) => setForm((f) => ({ ...f, providerFeePerPersonCents: v }))}
                />
              ) : null}
              {['fixed_provider_payment', 'nd_operated', 'other'].includes(form.commercialArrangement) ? (
                <Field
                  label="Fixed provider fee (cents)"
                  value={form.fixedProviderFeeCents}
                  onChange={(v) => setForm((f) => ({ ...f, fixedProviderFeeCents: v }))}
                />
              ) : null}
              {form.commercialArrangement === 'referral_commission' ? (
                <Field
                  label="Referral commission (cents)"
                  value={form.referralCommissionCents}
                  onChange={(v) => setForm((f) => ({ ...f, referralCommissionCents: v }))}
                />
              ) : null}
              <Field
                label="Ticketing costs (cents)"
                value={form.ticketingCostsCents}
                onChange={(v) => setForm((f) => ({ ...f, ticketingCostsCents: v }))}
              />
              <Field
                label="Other expenses (cents)"
                value={form.additionalExpensesCents}
                onChange={(v) => setForm((f) => ({ ...f, additionalExpensesCents: v }))}
              />
              <Field
                label="Sponsorship revenue (cents)"
                value={form.sponsorshipRevenueCents}
                onChange={(v) => setForm((f) => ({ ...f, sponsorshipRevenueCents: v }))}
              />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
              <Stat label="Projected gross" value={formatAudFromCents(totals.projectedGrossCents)} />
              <Stat label="Actual ticket revenue" value={formatAudFromCents(totals.actualTicketRevenueCents)} />
              <Stat label="Provider payment (est.)" value={formatAudFromCents(totals.estimatedProviderPaymentCents)} />
              <Stat
                label="ND contribution (before overhead/tax)"
                value={formatAudFromCents(totals.contributionBeforeOverheadCents)}
              />
            </div>
            <p className="text-xs text-gray-400">
              Contribution is not accounting profit. Gross ticket revenue is not ND revenue when a provider retains most of it.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary !py-2.5 !px-5 !text-[0.7rem]">
              {form.id ? 'Save experience' : 'Create draft'}
            </button>
            {form.id ? (
              <>
                <Link to={`/experiences/${form.slug}`} className="btn-secondary !py-2.5 !px-5 !text-[0.7rem]">
                  Preview public page
                </Link>
                <button type="button" className="btn-secondary !py-2.5 !px-5 !text-[0.7rem]" onClick={previewNotify}>
                  Preview launch recipients
                </button>
              </>
            ) : null}
          </div>

          {notifyPreview ? (
            <div className="border border-soft p-4 space-y-2 text-sm bg-white">
              <p>
                Eligible consented recipients: <strong>{notifyPreview.recipientCount}</strong>
              </p>
              <p>
                Email sending:{' '}
                {notifyPreview.emailSendEnabled ? 'enabled' : 'disabled — use CSV export / manual send'}
              </p>
              {notifyPreview.alreadySent ? (
                <p className="text-red-700">A launch notification was already sent for this experience.</p>
              ) : (
                <button type="button" className="btn-primary !py-2 !px-4 !text-[0.7rem]" onClick={sendNotify}>
                  Approve & send launch emails
                </button>
              )}
            </div>
          ) : null}
        </form>
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-serif">Create draft from demand</h3>
        <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
          {ideas.slice(0, 8).map((idea) => (
            <div key={idea.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-medium">{idea.name}</p>
                <p className="text-xs text-gray-400">{idea.interest || 0} confirmed interests</p>
              </div>
              <button
                type="button"
                className="text-[10px] uppercase tracking-widest font-black"
                onClick={() => createFromIdea(idea)}
              >
                Create draft
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-serif">All experiences</h3>
        <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
          {experiences.map((row) => (
            <div key={row.id} className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-medium">{row.title}</p>
                <p className="text-xs text-gray-400">
                  {bookingStatusLabel(row.status)} · {row.is_published ? 'Published' : 'Draft'}
                  {row.idea?.name ? ` · Idea: ${row.idea.name}` : ''}
                  {row.partner?.display_name ? ` · ${row.partner.display_name}` : ''}
                </p>
              </div>
              <button type="button" className="text-[10px] uppercase tracking-widest font-black" onClick={() => editExperience(row)}>
                Edit
              </button>
            </div>
          ))}
          {experiences.length === 0 ? (
            <p className="px-4 py-6 text-sm text-gray-400">No experiences yet.</p>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-serif">Partners</h3>
        <form onSubmit={savePartner} className="border border-soft p-5 grid md:grid-cols-2 gap-3 bg-brand-paper">
          <Field
            label="Business name"
            value={partnerForm.businessName}
            onChange={(v) => setPartnerForm((f) => ({ ...f, businessName: v }))}
          />
          <Field
            label="Display name"
            value={partnerForm.displayName}
            onChange={(v) => setPartnerForm((f) => ({ ...f, displayName: v }))}
          />
          <Field
            label="Slug"
            value={partnerForm.slug}
            onChange={(v) => setPartnerForm((f) => ({ ...f, slug: v }))}
          />
          <Field
            label="Website"
            value={partnerForm.websiteUrl}
            onChange={(v) => setPartnerForm((f) => ({ ...f, websiteUrl: v }))}
          />
          <label className="block space-y-1 text-sm md:col-span-2">
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
              Public description
            </span>
            <textarea
              rows={2}
              className="w-full border border-soft px-3 py-2 bg-white"
              value={partnerForm.publicDescription}
              onChange={(e) => setPartnerForm((f) => ({ ...f, publicDescription: e.target.value }))}
            />
          </label>
          <button type="submit" className="btn-secondary w-fit !py-2.5 !px-5 !text-[0.7rem]">
            Add partner
          </button>
        </form>
        <ul className="text-sm text-gray-600 space-y-1">
          {partners.map((partner) => (
            <li key={partner.id}>
              {partner.display_name} <span className="text-gray-400">/{partner.slug}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const Field: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <label className="block space-y-1 text-sm">
    <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">{label}</span>
    <input
      className="w-full border border-soft px-3 py-2 bg-white"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </label>
);

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="border border-soft p-3 bg-white">
    <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">{label}</p>
    <p className="font-serif text-lg mt-1">{value}</p>
  </div>
);

export default AdminExperiencesPanel;
