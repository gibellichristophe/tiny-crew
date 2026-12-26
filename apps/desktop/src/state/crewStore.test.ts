import type { BotEvent } from "@tiny-crew/protocol";
import { describe, expect, it } from "vitest";
import { applyEvent, type Sessions } from "./crewStore";

const main = { sessionId: "s1", botId: "main" };
const reviewer = { sessionId: "s1", botId: "a1" };

function play(events: BotEvent[]): Sessions {
  return events.reduce(applyEvent, {});
}

describe("applyEvent", () => {
  it("keeps a finished subagent in the room, idle", () => {
    const sessions = play([
      { type: "bot.started", ...main, at: 1, role: "software-engineer" },
      { type: "bot.started", ...reviewer, at: 2, role: "code-reviewer" },
      { type: "bot.activity", ...reviewer, at: 3, status: "running", tool: "Read" },
      { type: "bot.finished", ...reviewer, at: 4 },
    ]);

    expect(sessions.s1?.bots.main?.status).toBe("working");
    expect(sessions.s1?.bots.a1).toMatchObject({
      role: "code-reviewer",
      status: "idle",
      finishedAt: 4,
    });
    expect(sessions.s1?.bots.a1?.currentTool).toBeUndefined();
    expect(sessions.s1?.bots.a1?.history).toHaveLength(3);
  });

  it("tracks the current tool until it is done", () => {
    const running = play([
      { type: "bot.activity", ...main, at: 1, status: "running", tool: "Read", detail: "a.ts" },
    ]);
    expect(running.s1?.bots.main?.currentTool).toEqual({ name: "Read", detail: "a.ts" });

    const done = applyEvent(running, {
      type: "bot.activity", ...main, at: 2, status: "done", tool: "Read",
    });
    expect(done.s1?.bots.main?.currentTool).toBeUndefined();
  });

  it("does not mix two sessions", () => {
    const sessions = play([
      { type: "bot.started", ...main, at: 1, role: "software-engineer" },
      { type: "bot.waiting", sessionId: "s2", botId: "main", at: 2 },
    ]);

    expect(sessions.s1?.bots.main?.status).toBe("working");
    expect(sessions.s2?.bots.main?.status).toBe("waiting");
  });

  it("goes back to work after an error", () => {
    const sessions = play([
      { type: "bot.error", ...main, at: 1, message: "Command failed" },
      { type: "bot.activity", ...main, at: 2, status: "running", tool: "Bash" },
    ]);

    expect(sessions.s1?.bots.main?.status).toBe("working");
  });

  it("removes a session when it ends", () => {
    const sessions = play([
      { type: "session.started", sessionId: "s1", at: 1 },
      { type: "session.ended", sessionId: "s1", at: 2 },
    ]);

    expect(sessions).toEqual({});
  });
});