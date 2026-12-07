# Moonlight Derby — 5v5 Tactical Soccer

[![bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/gshop0164-commits/soccer-moonlight-derby/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/gshop0164-commits/soccer-moonlight-derby/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 5v5 tactical soccer game played in the browser from static files —
no network needed. Moonlight Violet host Lime Lightning in a two-minute derby
under a full moon, with real set pieces and formations you can switch mid-match.

## How to play

- **WASD / arrow keys** — move the highlighted player (control auto-switches to
  the teammate nearest the ball)
- **Space** — shoot at goal, aimed with the mouse
- **X** — pass to the best teammate in the mouse's direction
- **Click** — pass toward the mouse
- **Shift** — sprint (drains stamina, shown above the controlled player)
- **1 / 2 / 3** — switch formation: defensive, balanced, attacking (shown on
  the scoreboard)
- **Enter** — kick off · **R** — restart after full time

## Set pieces

Out of bounds is real here, not a bounce: a ball over the touchline is a
throw-in for the other team, a ball over the goal line off a defender is a
corner (press X to cross it into the box), and a ball over the goal line off
an attacker is a goal kick. Corners, throw-ins, and goal kicks all play out
from the spot with the taker standing over the ball.

## What is inside

- A moonlit pitch: full moon, stars, silver wash over the grass, corner arcs,
  marked boxes, netted goals, and stands full of fans
- Real match flow: kickoff, goals with a celebration banner and confetti,
  a 2:00 clock, and a full-time screen with the final score
- Team AI: goalkeepers hold their line and rush loose balls, lines shift with
  your formation, forwards push up when their team has it
- Ball physics: rolling friction, rising shots that arc and land, goal-net
  containment, and defender steals on slow balls
- Synthesised WebAudio sounds: kicks, passes, whistles, and crowd swells

## Play it

Serve `game/` with any static server and open `game/index.html`.
Screenshots live in `screenshots/`.
