import { integrationsFrom, type IntegrationFacts } from "./integrations";

const facts: IntegrationFacts = {
  inboundEmail: undefined,
  supabaseUrl: "https://example.supabase.co",
  isDemo: false,
  plans: [{ active: true, payment_link_url: "https://buy.stripe.com/x" }],
  payments: [{ id: 1 }],
  scrub: {
    withNumber: 40,
    checked: 0,
    listed: 0,
    unchecked: 40,
    lastCheckedAt: undefined,
  },
  dnc: { configured: false, scheduled: false, vendor: "x", pending: 40 },
  dncError: false,
  worker: { queued: 2, running: 0, lastFinishedAt: null, isStale: true },
};

const byId = (list: ReturnType<typeof integrationsFrom>, id: string) =>
  list.find((i) => i.id === id)!;

describe("integrationsFrom", () => {
  it("says what to connect for email capture when no inbound address is set", () => {
    const inbound = byId(integrationsFrom(facts), "inbound");
    expect(inbound.state).toBe("idle");
    expect(inbound.connect.length).toBeGreaterThan(0);
  });

  it("reports email capture as working once the inbound address is configured", () => {
    const inbound = byId(
      integrationsFrom({ ...facts, inboundEmail: "crm@in.example.com" }),
      "inbound",
    );
    expect(inbound.state).toBe("good");
    expect(inbound.status).toContain("crm@in.example.com");
    expect(inbound.connect).toEqual([]);
  });

  it("warns when requests wait and the worker has not run", () => {
    const agents = byId(integrationsFrom(facts), "agents");
    expect(agents.state).toBe("warning");
    expect(agents.status).toContain("2 requests waiting");
  });

  it("marks Do Not Call good only when the lookup is connected and scheduled", () => {
    const connected = byId(
      integrationsFrom({
        ...facts,
        dnc: { configured: true, scheduled: true, vendor: "x", pending: 0 },
      }),
      "dnc",
    );
    expect(connected.state).toBe("good");
    expect(connected.connect).toEqual([]);

    const halfway = byId(
      integrationsFrom({
        ...facts,
        dnc: { configured: true, scheduled: false, vendor: "x", pending: 3 },
      }),
      "dnc",
    );
    expect(halfway.status).toContain("nightly job not turned on");
    expect(halfway.status).toContain("3 numbers waiting");
  });

  it("counts payments as working when a plan has a link", () => {
    expect(byId(integrationsFrom(facts), "payments").state).toBe("good");
    expect(
      byId(integrationsFrom({ ...facts, plans: [] }), "payments").state,
    ).toBe("warning");
  });
});
