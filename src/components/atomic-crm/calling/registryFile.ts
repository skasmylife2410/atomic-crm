/**
 * Reads the National Do Not Call Registry files a registered seller downloads
 * from telemarketing.donotcall.gov, in their flat text form: one number per
 * line, either "312,5551234" or "3125551234". A change list adds a date and
 * an A (added) or D (deleted) flag; it only tells us about the numbers it
 * holds, so it never makes an unlisted number "clear".
 */

/** What one pass over a registry file found. */
export interface RegistryScan {
  /** The wanted numbers that are on the list. */
  listed: Set<string>;
  /** Area codes the file covers in full, so a wanted number in one of them that is absent is clear. */
  areaCodes: Set<string>;
  /** How many numbers the file held. */
  count: number;
}

const FLAGS = new Set(["A", "D"]);

const parseLine = (
  line: string,
): { digits: string; removed: boolean; flagged: boolean } | undefined => {
  const fields = line.trim().split(",");
  let digits = fields[0].replace(/\D/g, "");
  const second = fields[1]?.trim() ?? "";
  if (digits.length === 3 && /^\d{7}$/.test(second)) digits += second;
  if (digits.length !== 10) return undefined;
  const flag = fields[fields.length - 1].trim().toUpperCase();
  const flagged = fields.length > 2 && FLAGS.has(flag);
  return { digits, removed: flagged && flag === "D", flagged };
};

/**
 * Streams the file line by line, so a 2-million-number area code never has to
 * fit in memory at once; only the numbers in `wanted` are kept.
 */
export const scanRegistryFile = async (
  file: Blob,
  wanted: ReadonlySet<string>,
  onProgress?: (count: number) => void,
): Promise<RegistryScan> => {
  const listed = new Set<string>();
  const seenAreaCodes = new Set<string>();
  let count = 0;
  let isChangeList = false;
  let rest = "";

  const take = (line: string) => {
    const parsed = parseLine(line);
    if (!parsed) return;
    count += 1;
    if (parsed.flagged) isChangeList = true;
    seenAreaCodes.add(parsed.digits.slice(0, 3));
    if (!wanted.has(parsed.digits)) return;
    if (parsed.removed) listed.delete(parsed.digits);
    else listed.add(parsed.digits);
  };

  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const lines = (rest + value).split(/\r?\n/);
    rest = lines.pop() ?? "";
    for (const line of lines) take(line);
    onProgress?.(count);
  }
  if (rest) take(rest);

  return {
    listed,
    areaCodes: isChangeList ? new Set() : seenAreaCodes,
    count,
  };
};

/** Several files as one: a number listed in any file, an area code covered by any full list. */
export const mergeScans = (scans: RegistryScan[]): RegistryScan =>
  scans.reduce<RegistryScan>(
    (all, scan) => ({
      listed: new Set([...all.listed, ...scan.listed]),
      areaCodes: new Set([...all.areaCodes, ...scan.areaCodes]),
      count: all.count + scan.count,
    }),
    { listed: new Set(), areaCodes: new Set(), count: 0 },
  );
