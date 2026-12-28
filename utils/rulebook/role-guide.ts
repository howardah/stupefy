import type { Role } from "../types";
import { MAX_PLAYERS, MIN_PLAYERS } from "../room-limits";
import dealRoles from "../roles";

export interface RoleGuide {
  /** Path under `/images/stupefy/`, without the extension. */
  art: string;
  goal: string;
  name: string;
  role: Role;
}

export const ROLE_GUIDE: RoleGuide[] = [
  {
    art: "minister_of_magic",
    goal: "Stay alive until every Death Eater and Werewolf is dead. Everyone knows who you are, so you get one extra life point and take the first turn.",
    name: "Minister of Magic",
    role: "minister",
  },
  {
    art: "auror_1",
    goal: "Protect the Minister. You win when the Minister wins, even if you have died.",
    name: "Auror",
    role: "auror",
  },
  {
    art: "death_eater_1",
    goal: "Kill the Minister. You win when the Minister dies, even if you died first.",
    name: "Death Eater",
    role: "death eater",
  },
  {
    art: "werewolf",
    goal: "Work alone and be the last player alive. If the Minister dies while anyone else is left, the Death Eaters win.",
    name: "Werewolf",
    role: "werewolf",
  },
];

/** How many of each role are dealt, for every possible number of players. */
export const ROLE_COUNTS = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, index) => {
  const players = MIN_PLAYERS + index;
  const dealt = dealRoles(players);
  return {
    counts: ROLE_GUIDE.map(({ role }) => dealt.filter((entry) => entry === role).length),
    players,
  };
});
