import type { BotEvent } from "@tiny-crew/protocol";
import { create } from "zustand";

const MAX_HISTORY = 200;

export type BotStatus = "idle" | "working" | "waiting" | "error";

export type Bot = {
  id: string;
  role: string;
  status: BotStatus;
  title?: string;
  prompt?: string;
  currentTool?: { name: string; detail?: string };
  message?: { text: string; at: number };
  progress?: { step: number; total: number; label?: string };
  startedAt: number;
  finishedAt?: number;
  history: BotEvent[];
};

export type Session = {
  id: string;
  startedAt: number;
  bots: Record<string, Bot>;
};

export type Sessions = Record<string, Session>;

type SessionEvent = Extract<BotEvent, { type: `session.${string}` }>;
type BotOnlyEvent = Exclude<BotEvent, SessionEvent>;

function createBot(event: BotOnlyEvent): Bot {
  return {
    id: event.botId,
    role: event.botId === "main" ? "software-engineer" : "generic",
    status: "idle",
    startedAt: event.at,
    history: [],
  };
}

function updateBot(bot: Bot, event: BotOnlyEvent): Bot {
  switch (event.type) {
    case "bot.started":
      return {
        id: bot.id,
        role: event.role,
        status: "working",
        title: event.title,
        prompt: event.prompt,
        startedAt: event.at,
        history: bot.history,
      };
    case "bot.activity":
      if (event.status === "running") {
        return {
          ...bot,
          status: "working",
          currentTool: { name: event.tool, detail: event.detail },
        };
      }
      return {
        ...bot,
        status: "working",
        // Another tool may have started in the meantime: keep it
        currentTool:
          bot.currentTool?.name === event.tool ? undefined : bot.currentTool,
      };
    case "bot.message":
      return { ...bot, message: { text: event.text, at: event.at } };
    case "bot.progress":
      return {
        ...bot,
        progress: { step: event.step, total: event.total, label: event.label },
      };
    case "bot.waiting":
      return { ...bot, status: "waiting" };
    case "bot.error":
      return { ...bot, status: "error", currentTool: undefined };
    case "bot.finished":
      return {
        ...bot,
        status: "idle",
        currentTool: undefined,
        finishedAt: event.at,
      };
  }
}

/** Pure function: returns the next sessions without changing the current ones */
export function applyEvent(sessions: Sessions, event: BotEvent): Sessions {
  if (event.type === "session.ended") {
    const { [event.sessionId]: _ended, ...others } = sessions;
    return others;
  }

  // The app may open while Claude Code is already running
  const session = sessions[event.sessionId] ?? {
    id: event.sessionId,
    startedAt: event.at,
    bots: {},
  };

  if (event.type === "session.started") {
    return { ...sessions, [session.id]: session };
  }

  const bot = updateBot(session.bots[event.botId] ?? createBot(event), event);
  const history = [...bot.history, event].slice(-MAX_HISTORY);

  return {
    ...sessions,
    [session.id]: {
      ...session,
      bots: { ...session.bots, [bot.id]: { ...bot, history } },
    },
  };
}

type CrewStore = {
  sessions: Sessions;
  dispatch: (event: BotEvent) => void;
};

export const useCrewStore = create<CrewStore>()((set) => ({
  sessions: {},
  dispatch: (event) =>
    set((state) => ({ sessions: applyEvent(state.sessions, event) })),
}));