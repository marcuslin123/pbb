# Jujutsu Kaisen · Midnight Veil

[Play Midnight Veil](https://marcuslin123.github.io/pbb/midnight/) or [open the original Duskbound](https://marcuslin123.github.io/pbb/duskbound/). This is an unofficial, single-player fan RPG with an original story. It includes spoilers and character forms from later arcs. Character references come from the supplied group illustration and the [official character directory](https://jujutsukaisen.jp/character/). Techniques, costs, effects and progression are adapted for turn-based play.

## First mission

Choose Yuji, Megumi or Nobara. Walk with WASD, arrow keys or the touch pad. Follow the gold trail to Ijichi and press E or tap Talk beside him. Take the assignment and walk east across the bridge into Sakura Pass. Interview Shoko on the northern fork and continue east to the Training Yard. Enter the glowing torii to free Maki. The open stone ring with crossed swords hosts optional duels.

The world map in Menu (M or Escape) shows the 17 districts and 16 walking routes. Each route has a witness on one fork and a one-time supply case on the other. Eight illustrated route environments recur with reversed layouts. Walk west to revisit places. Story markers and the journal provide directions only.

Strike builds two momentum. Each fighter has two moves that spend two or four momentum. To combine Hairpin with Resonance, build momentum first, then use a medkit between them to keep the mark. Effects and damage values are game rules. NPC support roles are listed in the archive.

## Recruitment and exploration

Defeat mission bosses to recruit their echoes. Press E or tap Optional patrol in violet grass to seek other echoes. Walking through grass alone is safe. Lower their HP, then spend a binding vow to recruit. The clinic restores health and vows. Manage the six-person squad and reserves in Menu. The archive contains 59 combat entries and 13 support entries, including alternate versions. DUEL offers single and partner battles. Explore tunnels behind DUEL in three different districts for an additional ending.

## Storage and hosting

Progress saves after moves and battle turns to the current browser. Export a JSON file from Menu before changing device or clearing storage. Load Save can import it or recover the previous autosave. Hardcore defeat deletes the current campaign and backup. The original game uses its own save key.

Static site. Serve locally with `python3 -m http.server 8080`. The browser loads the 8-column sprite atlas in jjk/atlas.png. Cast and technique order in cast.js matches jjk/roster.json. The arena stays on screen during move selection and counterattacks. The game uses canvas animation with the additional sprite sheets and environments in fx/. Jersey 10 is bundled under the SIL Open Font License in OFL.txt.

## Animation controls

Open Menu → Archive and select any fighter to preview either technique without spending momentum. Skip with Space, Enter, Escape or the on-screen button. Title → Settings cycles between Full, Fast and Off. System reduced motion disables automatic cut-ins. Five characters have dedicated directional movement art, and the other fighters use a shared step cycle with their own sprites. All 59 combat entries have illustrated attack poses.
