/**
 * The rule the hero demonstrates. Checking the state and changing it happen in
 * one step, so however many requests arrive, only the first can win.
 *
 * In a database the same step is a single statement, and the number of rows it
 * touched tells the caller whether it won:
 *
 *   UPDATE payout SET state = 'PAID' WHERE id = ? AND state = 'DUE'
 */
export type Payout = { claim: () => boolean };

export function createPayout(): Payout {
  let state: "due" | "paid" = "due";
  return {
    claim() {
      if (state !== "due") return false;
      state = "paid";
      return true;
    },
  };
}
