// Free, keyless link shorteners. TinyURL first (it accepts a readable alias),
// is.gd as the fallback when TinyURL is down or refuses the link.

const ALIAS = /^[a-z0-9-]{5,30}$/i;

const looksLikeShortLink = (text: string) => /^https?:\/\/\S+$/.test(text);

const tinyUrl = async (url: string, alias?: string): Promise<string> => {
  const params = new URLSearchParams({ url });
  if (alias) params.set("alias", alias);
  const response = await fetch(
    `https://tinyurl.com/api-create.php?${params.toString()}`,
  );
  const text = (await response.text()).trim();
  if (!response.ok || !looksLikeShortLink(text)) {
    throw new Error(`TinyURL ${response.status}: ${text.slice(0, 80)}`);
  }
  return text;
};

const isGd = async (url: string): Promise<string> => {
  const params = new URLSearchParams({ format: "simple", url });
  const response = await fetch(`https://is.gd/create.php?${params.toString()}`);
  const text = (await response.text()).trim();
  if (!response.ok || !looksLikeShortLink(text)) {
    throw new Error(`is.gd ${response.status}: ${text.slice(0, 80)}`);
  }
  return text;
};

/**
 * The shortest working link for `url`: with the alias when it is free, a
 * random TinyURL otherwise, is.gd if TinyURL fails. Throws when none answers.
 */
export const shortenUrl = async (
  url: string,
  alias?: string,
): Promise<string> => {
  const attempts = [
    ...(alias && ALIAS.test(alias) ? [() => tinyUrl(url, alias)] : []),
    () => tinyUrl(url),
    () => isGd(url),
  ];
  let lastError: unknown;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
};
