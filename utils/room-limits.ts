/** Shared by the server, which enforces these, and the pages, which explain them. */

/** The rules only define roles for this many players. */
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 9;

export const MAX_ROOM_NAME_LENGTH = 40;
export const MAX_PLAYER_NAME_LENGTH = 24;
export const MAX_PASSWORD_LENGTH = 100;
export const MAX_CHAT_LENGTH = 300;
/** Older messages are dropped, so a long wait cannot grow the stored room without end. */
export const MAX_CHAT_MESSAGES = 100;
