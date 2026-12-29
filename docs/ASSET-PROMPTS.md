# Flower and wrap image prompts

Use this file with Antigravity and Nano Banana 3.

## Instructions for Antigravity

1. Read each prompt in full.
2. Generate one image for each prompt. Use Nano Banana 3 in a 1:1 aspect ratio for flowers and a 2:3 aspect ratio for wraps.
3. Save every image as a PNG with a transparent background.
4. Save each file at the exact path in its prompt. Create the folder if it does not exist.
5. Keep the exact file names. Use lowercase letters and hyphens only.
6. Keep one object in each image. Do not add other flowers, vases, hands, props, text, logos, watermarks, borders, or labels.
7. Keep the full object inside the frame. Leave about 8% empty space around it.
8. Use a straight-on product view. Do not add a cast shadow outside the object. Soft natural shading on the object is good.
9. Use Nano Banana 3 background isolation or native transparency. Do not save an image with a white, grey, or colored background.
10. If a transparent PNG is not possible, do not save a flat image with a fake transparent look. Stop and report the file name.
11. Check that each saved file opens and is not blank.
12. Do not change project code, configuration, or other files.
13. Make the cutouts look like photos from one flower shop. Use soft daylight from the upper left, true-to-life colors, and crisp natural texture. Do not use illustration, 3D render, plastic texture, or heavy HDR.

## Output folders

- Flower cutouts: `public/flowers/`
- Wrap layers: `public/wraps/`

After generation, `scripts/process-assets.py` removes the studio background and converts these PNGs to small transparent WebP files. The app uses the WebP files. The original PNGs are kept outside Git in `assets-src/originals/`.

## Image style card

Add this line to the end of every prompt:

> Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

## Flower cutouts

Each flower is a transparent PNG at **1024 × 1024 px**. The flower head is the main subject. Keep the full bloom near the center. A short stem and a few leaves are welcome if they stay inside the frame.

### 1. Coral peony

Save to: `public/flowers/coral-peony.png`

Prompt:

> A single large coral-pink peony bloom in full open bloom, seen from a three-quarter top view. It has many soft layered petals with a warm apricot-pink gradient and a small golden center. Add two small green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 2. Pink rose

Save to: `public/flowers/pink-rose.png`

Prompt:

> A single vivid raspberry-pink rose in full bloom, seen from a three-quarter top view. Show tight, velvety spiraled petals with a deep pink center and lighter edges. Add two small dark green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 3. Blush rose

Save to: `public/flowers/blush-rose.png`

Prompt:

> A single pale blush-pink garden rose in full bloom, seen from a three-quarter top view. Show soft ruffled outer petals and a creamy pale pink center. Add two muted green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 4. White chrysanthemum

Save to: `public/flowers/white-chrysanthemum.png`

Prompt:

> A single large white chrysanthemum bloom with many fine layered petals and a soft pale green-yellow center, seen from a top view with a slight tilt. Add a few small green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 5. Sunflower

Save to: `public/flowers/sunflower.png`

Prompt:

> A single bright golden-yellow sunflower in full bloom, seen from a three-quarter top view. Show a dark chocolate-brown seed center and slightly overlapping golden petals. Add two small green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 6. Orange gerbera

Save to: `public/flowers/orange-gerbera.png`

Prompt:

> A single vivid orange gerbera daisy in full bloom, seen from a slight three-quarter top view. Show many long petals in warm tangerine-orange and a dark chocolate center. Add two small green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 7. Pink ranunculus

Save to: `public/flowers/pink-ranunculus.png`

Prompt:

> A single soft pink ranunculus bloom with tightly layered concentric petals and a pale green center, seen from a three-quarter top view. Add two narrow green leaves and a short green stem below the bloom. Center the flower and keep the whole bloom inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 8. Waxflower

Save to: `public/flowers/waxflower.png`

Prompt:

> A small airy sprig of waxflower with clusters of tiny white and pale pink five-petal blossoms and fine green needle leaves. Use a gentle branching shape that fills the frame from lower left to upper right. Keep the full sprig inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 9. Eucalyptus

Save to: `public/flowers/eucalyptus.png`

Prompt:

> A small sprig of eucalyptus with round silver-green leaves on slender stems. Use a gentle curve from lower center to upper right. Show five to seven leaf clusters with a soft matte surface. Keep the full sprig inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 10. Fern

Save to: `public/flowers/fern.png`

Prompt:

> A single fresh green fern frond with fine feathery leaflets and a gentle arch from lower left to upper right. Keep the full frond inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp natural texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

## Wrap layers

Each wrap has two layers. The app places the back layer behind the flowers and the front layer in front of the stems. Use **1024 × 1536 px** transparent PNGs with a 2:3 aspect ratio. Use the same camera angle, width, and canvas position for the front and back of one wrap. The front layer must cover the lower part of the bouquet. The back layer shows only the paper behind the flowers.

### 11. Blush wrap back

Save to: `public/wraps/blush-back.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: only the back sheet of an open hand-tied wrap made from dusty blush-pink matte paper. Show two angular folded paper corners at the top and a few soft creases. The paper forms a narrow cone shape that is wider at the top and narrows toward the bottom. Do not show a ribbon. Do not show flowers, stems, or leaves. Keep the top area above the paper fully transparent. Center the paper in the canvas and keep the whole shape inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 12. Blush wrap front

Save to: `public/wraps/blush-front.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: the front of an open hand-tied bouquet wrap made from dusty blush-pink matte paper. Show the front paper cone with softly angular folded top edges and a tidy satin ribbon in a deeper dusty-rose color tied in a bow at the lower center. The paper shape is wide at the upper edge and narrows toward the bottom. Do not show flowers, stems, or leaves. Keep the area above the front paper edge fully transparent. Use the same centered width and camera angle as a matching wrap back layer. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 13. Kraft wrap back

Save to: `public/wraps/kraft-back.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: only the back sheet of an open hand-tied wrap made from warm natural kraft-brown paper. Show two angular folded paper corners at the top and a few soft creases. The paper forms a narrow cone shape that is wider at the top and narrows toward the bottom. Do not show a ribbon. Do not show flowers, stems, or leaves. Keep the top area above the paper fully transparent. Center the paper in the canvas and keep the whole shape inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 14. Kraft wrap front

Save to: `public/wraps/kraft-front.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: the front of an open hand-tied bouquet wrap made from warm natural kraft-brown paper. Show the front paper cone with softly angular folded top edges and natural jute twine tied in a simple bow at the lower center. The paper shape is wide at the upper edge and narrows toward the bottom. Do not show flowers, stems, or leaves. Keep the area above the front paper edge fully transparent. Use the same centered width and camera angle as a matching wrap back layer. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 15. Sage wrap back

Save to: `public/wraps/sage-back.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: only the back sheet of an open hand-tied wrap made from soft sage-green matte paper. Show two angular folded paper corners at the top and a few soft creases. The paper forms a narrow cone shape that is wider at the top and narrows toward the bottom. Do not show a ribbon. Do not show flowers, stems, or leaves. Keep the top area above the paper fully transparent. Center the paper in the canvas and keep the whole shape inside the frame. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

### 16. Sage wrap front

Save to: `public/wraps/sage-front.png`

Prompt:

> A single paper bouquet wrap layer seen from the front: the front of an open hand-tied bouquet wrap made from soft sage-green matte paper. Show the front paper cone with softly angular folded top edges and a cream satin ribbon tied in a bow at the lower center. The paper shape is wide at the upper edge and narrows toward the bottom. Do not show flowers, stems, or leaves. Keep the area above the front paper edge fully transparent. Use the same centered width and camera angle as a matching wrap back layer. Photorealistic florist product photography, soft diffused daylight from the upper left, true-to-life colors, crisp paper texture, clean high-resolution cutout, transparent background, one object only, no props, no text, no watermark.

## File checklist

- [ ] `public/flowers/coral-peony.png`
- [ ] `public/flowers/pink-rose.png`
- [ ] `public/flowers/blush-rose.png`
- [ ] `public/flowers/white-chrysanthemum.png`
- [ ] `public/flowers/sunflower.png`
- [ ] `public/flowers/orange-gerbera.png`
- [ ] `public/flowers/pink-ranunculus.png`
- [ ] `public/flowers/waxflower.png`
- [ ] `public/flowers/eucalyptus.png`
- [ ] `public/flowers/fern.png`
- [ ] `public/wraps/blush-back.png`
- [ ] `public/wraps/blush-front.png`
- [ ] `public/wraps/kraft-back.png`
- [ ] `public/wraps/kraft-front.png`
- [ ] `public/wraps/sage-back.png`
- [ ] `public/wraps/sage-front.png`
