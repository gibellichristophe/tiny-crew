type SessionEventBase = {
  sessionId: string;
  /** Unix timestamp in milliseconds */
  at: number;
};

type BotEventBase = SessionEventBase & {
  /** "main" for the main agent, otherwise the subagent id */
  botId: string;
};

export type SessionStarted = SessionEventBase & { type: "session.started" };

export type SessionEnded = SessionEventBase & { type: "session.ended" };

export type BotStarted = BotEventBase & {
  type: "bot.started";
  role: string;
  title?: string;
  prompt?: string;
};

export type BotActivity = BotEventBase & {
  type: "bot.activity";
  status: "running" | "done";
  tool: string;
  /** File, command or any short text describing the action */
  detail?: string;
};

export type BotMessage = BotEventBase & {
  type: "bot.message";
  text: string;
};

export type BotProgress = BotEventBase & {
  type: "bot.progress";
  step: number;
  total: number;
  label?: string;
};

export type BotWaiting = BotEventBase & {
  type: "bot.waiting";
  reason?: string;
};

export type BotFinished = BotEventBase & {
  type: "bot.finished";
  summary?: string;
};

export type BotError = BotEventBase & {
  type: "bot.error";
  message: string;
};

export type BotEvent =
  | SessionStarted
  | SessionEnded
  | BotStarted
  | BotActivity
  | BotMessage
  | BotProgress
  | BotWaiting
  | BotFinished
  | BotError;