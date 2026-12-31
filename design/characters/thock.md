# Thock

![Model sheet](thock-sheet.png)

Reference: [his portrait still](reference/thock-profile-still.jpg) from the character card
(Adrian's keyboard portfolio). Code: `src/scene/thock.ts`. Sheet: `npm run design:thock`
(dev-only page `/dev/thock`).

## Who he is

The playable character of Adrian's keyboard portfolio, now the mascot of this
site. A small ink-blue creature who wears the keyboard's missing **Esc keycap**
as a helmet (on his own keyboard, the Esc key is a bare red switch because he is
wearing it). His name is keyboard slang for the deep sound a key makes when it
bottoms out. Red mitts and boots match the red switch stem. He's original, not
based on an existing character.

Here he greets the visitor from the headline, jumps down to the laptop and keeps
it company through the walkthrough. Further down, in Visuals, he is the whole cast of the demo film,
where something can stand on his helmet (`thock.crown()` says where its top is), and the
model in both pairs of pictures to compare, once as a mesh.

## Build (his units: soles at 0, helmet top ≈ 0.535)

| Part | Shape | Size and place | Colour (`color.thock`) |
| --- | --- | --- | --- |
| Body | sphere, scaled (1, 1.1, 1) | r 0.2, centre y 0.24 | body #262f52, soft vinyl (clearcoat 0.4, faint blue sheen) |
| Helmet | Esc keycap: rounded rectangle tapering to a soft flat top | top 0.27 × 0.27, base ≈ 0.40, height 0.17, at y 0.36, z −0.012, tipped back 0.1 rad | signal #ff4d2e, keycap plastic (roughness 0.5) |
| Legend (top) | "ESC", white, Host Grotesk 800, **about half as wide as the top** (0.13 of 0.27), centred, as on a real key | shows when the top faces the camera: at the laptop, from above | white 95% |
| Legend (front) | "ESC", 0.09 wide, printed on the front edge | shows when he is seen face on: on the headline, in the film | white 95% |
| Eyes | flattened white ovals | r 0.063, scaled (1, 1.14, 0.5), at x ±0.083, y 0.262, z 0.166 | white, faint glow |
| Pupils | dark discs riding on the whites | r 0.031; travel ±0.024 | pupil #0c1122, glossy |
| Catchlights | two per pupil: big up-left, small down-right | r 0.0082 and 0.0042 | white |
| Smile | open "D", pink with a darker rim, a decal on the body | 0.112 × 0.056, top edge at y 0.199 | mouth #ff9fb5, lip #d9587a |
| Surprised mouth | small "o" | r 0.03 at y 0.172 | mouth |
| Mitts | floating spheres (no arms) | r 0.054 at x ±0.26, y 0.2 | signal |
| Boots | ellipsoids | r 0.07 scaled (1, 0.62, 1.42) at x ±0.095, y 0.043 | signal |

Box: **0.63 wide × 0.535 tall** (mitt to mitt, soles to helmet). The landing slot
uses this aspect (1.1774).

## Expressions and poses

| Pose | Body | Mitts | Face |
| --- | --- | --- | --- |
| Rest | gentle breathing squash | at his sides | smile, blinks every 1.8–4.6 s |
| Wave | – | right mitt up, wiggling | bigger smile, eyes narrow a touch |
| Cheer | bouncy, with a hop | both up | big smile, happy squint; when tapped or clicked |
| Crouch | squashed 0.32 | low | eyes narrow, smile shrinks |
| Launch | stretched 0.22 | up beside the helmet | eyes wide, "o" |
| Cartwheel | tucked | in front | "o" |
| Fall | stretched 0.1 | up, flailing | wide eyes looking down, "o" |
| Land | squash 0.4, springs back | out to the sides | smile returns |
| Hop | crouch, 0.07 up, kick on landing | lifted | wide eyes in the air |
| Reach | leans in 0.06 | near mitt toward the target | – |
| Puzzled | – | at his sides | the smile goes, a small flat "o"; `thock.puzzled` (only in the demo film) |

The cap carries **one legend at a time**. The two swap as the helmet's top comes into view
(`fadeLegends()`: it faces the camera by 0.1 → 0.18, where 0 is edge on and 1 face on; the headline
stays under 0.07, the laptop is at 0.23). The word's size is set by its **width**, never by a font
size: until 1.3.0 the top one was drawn 20% wider than its own texture, so it filled the key edge
to edge and lost the back of its E, with the front print showing underneath.

## Keep him Thock

- Silhouette: round body, keycap helmet slightly wider than the body's top,
  floating mitts, oval boots. No arms, legs, nose or ears.
- Colours only from `color.thock`. The red must read as #ff4d2e, not salmon:
  if lighting changes, check his red against the portrait still.
- The face is the portrait still's: near-black pupils with two catchlights, the
  open pink smile. In the keyboard game he has navy pupils and no smile; that's
  the game's low-detail version.
- He never covers text a visitor needs to read, or the laptop's display.
- His face on lime is the site's icon (`npm run brand`); keep the crop tight enough
  that eyes, helmet and smile still read at 16 px.
- Any change to his model, colours or poses: update this file, re-run
  `npm run design:thock` and `npm run posters`, and recapture the frames he
  appears in (landing, jump, workspace, chapters).
