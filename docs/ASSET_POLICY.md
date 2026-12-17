# Ironhold Asset And Texture Policy

This policy covers visual assets, textures, generated bitmaps, audio files, and any future non-code resources.

## Goals

- Improve model readability and material richness without losing Ironhold's low-poly procedural identity.
- Keep Firebase deployment straightforward and predictable.
- Keep performance stable on desktop during Exploration, Crownford traversal, and arena waves.
- Avoid licensing uncertainty.

## Preferred Asset Order

1. **Procedural textures in code**
   - Best for terrain, simple noise, cloth weave, dirt, grass, stylized stone, UI fills, and generated biome variation.
   - Use `CanvasTexture` or equivalent generated textures when the texture can stay compact and stylized.

2. **Generated bitmap textures**
   - Best for custom stylized materials: Crownford banners, arena stone, dragon scales, spider carapace, wizard robe fabric, shield crests, signs, icons, and quest markers.
   - Generated assets should still be optimized before commit.

3. **External free texture sources**
   - Use only when they provide a clear quality gain over procedural generation.
   - Prefer CC0/public-domain assets.
   - Avoid GPL, CC-BY-SA, or unclear licenses for game assets unless the tradeoff is deliberately approved.
   - CC-BY assets are allowed only if attribution is tracked and the asset is worth the maintenance cost.

## Candidate External Sources

- Poly Haven (`https://polyhaven.com/`): good candidate for CC0 PBR materials.
- ambientCG (`https://ambientcg.com/`): good candidate for CC0 PBR materials.
- OpenGameArt (`https://opengameart.org/`): useful, but every asset must be checked individually because licenses vary.

## File And Performance Budgets

- Prefer small, stylized textures over high-resolution realism.
- Start with diffuse/albedo only unless normal/roughness maps are visibly worth the cost.
- Keep most material textures at `256x256` or `512x512`.
- Use `1024x1024` only for highly visible shared atlases.
- Prefer texture atlases for related props over many individual files.
- Reuse materials aggressively across repeated houses, NPCs, enemies, rocks, trees, and city structures.
- Avoid large displacement maps and high-resolution PBR stacks in the browser build.

## Repo Rules

- Store committed image assets under `assets/textures/` or `assets/audio/` when those directories exist.
- Record non-generated external assets in an asset manifest before shipping.
- The manifest should include source URL, author if applicable, license, download date, modified status, and attribution text when required.
- Generated assets should identify the generation workflow or prompt summary when useful.
- Firebase Hosting may publish optimized assets, but planning docs and raw source references remain excluded.

## Implementation Guidance

- Texture model cleanup should happen after scale/proportion fixes, so the texture work supports the final silhouettes.
- Crownford should get the first focused material pass: stone, roof tile, banners, timber, road, arena sand, and church/castle accents.
- Characters should get small detail textures only where they improve recognition: robes, armor panels, shields, capes, barbarian paint, spider markings, and dragon scales.
- Texture changes require a performance note in the final summary.

## Acceptance

- The texture improves readability or atmosphere from the default third-person camera.
- The asset license is known and compatible.
- File size and GPU cost are intentional.
- No texture causes obvious tiling, shimmering, muddy color, or broken UV/projection on the model.
- The game still loads quickly from Firebase and remains smooth during Crownford traversal and arena waves.

## Dialogue audio

The [voice clips](../assets/audio/) use original Ironhold scripts rendered locally with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) via kokoro-js 1.2.1. Each speaker has a voice and pace. The clips use 24 kHz mono MP3 at 48 kbps, normalized to −17 LUFS. The offline build includes the recordings. The game decodes up to six recent lines and runs no speech model.

## Suncrest

Ironhold uses an alpine woodcut style. Deep blue contours separate figures from terrain. Gold sunbursts mark allies, landmarks and interactable objects. Keep important silhouettes readable in both rendering modes.

| CSS artwork | Size | Use |
| --- | --- | --- |
| [Suncrest](../assets/textures/suncrest.jpg) | 1672 × 941, 739 KiB | Title landscape |
| [Four heroes](../assets/textures/four-heroes.jpg) | 880 × 880, 519 KiB | Portrait atlas for selection and the HUD |

Both images are original OpenAI ImageGen outputs, converted to JPEG with macOS `sips`. The portraits use the title image as a style reference. The game generates all 3D models, surface patterns, sky, music, ambience and effects locally. See [rendering costs](PERFORMANCE.md) and the [Three.js license](../src/vendor/three-LICENSE.txt).

<details>
<summary>Title prompt</summary>

Original premium full-bleed European fantasy alpine woodcut panorama in landscape 16:9 for Ironhold, a 3D adventure game. No lettering, logos, borders or interface. Style of hand cut linocut printed in six rich inks on warm vellum, sophisticated layered screen print and medieval illuminated manuscript, majestic interlocking shapes, commanding editorial composition, hard graphic shadows, bold carved navy blue contours and rhythmic fine ivory hatch marks in the rock and pine needles. Very intentional restricted palette of nocturne navy ink, dark forest teal, muted turquoise, warm parchment cream, glowing saffron sun, and a brilliant vermilion accent. On the right at x=79%, a single commanding ORIGINAL knight seen from behind in sculpted slate-blue plate with a crested helm, a striking vermilion cape with an antique gold eight ray sun embroidered on the back billowing to the right. Visible from head to boots, head at 35% height and boots at 86%. The knight looks out across a river into the distance where an ivory medieval citadel of clustered pinnacles, banners, terraces, golden rooftops, stone arch bridge stands proudly at x=61% just below the skyline. A radiant round saffron disk with long thin cut rays behind the citadel, pale sawtooth mountain peaks in the distance, gilded clouds and silhouettes of birds, distant conifer-covered ridges, a milky winding river. Dark navy pine branches and stylized fir needles framing the scene. Reserve entire left 38% of picture as quiet dark navy-blue negative space made of tone-on-tone midnight pine shadows for future title. Let luminous sunlight and the main subjects live on the RIGHT. Striking, calm, storybook, tactile, iconic. Avoid realism, modern digital gradients, gloss, text, buildings on left, any type or symbols outside cloak.

</details>

<details>
<summary>Portrait prompt</summary>

Generate ONE SQUARE texture atlas of FOUR distinct hero portraits, four equal square panels arranged as an EXACT 2x2 GRID. Strict 50% by 50% quadrant boundaries, NO gutters, NO framing strokes, NO margins, ABSOLUTELY NO LETTERING OR TEXT. Artwork extends edge to edge. Match the handcrafted alpine linocut woodblock style of the reference, premium illuminated manuscript game art with indigo ink outlines, stippled and carved ivory hatch marks, bold graphic color blocking. Each quadrant is a different bold close up bust portrait from chest upwards, centered face at center of its own square, distinctive entire hat or plume silhouetted and not cropped. Every head has a large flat parchment or pale amber sun disc behind it, subtle radiating gold lines and small stars reaching to the panel edges. Richly detailed eyes, unique, classic storybook personalities, readable iconic silhouettes, very intentional composition. Four equally large heads. Upper LEFT portrait: the heroic knight turned three-quarter toward viewer facing slightly right with entire face hidden by closed slate blue great helm, black shadowed T visor, gold nose ridge, flowing vermilion red helm plume and scarlet cloak with golden eight-ray sun clasp, on dark red field. Upper RIGHT portrait: a wise old bronze tan wizard with white brows, pointed white beard and moustache, large crooked indigo wizard hat with wide gold band and aquamarine diamond jewel, midnight blue mantle on indigo field. Lower LEFT portrait: a determined young tawny woman ranger with auburn side locks under a deep pine green pointed hood with sage piping and a single russet feather, dark green cloak on evergreen field. Lower RIGHT portrait: a noble dark brown skinned man sentinel with neat pointed black goatee, gold-trimmed blue steel brimmed kettle helm, ochre yellow scarf and gold pauldrons on warm ochre field. Cohesive original character art. No text, weapons, frames, labels or scenery.

</details>
