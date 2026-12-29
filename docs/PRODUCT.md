# Product

Checked against the code on 2026-12-24.

Folio is for people who need a small calculator while browsing and want to
reuse recent results. The primary interaction is a keyboard or keypad
calculation followed by a glance at the paper tape.

Priorities in order

1. Preserve predictable arithmetic and the current calculation. Operations
   execute left to right. `2 + 3 × 4 =` yields 20. JavaScript numbers are
   rounded to 14 significant digits. Addition and subtraction apply
   percentages to the left operand.
2. Keep calculations private, offline and limited to the browser session.
3. Make opening, copying, recalling and detaching fast and keyboard friendly.
4. Offer visual variety while keeping controls recognizable and results legible.

If an illustration competes with the digits, simplify the illustration.
Scientific notation entry, exact financial arithmetic, cloud synchronization,
accounts, analytics and permanent calculation history are outside current scope.

## Project profile

- Tier provisionally T2, pending owner confirmation. Folio is distributed as a
  public Chrome extension for ordinary calculations with recoverable mistakes.
  It provides no accounts, privileged host access, or exact financial arithmetic.
- Intended audience is people who need a small calculator while browsing.
  Confirm the actual audience and expected adoption with the owner.
- Expected scale is unknown. Every instance works locally in its browser
  profile. There is no shared service or concurrency target.
- Critical journeys are calculating and copying a result, recalling and
  clearing tape entries, and locking a theme and moving between the popup
  and detached window.
- Supported UI language is English. Target Chrome versions, platforms, and
  accessibility evidence are tracked with release verification.
- Calculations can contain sensitive numbers. Do not copy real values into
  a bug report or test fixture. The owner approves publication.

## Invariants and tests

| Invariant | Required evidence |
| --- | --- |
| Operations execute left to right with 14-significant-digit results, including the documented percentage behavior | `check`, tests named `2+3×4= → 20`, `1÷3= → 0.33333333333333`, and `200+10%= → 220` |
| The tape orders successful results newest first, retains active state across reopening and detach, and clears only after confirmation | `browser`, `keyboard, tape, theme persistence and detached window use real extension APIs` |
| Closing the browser ends the calculation tape and preserves a locked theme | `browser`, `browser restart clears the tape and preserves the locked theme` |
| A failed read cannot overwrite the saved tape or prevent new calculations | `browser`, `storage read errors leave the saved tape intact and keep the keypad usable` |
| The shipped extension requests storage only and loads its resources locally | `check`, `manifest stays offline and requests storage only` and `shipped assets have local references and no remote code or networking` |
| The release archives the intended runtime files, including the license, with stable bytes for identical inputs | `check`, `all runtime files are tracked, and only intended assets ship` and `release ZIP round-trips and is identical across time zones` |
