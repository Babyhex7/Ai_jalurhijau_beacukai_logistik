import type { DocumentType } from "@/types/audit";

/**
 * SYNTHETIC DEMO ASSUMPTIONS — not market data and not official tariffs.
 * Replace with company-specific figures (terminal tariffs, forwarder
 * amendment fees, internal cost rates) before relying on the estimate.
 */
export interface RiskAssumptions {
  label: string;
  containers: number;
  containerType: string;
  dailyPortCostIdr: number;
  correctionLeadDays: Record<DocumentType, number>;
  revisionCostIdr: Record<DocumentType, number>;
  adminExposurePerDeclarationFindingIdr: number;
}

export const RISK_ASSUMPTIONS: RiskAssumptions = {
  label: "Synthetic demo assumptions — replace with your own operating costs",
  containers: 1,
  containerType: "40' HC",
  /** Combined demurrage + terminal storage per container per day (IDR). */
  dailyPortCostIdr: 2_500_000,
  /** Typical working days to obtain a corrected document from its issuer. */
  correctionLeadDays: {
    commercial_invoice: 2,
    packing_list: 2,
    bill_of_lading: 3,
    draft_pib: 1,
  } satisfies Record<DocumentType, number>,
  /** Cost to revise each document once (fees + staff handling), IDR. */
  revisionCostIdr: {
    commercial_invoice: 500_000,
    packing_list: 500_000,
    bill_of_lading: 1_500_000,
    draft_pib: 750_000,
  } satisfies Record<DocumentType, number>,
  /**
   * Flat indicative exposure per critical finding located on the Draft PIB
   * (the declaration itself). Actual sanctions under UU Kepabeanan depend on
   * any duty shortfall and are determined only by DJBC.
   */
  adminExposurePerDeclarationFindingIdr: 5_000_000,
};
