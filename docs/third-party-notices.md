# Third-party notices

## Repository licence audit — November 2026

The following repositories were checked before the game-platform expansion. MIT-licensed projects are eligible for carefully scoped reuse with their copyright and licence notice preserved; their dependencies and assets still require a separate review before import.

| Repository | Licence status | Decision |
| --- | --- | --- |
| mashukui/web-games | MIT | Eligible for individual game modules after asset/dependency review. |
| assishmoncs/battlebox | MIT | Eligible as an architectural reference; no code imported yet. |
| aakashkcx/eight-ball | MIT | Eligible; archived, so only selected maintained code may be reviewed. |
| henshmi/Classic-Pool-Game | MIT | Eligible as the pool physics reference. |
| LCmaster/minigolf | MIT | Eligible; existing Mini Golf remains separately attributed below. |
| raulr/darts | MIT | Eligible after removing/replacing Pixi-specific presentation. |
| hassanhaseen/ArcheryGame | MIT | Eligible after GSAP/dependency review. |
| caleb531/connect-four | MIT | Rules and interaction reference for the complete in-app Connect Four implementation. |
| abhaypratapdev/Chess-JS | MIT | Eligible after chess.js dependency review. |
| enricolucia/pong | MIT | Eligible after modernising its legacy Socket.IO stack. |
| einaregilsson/cards.js | MIT | Eligible for card presentation, with notice retained if bundled. |
| celaldrg/dots-and-boxes | Repository unavailable | Not reused. |
| bryanygan/crazy8s | No licence found | Not reused. |
| mchen1820/Knockout, Marlo-Ong/word-hunt-recreated, adrian-thumbtack/filler-game, snigdhasaha7/crazy8ball | No reusable licence found | The app owner reports direct permission to adapt mechanics; see the declaration below. |

## Direct-permission declaration

The app owner has stated that they have direct permission to adapt the mechanics
from the four repositories listed above. That permission statement is recorded
here for project governance; it is not an independent verification of authorship
or a repository licence. Any adaptation remains server-authoritative and keeps
the original project attribution below. Third-party artwork, GamePigeon marks,
and external service credentials are not imported.

Connect Four is a complete, server-validated implementation in this repository, not an embedded external application. It supports private-DM invitations, persisted turn state, rematches, and cross-device resume through the existing match backend.

## Game mechanic references

The Knockout, Crazy 8 Ball, Word Hunt, and Filler repositories named in the
product request were reviewed only as gameplay references. Their repositories
did not expose a reusable licence for their source or artwork at the time of
integration. This project therefore contains clean-room browser/server
implementations and does not include their code, assets, branding, or
dependencies.

- https://github.com/mchen1820/Knockout
- https://github.com/snigdhasaha7/crazy8ball
- https://github.com/Marlo-Ong/word-hunt-recreated
- https://github.com/adrian-thumbtack/filler-game

## 2D-mini-golf browser multiplayer port

The Mini Golf game is a browser multiplayer port of [xFrednet/2D-mini-golf](https://github.com/xFrednet/2D-mini-golf). It retains the reference project's five level object layouts, hold-and-release control model, stepped collision approach, and sine/circular moving obstacle patterns. The JavaScript networking, authoritative turn system, match persistence, responsive SVG renderer, player scoring, and UI integration are additions for this app.

MIT License

Copyright (c) 2020 xFrednet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
