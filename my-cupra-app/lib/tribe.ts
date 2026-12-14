import { num, str, type ScRecord } from "@/lib/sc";

export interface TribeItem {
  id: string;
  slug: string;
  path?: string;
  kind: string;
  title: string;
  when: string;
  where: string;
  summary: string;
  includes: string[];
  notes: string;
  cost: number;
  tone: string;
  order?: number;
}

export const actionLabel: Record<string, string> = {
  Event: "Book a place",
  Sport: "Sign up",
  Draw: "Enter the draw",
  Drive: "Book a place",
  Reward: "Redeem",
};

// cupra-tribe-item records (sc-setup/schemas); the list below is shown until the site has some.
export function toItem(r: ScRecord): TribeItem | null {
  const d = r.data ?? {};
  if (!str(d.title)) return null;
  return {
    id: r.path,
    slug: r.path.split("/").pop() ?? r.path,
    path: r.path,
    kind: str(d.kind) || "Event",
    title: str(d.title),
    when: str(d.when),
    where: str(d.where),
    summary: str(d.summary),
    includes: Array.isArray(d.includes) ? d.includes.map(str).filter(Boolean) : [],
    notes: str(d.notes),
    cost: num(d.cost),
    tone: /^#[0-9a-f]{3,8}$/i.test(str(d.tone)) ? str(d.tone) : "#6b4a8a",
    order: num(d.order),
  };
}

export const fallback: TribeItem[] = [
  {
    id: "e1",
    slug: "rooftop-live-session",
    kind: "Event",
    title: "Rooftop live session",
    when: "Fri 16 Jan · 20:00–23:00",
    where: "CUPRA City Garage rooftop, Barcelona",
    summary:
      "An evening of live sets from up-and-coming Barcelona artists, on the rooftop above the city. Arrive early for the sunset and a drink with other Tribe members.",
    includes: ["Entry for you and one guest", "Welcome drink", "Reserved parking with charging"],
    notes: "Show the QR code in your bookings at the door. Places are limited to 60 members.",
    cost: 400,
    tone: "#6b4a8a",
    order: 1,
  },
  {
    id: "e2",
    slug: "running-club-10k",
    kind: "Sport",
    title: "Tribe running club · 10K",
    when: "Sun 18 Jan · 09:00",
    where: "Montjuïc · meet at Plaça d'Espanya",
    summary:
      "A Sunday-morning 10K through the Montjuïc gardens, with groups at two paces so nobody runs alone. Everyone is welcome, whatever their pace.",
    includes: ["Guided route with pacers", "Tribe running shirt", "Breakfast after the run"],
    notes: "Bag drop and showers at the meeting point. Free for all Tribe members.",
    cost: 0,
    tone: "#2f7f7a",
    order: 2,
  },
  {
    id: "e3",
    slug: "football-tickets-draw",
    kind: "Draw",
    title: "Football match tickets",
    when: "Draw closes 31 Jan",
    where: "Home match in Barcelona",
    summary:
      "Enter the draw for two tickets to a home match this season. Winners are picked at random and told in the app on 3 Feb.",
    includes: ["Two match tickets", "Parking at the stadium"],
    notes: "One entry per member. Points are not refunded if you don't win.",
    cost: 150,
    tone: "#b2764d",
    order: 3,
  },
  {
    id: "e4",
    slug: "track-experience-day",
    kind: "Drive",
    title: "Track experience day",
    when: "Sat 7 Feb · 09:00–17:00",
    where: "Circuit de Barcelona-Catalunya",
    summary:
      "A full day on track with CUPRA's driving instructors. Start with a briefing, then build up from handling exercises to timed laps.",
    includes: ["Instructor briefing and coaching", "Track laps in a CUPRA performance car", "Helmet and safety gear", "Lunch in the paddock"],
    notes: "You need a driving licence you've held for at least 2 years. Bring it on the day.",
    cost: 1200,
    tone: "#8a3a3a",
    order: 4,
  },
  {
    id: "e5",
    slug: "free-charging-50kwh",
    kind: "Reward",
    title: "Free public charging · 50 kWh",
    when: "Valid 3 months",
    where: "Public charging network partners",
    summary:
      "50 kWh of public charging credit, used up automatically the next times you charge with the app. Enough for roughly 300 km.",
    includes: ["50 kWh charging credit", "Applied automatically when you charge"],
    notes: "Valid for 3 months from the day you redeem it. Not for home charging.",
    cost: 900,
    tone: "#3a5a8a",
    order: 5,
  },
];
