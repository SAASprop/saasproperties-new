/**
 * The photograph, short title and one-line tagline behind each amenity card.
 *
 * Sanity holds only the amenity's name, so this file supplies the rest. Every
 * picture is a SAAS render: either one of the projects' own gallery images
 * (by Sanity ref), or a crop from a project brochure saved under
 * public/amenities/. Nothing here is stock photography.
 *
 * How a card's picture is chosen:
 *   1. The first rule whose pattern matches the amenity's name wins.
 *   2. Among that rule's candidates, a picture of the same property is used
 *      first, then any other, skipping pictures already used on the page.
 *   3. "@exterior" stands for the property's own exterior renders; with none,
 *      the section's backdrop is used.
 *
 * To change a card's picture, reorder or add candidates below. A picture only
 * goes on the property it belongs to, or is borrowed when that property has no
 * render of the space.
 */
import { imageUrl } from "./cms/sanity";
import { splitMarkers } from "./stega";

interface Pic {
  /** The property the render belongs to, by slug. */
  from: string;
  /** A Sanity image ref, or a file under public/. */
  ref?: string;
  file?: string;
  alt: string;
  /** CSS object-position, when the subject is off-centre. */
  focus?: string;
}

const PICS = {
  // One Reem Island
  "ori-gym": { from: "one-reem-island", ref: "image-ca296446de7c7fb619aa3c7de89a206827728b68-1920x1280-jpg", alt: "One Reem Island gym" },
  "ori-lobby": { from: "one-reem-island", ref: "image-a9b42c1d65860cf84703e53da2d77811d6714987-1280x853-jpg", alt: "One Reem Island lobby lounge" },
  "ori-beach": { from: "one-reem-island", file: "amenities/beach.webp", alt: "Beachfront loungers below One Reem Island" },
  // Reem Eight
  "r8-parking": { from: "reem-eight", ref: "image-c4e00f89d957258fce99cbf432460251bc0ec7ee-1920x1152-jpg", alt: "Residents' parking" },
  "r8-pool": { from: "reem-eight", ref: "image-98df3194eeb2209486b3851c71fa021731ae4aec-1920x1080-jpg", alt: "Reem Eight infinity pool" },
  "r8-gym": { from: "reem-eight", ref: "image-2f458a90f6d8fe7e20b8eda083fe55de4a2b04b5-1920x1080-jpg", alt: "Reem Eight gym" },
  "r8-lobby": { from: "reem-eight", ref: "image-776c64798318a490296f220700b992fe88202a99-1920x1440-jpg", alt: "Reem Eight lobby" },
  // Reem Eleven
  "r11-pool": { from: "reem-eleven", ref: "image-1f80f9fec057cde401f56fa70f3f18dce54b6209-1366x768-png", alt: "Reem Eleven rooftop infinity pool" },
  "r11-deck": { from: "reem-eleven", ref: "image-e594db6d643ee670442f8e357b0562472f185a52-1920x1200-jpg", alt: "Reem Eleven pool deck" },
  "r11-exterior": { from: "reem-eleven", ref: "image-c5f16774511accd971356a37df14b488a567e0aa-1920x1080-jpg", alt: "Reem Eleven at dusk" },
  "r11-gym": { from: "reem-eleven", ref: "image-1662ad5c13a28db92ae7f6dadef65cf6254fbee5-1920x1080-jpg", alt: "Reem Eleven gym" },
  "r11-spa": { from: "reem-eleven", ref: "image-7fcb22e01400ed8eb2e35afb3496d6fc1d78f3be-1920x1200-jpg", alt: "Reem Eleven spa lounge" },
  "r11-reception": { from: "reem-eleven", ref: "image-a6740784db5f6be34a2feb9a72399556aa05c2d3-1920x1200-jpg", alt: "Reem Eleven reception" },
  "r11-cinema": { from: "reem-eleven", ref: "image-ce6d879cc4082880c40a91dba9ad7594d2a8c88a-1920x1080-jpg", alt: "Reem Eleven private cinema" },
  "r11-terrace": { from: "reem-eleven", ref: "image-5e70b0c3d2ebc07e9555f6bed1193f13db1ddd9e-1920x1080-jpg", alt: "Reem Eleven rooftop terrace" },
  "r11-kids": { from: "reem-eleven", ref: "image-b3636322c708024e1f32df89bf51367e4113aaf3-1920x1200-jpg", alt: "Reem Eleven children's play area" },
  "r11-living": { from: "reem-eleven", ref: "image-f693d941ac43ed2aa49ac11e546cf30ce27a339e-1920x1200-jpg", alt: "Reem Eleven living room" },
  "r11-bbq": { from: "reem-eleven", file: "amenities/bbq.webp", alt: "Reem Eleven rooftop terrace lounge" },
  "r11-meeting": { from: "reem-eleven", file: "amenities/meeting.webp", alt: "Reem Eleven private meeting room" },
  "r11-elevator": { from: "reem-eleven", file: "amenities/elevator.webp", alt: "Private elevator doors" },
  // Reem Five
  "r5-yoga": { from: "reem-five", ref: "image-11afa75a21628021dc1ada888740ba8a57afeeb0-4480x6720-jpg", alt: "Yoga on a Reem Five terrace" },
  "r5-pool": { from: "reem-five", ref: "image-4daedb0f7068e4bd8f3253d631526825f36c87dd-1200x800-jpg", alt: "Reem Five rooftop pool" },
  "r5-pool-detail": { from: "reem-five", ref: "image-3ed92ccdc6563968e7981cff9278abf0de600c48-4480x6720-jpg", alt: "Reem Five poolside" },
  "r5-sauna": { from: "reem-five", ref: "image-230d3f634708db92bcd6194fb62df66e346d5d6c-6720x4480-jpg", alt: "Reem Five sauna" },
  // Reem Nine (brochure)
  "r9-cinema": { from: "reem-nine", file: "amenities/cinema-family.webp", alt: "Family in the Reem Nine home cinema" },
  "r9-padel": { from: "reem-nine", file: "amenities/padel.webp", alt: "Padel court" },
  "r9-gym": { from: "reem-nine", file: "amenities/gym-r9.webp", alt: "Reem Nine gymnasium" },
  "r9-sauna": { from: "reem-nine", file: "amenities/sauna.webp", alt: "Reem Nine sauna" },
  // SAAS Heights
  "sh-exterior-1": { from: "saas-heights", ref: "image-2c978704ed7345e849fb5d8f353b118321b954b5-5000x3335-jpg", alt: "SAAS Heights" },
  "sh-exterior-2": { from: "saas-heights", ref: "image-4e0621c25288c360ae186b9db4a3b77eeae02802-5230x6123-jpg", alt: "SAAS Heights facade" },
  "sh-exterior-3": { from: "saas-heights", ref: "image-3840d2f5798c4e1d1ba8e4d491315d11b284ec32-4350x5436-jpg", alt: "SAAS Heights tower" },
  "sh-pool": { from: "saas-heights", ref: "image-f669e7fed08d7c02edf0a90bc21413a904f5cb1b-5000x2813-jpg", alt: "SAAS Heights outdoor pool" },
  "sh-hall": { from: "saas-heights", ref: "image-7fa49223c1340690c5b71227efcfa6afeb7dd6be-1600x2000-jpg", alt: "SAAS Heights grand lounge" },
  "sh-living": { from: "saas-heights", ref: "image-c023ae5ab1a94db04dcb4a9441031f2908012e27-3500x2333-jpg", alt: "SAAS Heights living room" },
  "sh-kitchen": { from: "saas-heights", ref: "image-5db2d1912d6e292bc7b1789d52811d2dcb78ec53-3500x2333-jpg", alt: "SAAS Heights kitchen" },
  "sh-indoor-pool": { from: "saas-heights", ref: "image-97b9ee7c3be90650e0195991045df935d4346b7e-3500x2625-jpg", alt: "SAAS Heights indoor pool" },
  "sh-cinema": { from: "saas-heights", ref: "image-100d318074f4fe616d69df3b21b47e115c0f5fab-3500x2333-jpg", alt: "SAAS Heights cinema" },
  "sh-gym": { from: "saas-heights", ref: "image-b8c7ee4e7db2d2171d1c1880a84557d0e2e29f2f-3500x2333-jpg", alt: "SAAS Heights gym" },
  "sh-bedroom": { from: "saas-heights", ref: "image-a5589c3aee7761743c1c109c639fc74197c9972c-3500x2333-jpg", alt: "SAAS Heights bedroom" },
  "sh-reception": { from: "saas-heights", ref: "image-90112f333a04678c0d9bd7c2200bb85eece5cc5c-2000x1336-jpg", alt: "SAAS Heights reception" },
  "sh-lounge": { from: "saas-heights", ref: "image-55ceadfc974c8284f93757bea93b95b286fdaa47-3500x2335-jpg", alt: "SAAS Heights wellness lounge" },
  // SAAS Hills
  "shills-landscape": { from: "saas-hills", ref: "image-b275de6bfcbc6aada42c9c72d27083adb16bfa03-5600x7000-jpg", alt: "SAAS Hills landscaped grounds" },
  "shills-exterior": { from: "saas-hills", ref: "image-917da71280646bf806f7252549a9f113522167db-6000x3688-jpg", alt: "SAAS Hills towers and podium" },
  "shills-sandy-pool": { from: "saas-hills", ref: "image-740f19efde5214a78acbcf4a81337ccbd25cb230-3500x3500-jpg", alt: "SAAS Hills sandy pool", focus: "50% 88%" },
  "shills-lounge": { from: "saas-hills", ref: "image-7db9aec1aa2afdccbda526abe11509dc80dd0d70-3600x4000-jpg", alt: "SAAS Hills lounge" },
  "shills-indoor-pool": { from: "saas-hills", ref: "image-4b5c9a54da9570fe346cb5632cab7f95936b4f6e-7001x3938-jpg", alt: "SAAS Hills indoor pool" },
  "shills-cinema": { from: "saas-hills", ref: "image-dda4f944dfa4917785952a58497835d0aa74e563-7001x3938-jpg", alt: "SAAS Hills private cinema" },
  "shills-kitchen": { from: "saas-hills", ref: "image-fa2b0cedb352cba63c1b8ae7a467de21338ede54-7001x3938-jpg", alt: "SAAS Hills kitchen and dining" },
  // SAAS Tower
  "tower-exterior": { from: "saas-tower", ref: "image-b6fc39b43f81cf398c185f6787b3e98d330c0668-4973x3527-jpg", alt: "SAAS Tower at dusk" },
  "tower-dining": { from: "saas-tower", ref: "image-75137d19bbca17b5ed5f8e89b3940f5f36799570-2048x1368-jpg", alt: "SAAS Tower dining" },
  // Seamont Residences
  "sea-pool": { from: "seamont-residences", ref: "image-eb8fbd168e14515487d781af42d4b165c6174ae5-3500x1878-jpg", alt: "Seamont infinity pool" },
  "sea-arrival": { from: "seamont-residences", ref: "image-1227a0c052ec7f11ddfc78b1b124a63950cad03f-3556x2000-jpg", alt: "Covered arrival court" },
  "sea-terrace": { from: "seamont-residences", ref: "image-058c53902f4e7fa12b399852ee7cc380506d3e7d-3500x1970-jpg", alt: "Seafront terrace dining" },
  "sea-cinema": { from: "seamont-residences", ref: "image-71662d89318c1c01ae99acdf23df85d8325f0e2f-8192x4096-jpg", alt: "Seamont private cinema" },
  "sea-lounge": { from: "seamont-residences", ref: "image-0442632d9c377163c1aab9401a7a9b9640579f4a-4000x4000-jpg", alt: "Seamont residents' lounge" },
  "sea-gym": { from: "seamont-residences", ref: "image-735f20e07511064367b70e6f26746d97ddd922d2-2000x2000-jpg", alt: "Seamont gymnasium" },
  "sea-kids": { from: "seamont-residences", ref: "image-c30a246d11a9e49a7e5d5910862280ce40ac23fd-4000x1816-jpg", alt: "Seamont kids club" },
  "sea-games": { from: "seamont-residences", ref: "image-6516072c3dacd28eb6d1d0141ed8b401f7f7e811-5556x2778-jpg", alt: "Seamont games room" },
  "sea-lobby": { from: "seamont-residences", ref: "image-4e455953448efcab43e704f675551256eb47d263-5556x2524-jpg", alt: "Seamont lobby" },
  "sea-towers": { from: "seamont-residences", ref: "image-1d36f396d403392cfb132ac42b62fc9905adf957-3500x1969-jpg", alt: "Seamont Residences on the waterfront" },
  "sea-lounge-2": { from: "seamont-residences", ref: "image-84c783c0368e4fd461ee0918bca89a1d8db78419-3200x4000-jpg", alt: "Seamont lounge" },
} satisfies Record<string, Pic>;

type PicKey = keyof typeof PICS;
type Candidate = PicKey | "@exterior";

/** Each property's own exterior renders, for "@exterior". */
const EXTERIORS: Record<string, PicKey[]> = {
  "reem-eleven": ["r11-exterior"],
  "saas-heights": ["sh-exterior-1", "sh-exterior-2", "sh-exterior-3"],
  "saas-hills": ["shills-exterior", "shills-landscape"],
  "saas-tower": ["tower-exterior"],
};

interface Rule {
  pattern: RegExp;
  tagline: string;
  /** A shorter card title, when the Studio's name is long. */
  title?: string;
  pics: Candidate[];
}

/** First match wins, so the narrower rules come first. */
const RULES: Rule[] = [
  { pattern: /cinema|theat/i, tagline: "Your own theatre.", pics: ["r11-cinema", "sh-cinema", "shills-cinema", "sea-cinema", "r9-cinema"] },
  { pattern: /padel/i, tagline: "Game on, day or night.", pics: ["r9-padel"] },
  { pattern: /basketball|tennis|multi.?use/i, title: "Multi-use Court", tagline: "Basketball and tennis, on site.", pics: ["r9-padel", "shills-landscape"] },
  { pattern: /yoga|stretch/i, tagline: "Find your balance.", pics: ["r5-yoga"] },
  { pattern: /health club/i, tagline: "Wellness, all in one place.", pics: ["r11-spa", "r5-sauna"] },
  { pattern: /ladies/i, tagline: "A space of your own.", pics: ["r8-gym", "ori-gym", "sea-gym"] },
  { pattern: /panoramic/i, title: "Panoramic Gym", tagline: "Train with inspiring views.", pics: ["r11-gym", "ori-gym", "r8-gym", "r9-gym", "sh-gym", "sea-gym"] },
  { pattern: /gym|fitness/i, tagline: "Train without limits.", pics: ["sh-gym", "sea-gym", "r11-gym", "r8-gym"] },
  { pattern: /sandy/i, tagline: "Beach life, at home.", pics: ["shills-sandy-pool"] },
  { pattern: /indoor (swimming )?pool/i, tagline: "Swim in any season.", pics: ["sh-indoor-pool", "shills-indoor-pool"] },
  { pattern: /rooftop/i, title: "Rooftop Pool", tagline: "Relax above the city.", pics: ["r5-pool", "r11-pool"] },
  { pattern: /jacuzzi/i, tagline: "Soak and unwind.", pics: ["shills-indoor-pool", "r5-pool-detail"] },
  { pattern: /infinity/i, tagline: "Relax in style.", pics: ["r8-pool", "r11-pool", "sea-pool"] },
  { pattern: /pool/i, tagline: "Swim under open skies.", pics: ["sh-pool", "r11-deck", "r11-terrace"] },
  { pattern: /beach/i, tagline: "Step onto the sand.", pics: ["ori-beach"] },
  { pattern: /vled/i, tagline: "Wellness, reimagined.", pics: ["sh-lounge"] },
  { pattern: /salt|\bspa\b/i, tagline: "Restore and renew.", pics: ["r11-spa"] }, // \bspa\b: not "Spaces"
  { pattern: /sauna|steam/i, tagline: "Rejuvenate your mind.", pics: ["r5-sauna", "r9-sauna"] },
  { pattern: /concierge|reception/i, tagline: "Always at your service.", pics: ["r11-reception", "sh-reception", "ori-lobby", "r8-lobby", "sea-lobby"] },
  { pattern: /valet/i, tagline: "Arrive in style.", pics: ["sea-arrival"] },
  { pattern: /carte/i, tagline: "Services, on request.", pics: ["sea-terrace", "sea-lounge-2"] },
  { pattern: /marriott|bonvoy/i, title: "Marriott Bonvoy™ Gold Elite", tagline: "Hotel privileges, at home.", pics: ["sea-lobby", "sea-lounge-2", "sea-towers"] },
  { pattern: /parking|storage|garage/i, tagline: "More space for what matters.", pics: ["r8-parking"] },
  { pattern: /\bev\b|charging/i, tagline: "Power, anytime.", pics: ["sea-arrival", "r8-parking"] },
  { pattern: /bbq|barbecue|grill/i, tagline: "Gather and enjoy.", pics: ["r11-bbq", "sea-terrace"] },
  { pattern: /security|cctv/i, tagline: "Your safety, our priority.", pics: ["@exterior"] },
  { pattern: /child|kids|play/i, tagline: "A world of fun.", pics: ["r11-kids", "sea-kids"] },
  { pattern: /gaming|games/i, tagline: "Play, compete, repeat.", pics: ["sea-games"] },
  { pattern: /event hall/i, tagline: "Celebrate in grand style.", pics: ["sh-hall"] },
  { pattern: /meeting|business|boardroom/i, tagline: "Work, without the commute.", pics: ["r11-meeting"] },
  { pattern: /kitchen/i, tagline: "Cook, share, connect.", pics: ["shills-kitchen", "sh-kitchen"] },
  { pattern: /restaurant|caf[eé]/i, tagline: "Dining on your doorstep.", pics: ["tower-dining"] },
  { pattern: /retail|shop/i, tagline: "Everyday needs, downstairs.", pics: ["@exterior"] },
  { pattern: /garden|landscap/i, tagline: "Green space to breathe.", pics: ["shills-landscape"] },
  { pattern: /elevator/i, tagline: "Rise in luxury.", pics: ["r11-elevator"] },
  { pattern: /smart/i, tagline: "Living, made smarter.", pics: ["r11-living", "sh-living"] },
  { pattern: /location/i, tagline: "At the heart of it all.", pics: ["@exterior"] },
  { pattern: /residence/i, tagline: "Homes made for living.", pics: ["sh-living", "sh-bedroom"] },
  { pattern: /urban|design/i, tagline: "Architecture with presence.", pics: ["@exterior"] },
  { pattern: /lounge|leisure|common/i, tagline: "Connect and unwind.", pics: ["ori-lobby", "shills-lounge", "sea-lounge", "r11-spa", "sh-lounge"] },
];

const FALLBACK: Rule = { pattern: /.*/, tagline: "Made for everyday living.", pics: ["@exterior"] };

export interface AmenityArt {
  title: string;
  tagline: string;
  /** Sized for the card, and a larger one for full screen. */
  image: { src: string; full: string; alt: string; focus?: string };
}

function urls(pic: Pic): { src: string; full: string } {
  if (pic.ref) {
    return {
      src: imageUrl(pic.ref, { width: 960, quality: 72 }),
      full: imageUrl(pic.ref, { width: 1920 }),
    };
  }
  const file = `${import.meta.env.BASE_URL}${pic.file}`;
  return { src: file, full: file };
}

/**
 * Art for every amenity of one property, in order. `backdrop` stands in when
 * a card wants the property's exterior and none is on file.
 */
export function amenityArt(
  slug: string,
  names: string[],
  backdrop: { src: string; alt: string },
): AmenityArt[] {
  const used = new Set<PicKey>();

  return names.map((name) => {
    const rule = RULES.find((r) => r.pattern.test(name)) ?? FALLBACK;
    const keys = rule.pics.flatMap((c) => (c === "@exterior" ? (EXTERIORS[slug] ?? []) : [c]));
    const own = keys.filter((k) => PICS[k].from === slug);
    const ordered = [...own, ...keys.filter((k) => PICS[k].from !== slug)];
    const key = ordered.find((k) => !used.has(k)) ?? ordered[0];

    let image: AmenityArt["image"];
    if (key) {
      used.add(key);
      const pic: Pic = PICS[key];
      image = { ...urls(pic), alt: pic.alt, focus: pic.focus };
    } else {
      image = { src: backdrop.src, full: backdrop.src, alt: backdrop.alt };
    }
    // A shortened title keeps the Studio name's visual-editing markers
    // (lib/stega), so the card still opens that amenity in the Pages tab.
    const title = rule.title ? rule.title + splitMarkers(name).markers : name;
    return { title, tagline: rule.tagline, image };
  });
}
