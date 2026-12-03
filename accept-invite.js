// One-time account setup page for invited users.
// The code is used only after a tap: link previews in chat apps open the page
// too, and would otherwise use it up before the person does.
(() => {
  const msg = document.getElementById("msg");
  const go = document.getElementById("go");

  const fail = (text) => {
    go.hidden = true;
    const signIn = document.createElement("a");
    signIn.href = "./";
    signIn.textContent = "Go to sign in";
    msg.replaceChildren(text + " ", signIn);
  };

  // New links carry the code after "#", which browsers never send to a server,
  // so it stays out of server and proxy logs. Older links used "?token_hash=".
  const readTokenHash = () =>
    new URLSearchParams(window.location.hash.slice(1)).get("token_hash") ||
    new URLSearchParams(window.location.search).get("token_hash");

  const cfg = window._atomicCrmConfig || {};
  const tokenHash = readTokenHash();
  if (!cfg.supabaseUrl || !cfg.supabasePublishableKey || !tokenHash) {
    fail("This link is incomplete.");
    return;
  }

  const verify = async () => {
    const res = await fetch(
      cfg.supabaseUrl.replace(/\/+$/, "") + "/auth/v1/verify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabasePublishableKey,
        },
        body: JSON.stringify({ type: "recovery", token_hash: tokenHash }),
      },
    );
    if (!res.ok) return null;
    const session = await res.json();
    return session && session.access_token && session.refresh_token
      ? session
      : null;
  };

  go.addEventListener("click", async () => {
    go.disabled = true;
    go.textContent = "Setting up…";
    try {
      const session = await verify();
      if (!session) {
        fail(
          "This link has expired or was already used. Ask the person who invited you for a new one.",
        );
        return;
      }
      // replace() also drops this page, and its code, from the back history.
      window.location.replace(
        "./#/auth-callback?access_token=" +
          encodeURIComponent(session.access_token) +
          "&refresh_token=" +
          encodeURIComponent(session.refresh_token) +
          "&type=recovery",
      );
    } catch {
      go.disabled = false;
      go.textContent = "Try again";
      msg.textContent = "Something went wrong. Check your connection.";
    }
  });
})();
