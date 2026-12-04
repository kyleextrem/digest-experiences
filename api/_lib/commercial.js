/**
 * Mirror of lib/commercial.ts for serverless handlers (plain JS).
 * Keep behaviour aligned with the TypeScript helper used by admin UI.
 */

function nonNegative(value) {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

export function calculateCommercialTotals(input) {
  const ticketsSold = nonNegative(input.ticketsSold);
  const gross = nonNegative(input.grossTicketRevenueCents);
  const refunds = nonNegative(input.refundsCents);
  const actualTicketRevenueCents = Math.max(0, gross - refunds);
  const ticketing = nonNegative(input.ticketingCostsCents);
  const additional = nonNegative(input.additionalExpensesCents);
  const sponsorship = nonNegative(input.sponsorshipRevenueCents);
  const directExpensesCents = ticketing + additional;

  const projectedGrossCents =
    input.ticketPriceCents != null && input.capacity != null
      ? nonNegative(input.ticketPriceCents) * nonNegative(input.capacity)
      : null;

  let estimatedProviderPaymentCents = 0;

  switch (input.arrangement) {
    case 'nd_operated':
      estimatedProviderPaymentCents = nonNegative(input.fixedProviderFeeCents || 0);
      break;
    case 'revenue_share': {
      const pct = input.revenueSharePercent ?? 0;
      estimatedProviderPaymentCents = Math.round(actualTicketRevenueCents * (pct / 100));
      break;
    }
    case 'fixed_per_person':
      estimatedProviderPaymentCents =
        nonNegative(input.providerFeePerPersonCents || 0) * ticketsSold;
      break;
    case 'fixed_provider_payment':
      estimatedProviderPaymentCents = nonNegative(input.fixedProviderFeeCents || 0);
      break;
    case 'referral_commission':
      estimatedProviderPaymentCents = 0;
      break;
    case 'other':
      estimatedProviderPaymentCents = nonNegative(
        input.providerAllocationCents ?? input.fixedProviderFeeCents ?? 0
      );
      break;
    default:
      estimatedProviderPaymentCents = 0;
  }

  const usedManualProviderAllocation = input.providerAllocationCents != null;
  if (usedManualProviderAllocation) {
    estimatedProviderPaymentCents = nonNegative(input.providerAllocationCents);
  }

  const referralKept =
    input.arrangement === 'referral_commission'
      ? nonNegative(input.referralCommissionCents || 0)
      : 0;

  let estimatedNdContributionCents =
    actualTicketRevenueCents +
    sponsorship +
    referralKept -
    estimatedProviderPaymentCents -
    directExpensesCents;

  const usedManualNdContribution = input.ndContributionCents != null;
  if (usedManualNdContribution) {
    estimatedNdContributionCents = input.ndContributionCents;
  }

  return {
    projectedGrossCents,
    actualTicketRevenueCents,
    estimatedProviderPaymentCents,
    estimatedNdContributionCents,
    directExpensesCents,
    contributionBeforeOverheadCents: estimatedNdContributionCents,
    usedManualProviderAllocation,
    usedManualNdContribution,
  };
}

export function commercialInputsFromRow(row) {
  return {
    arrangement: row.commercial_arrangement || 'nd_operated',
    ticketPriceCents: row.ticket_price_cents,
    capacity: row.capacity,
    ticketsSold: row.tickets_sold || 0,
    grossTicketRevenueCents: row.gross_ticket_revenue_cents || 0,
    refundsCents: row.refunds_cents || 0,
    revenueSharePercent: row.revenue_share_percent,
    providerFeePerPersonCents: row.provider_fee_per_person_cents,
    fixedProviderFeeCents: row.fixed_provider_fee_cents,
    referralCommissionCents: row.referral_commission_cents,
    ticketingCostsCents: row.ticketing_costs_cents || 0,
    additionalExpensesCents: row.additional_expenses_cents || 0,
    sponsorshipRevenueCents: row.sponsorship_revenue_cents || 0,
    providerAllocationCents: row.provider_allocation_cents,
    ndContributionCents: row.nd_contribution_cents,
  };
}
