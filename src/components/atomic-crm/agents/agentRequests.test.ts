import { workerHealth } from "./agentRequests";

const HOUR = 60 * 60 * 1000;
const now = Date.parse("2026-12-04T12:00:00.000Z");
const ago = (hours: number) => new Date(now - hours * HOUR).toISOString();

describe("workerHealth", () => {
  it("counts what waits and what runs, and reads the last finish time", () => {
    // Arrange
    const requests = [
      { status: "queued" as const, finished_at: null },
      { status: "running" as const, finished_at: null },
      { status: "done" as const, finished_at: ago(2) },
      { status: "failed" as const, finished_at: ago(5) },
    ];

    // Act
    const health = workerHealth(requests, now);

    // Assert
    expect(health).toEqual({
      queued: 1,
      running: 1,
      lastFinishedAt: ago(2),
      isStale: false,
    });
  });

  it("calls the worker stale when nothing finished in a day", () => {
    expect(
      workerHealth([{ status: "done", finished_at: ago(26) }], now).isStale,
    ).toBe(true);
  });

  it("calls the worker stale when it never finished anything", () => {
    const health = workerHealth([{ status: "queued", finished_at: null }], now);
    expect(health.isStale).toBe(true);
    expect(health.lastFinishedAt).toBeNull();
  });
});
