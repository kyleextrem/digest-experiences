export type CommercialArrangementType =
  | 'nd_operated'
  | 'revenue_share'
  | 'fixed_per_person'
  | 'fixed_provider_payment'
  | 'referral_commission'
  | 'other';

export interface CommercialInputs {
  arrangement: CommercialArrangementType;
  ticketPriceCents: number | null;
  capacity: number | null;
  ticketsSold: number;
  grossTicketRevenueCents: number;
  refundsCents: number;
  revenueSharePercent: number | null;
  providerFeePerPersonCents: number | null;
  fixedProviderFeeCents: number | null;
  referralCommissionCents: number | null;
  ticketingCostsCents: number;
  additionalExpensesCents: number;
  sponsorshipRevenueCents: number;
  /** Manual override when settlement is known. */
  providerAllocationCents: number | null;
  ndContributionCents: number | null;
}

export interface CommercialTotals {
  projectedGrossCents: number | null;
  actualTicketRevenueCents: number;
  estimatedProviderPaymentCents: number;
  estimatedNdContributionCents: number;
  directExpensesCents: number;
  contributionBeforeOverheadCents: number;
  usedManualProviderAllocation: boolean;
  usedManualNdContribution: boolean;
}

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

/**
 * Lightweight commercial estimates for admin. Not accounting profit.
 * Distinguishes projected vs actual ticket revenue and provider vs ND share.
 */
export function calculateCommercialTotals(input: CommercialInputs): CommercialTotals {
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
    default: {
      const _exhaustive: never = input.arrangement;
      return _exhaustive;
    }
  }

  const usedManualProviderAllocation = input.providerAllocationCents != null;
  if (usedManualProviderAllocation) {
    estimatedProviderPaymentCents = nonNegative(input.providerAllocationCents!);
  }

  const referralKept = input.arrangement === 'referral_commission'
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
    estimatedNdContributionCents = input.ndContributionCents!;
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

export function formatAudFromCents(cents: number | null | undefined): string {
  if (cents == null || Number.isNaN(cents)) return '—';
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
  }).format(cents / 100);
}
