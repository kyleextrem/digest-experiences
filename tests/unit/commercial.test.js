import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const commercialPath = path.resolve('api/_lib/commercial.js');
const { calculateCommercialTotals } = await import(pathToFileURL(commercialPath).href);

describe('commercial totals', () => {
  it('calculates revenue share without treating gross as ND revenue', () => {
    const totals = calculateCommercialTotals({
      arrangement: 'revenue_share',
      ticketPriceCents: 6500,
      capacity: 16,
      ticketsSold: 10,
      grossTicketRevenueCents: 65000,
      refundsCents: 0,
      revenueSharePercent: 60,
      providerFeePerPersonCents: null,
      fixedProviderFeeCents: null,
      referralCommissionCents: null,
      ticketingCostsCents: 500,
      additionalExpensesCents: 0,
      sponsorshipRevenueCents: 0,
      providerAllocationCents: null,
      ndContributionCents: null,
    });

    assert.equal(totals.projectedGrossCents, 104000);
    assert.equal(totals.actualTicketRevenueCents, 65000);
    assert.equal(totals.estimatedProviderPaymentCents, 39000);
    assert.equal(totals.contributionBeforeOverheadCents, 25500);
  });

  it('supports fixed per-person provider fees', () => {
    const totals = calculateCommercialTotals({
      arrangement: 'fixed_per_person',
      ticketPriceCents: 8000,
      capacity: 12,
      ticketsSold: 12,
      grossTicketRevenueCents: 96000,
      refundsCents: 0,
      revenueSharePercent: null,
      providerFeePerPersonCents: 4500,
      fixedProviderFeeCents: null,
      referralCommissionCents: null,
      ticketingCostsCents: 1000,
      additionalExpensesCents: 2000,
      sponsorshipRevenueCents: 5000,
      providerAllocationCents: null,
      ndContributionCents: null,
    });

    assert.equal(totals.estimatedProviderPaymentCents, 54000);
    assert.equal(totals.contributionBeforeOverheadCents, 44000);
  });
});
