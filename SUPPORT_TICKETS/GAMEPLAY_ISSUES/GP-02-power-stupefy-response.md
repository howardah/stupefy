# GP-02: Let Players Respond to Fenrir's and Dobby's Stupefy

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                    | Problem                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------- |
| `utils/gameplay/rules/popup-handler.ts` | The action switch has no case for the power variants (lines 347-389)             |
| `utils/gameplay/rules/actions.ts`       | `startStupefy` and `startFreeStupefy` leave the power name in `turnCycle.action` |

Targets of these powers cannot take the hit or block, so the game freezes.

---

## Current situation

- Reproduced for `fenrir_stupefy`, `dobby_stupefy` and `dobby_punish_stupefy`: "Take a hit" returns `handled: false`, health is unchanged and the phase stays `attack`.

## Proposed fix

- Set `turnCycle.action = "stupefy"` in both start functions, once the attack begins.
- Check that this keeps Draco's power working, since it depends on the damage source being `stupefy`.

---

## Acceptance criteria

- [x] Tests cover taking a hit and blocking for all three actions.
- [x] The turn returns to `initial` afterwards.

## Issue Status

Closed
