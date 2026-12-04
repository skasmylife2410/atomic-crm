/** What the dnc_lookup function reports about the automatic check. */
export interface DncLookupStatus {
  /** A vendor token is set, so "Check now" and the nightly job can run. */
  configured: boolean;
  /** The shared secret for the nightly job is set. */
  scheduled: boolean;
  vendor: string;
  /** Numbers never checked, or checked more than 31 days ago. */
  pending: number;
}

export interface DncLookupRun {
  checked: number;
  listed: number;
  clear: number;
  errors: number;
  remaining: number;
  checkedAt: string;
}

export const runSummary = (run: DncLookupRun) => {
  const head =
    run.checked === 0
      ? "Nothing to check right now."
      : `Checked ${run.checked}: ${run.listed} on the list.`;
  const tail = [
    run.errors > 0 ? `${run.errors} did not get an answer.` : null,
    run.remaining > 0 ? `${run.remaining} still waiting.` : null,
  ]
    .filter(Boolean)
    .join(" ");
  return tail ? `${head} ${tail}` : head;
};
