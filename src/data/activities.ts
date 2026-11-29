export type Energy = "low" | "medium" | "high";

export type ActivityId =
  | "water"
  | "window"
  | "outside"
  | "stretch"
  | "tidy"
  | "doodle"
  | "walk"
  | "dance"
  | "wonders"
  | "cushion"
  | "listen"
  | "photo"
  | "read"
  | "fold"
  | "plant"
  | "snack"
  | "origami"
  | "collage";

export type Activity = {
  id: ActivityId | `custom-${string}`;
  custom?: boolean;
  noTimer?: boolean;
  createdAt?: number;
  title: string;
  seconds: number;
  energy: Energy;
  scene: "window" | "outside";
  materials: string;
  steps: string[];
  guide?: { label: string; url: string };
  ready: string;
  done: string;
};

export const energies: Energy[] = ["low", "medium", "high"];

export const activities: Activity[] = [
  {
    id: "water",
    title: "Drink some water",
    seconds: 30,
    energy: "low",
    scene: "window",
    materials: "A cup of drinking water",
    steps: [
      "Pour a comfortable amount of water into a cup.",
      "Sit or stand somewhere steady and take a sip.",
      "Notice the temperature of the water or the feel of the cup.",
    ],
    ready: "A little sip, together.",
    done: "A little sip counts.",
  },
  {
    id: "window",
    title: "Sit by a window",
    seconds: 60,
    energy: "low",
    scene: "window",
    materials: "A comfortable spot near a window",
    steps: [
      "Find a comfortable spot by a window, open or closed.",
      "Look for one color, shape, or moving thing outside.",
      "Set your phone down if you want to watch for a while.",
    ],
    ready: "Sleepy is right here.",
    done: "A quiet moment, shared.",
  },
  {
    id: "outside",
    title: "Sit outside",
    seconds: 120,
    energy: "low",
    scene: "outside",
    materials: "A spot outdoors, at a doorway, or by a window",
    steps: [
      "Choose a nearby spot that suits you today. If going outside takes more energy than you have, a view from indoors works too.",
      "Sit or stand somewhere stable, away from traffic.",
      "Notice one sound, color, or texture around you.",
    ],
    ready: "A little fresh air.",
    done: "A little fresh air counts.",
  },
  {
    id: "stretch",
    title: "Stretch with Sleepy",
    seconds: 120,
    energy: "medium",
    scene: "window",
    materials: "Enough room to move comfortably",
    steps: [
      "Sit or stand in a position that feels comfortable.",
      "Gently lift and lower your shoulders, or reach your arms only as far as feels easy.",
      "Return to your resting position. Skip any movement that feels uncomfortable.",
    ],
    ready: "A gentle stretch, together.",
    done: "A little stretch counts.",
  },
  {
    id: "tidy",
    title: "Tidy a little corner",
    seconds: 180,
    energy: "medium",
    scene: "window",
    materials: "One small surface and a place for its items",
    steps: [
      "Choose a small area, such as one part of a desk.",
      "Pick up one item and put it where you want it to live.",
      "Pick another item if you want to continue.",
    ],
    ready: "One little corner is enough.",
    done: "A little corner, lighter.",
  },
  {
    id: "doodle",
    title: "Draw a little doodle",
    seconds: 180,
    energy: "medium",
    scene: "window",
    materials: "Paper and a pen or pencil",
    steps: [
      "Make one line, circle, or shape on the paper.",
      "Add another mark next to it or repeat the shape.",
      "Add a detail or color you like.",
    ],
    ready: "Make a little mark.",
    done: "A little doodle, yours.",
  },
  {
    id: "walk",
    title: "Take a little walk",
    seconds: 300,
    energy: "high",
    scene: "outside",
    materials: "A route that works for your mobility and surroundings",
    steps: [
      "Choose a short familiar route indoors or outdoors.",
      "Put your phone away while moving, and use your usual mobility support if needed.",
      "Pause somewhere safe to look at something along the way.",
    ],
    ready: "A few little steps.",
    done: "A few steps shared.",
  },
  {
    id: "dance",
    title: "Dance one song",
    seconds: 180,
    energy: "high",
    scene: "window",
    materials: "A song you like and a clear space",
    steps: [
      "Choose a song and a comfortable volume.",
      "Move in any way that suits you: standing, seated, or simply tapping along.",
      "You can finish before the song ends.",
    ],
    ready: "One song is enough.",
    done: "One song, shared.",
  },
  {
    id: "wonders",
    title: "Find little wonders",
    seconds: 300,
    energy: "high",
    scene: "outside",
    materials: "A nearby place to look around",
    steps: [
      "Pick a nearby indoor or outdoor spot you can reach comfortably.",
      "Look for a small detail: a shadow, leaf, color, or pattern.",
      "Pause somewhere safe to look closer.",
    ],
    ready: "Notice one little thing.",
    done: "A little wonder found.",
  },
  {
    id: "cushion",
    title: "Hug a cushion",
    seconds: 60,
    energy: "low",
    scene: "window",
    materials: "A cushion, pillow, or folded blanket",
    steps: [
      "Choose something soft that you would like to hold.",
      "Rest it on your lap or hold it comfortably.",
      "Notice its texture or weight.",
    ],
    ready: "A little softness, together.",
    done: "A little softness counts.",
  },
  {
    id: "listen",
    title: "Listen to the room",
    seconds: 60,
    energy: "low",
    scene: "window",
    materials: "A place where you can pause",
    steps: [
      "Settle somewhere comfortable; your eyes can stay open.",
      "Notice one sound nearby, without needing to name every sound.",
      "If you want, listen for a sound farther away. Stop or choose a different activity if the sound is unpleasant.",
    ],
    ready: "Let the room come to you.",
    done: "A listening moment, shared.",
  },
  {
    id: "photo",
    title: "Look at a favorite photo",
    seconds: 120,
    energy: "low",
    scene: "window",
    materials: "A photo you choose, on paper or a device",
    steps: [
      "Choose a photo that you feel comfortable looking at today.",
      "Notice one detail, such as a color, place, or object.",
      "You can switch photos and keep any memories to yourself.",
    ],
    ready: "A photo, shared.",
    done: "A little memory, held gently.",
  },
  {
    id: "read",
    title: "Read a little page",
    seconds: 180,
    energy: "medium",
    scene: "window",
    materials: "A book, article, or other text you choose",
    steps: [
      "Pick a short passage that interests you.",
      "Read a sentence or paragraph, silently or aloud.",
      "Pause at the end of a line or paragraph.",
    ],
    ready: "A little page is enough.",
    done: "A little page, shared.",
  },
  {
    id: "fold",
    title: "Fold a little towel",
    seconds: 180,
    energy: "medium",
    scene: "window",
    materials: "One clean towel and a flat surface",
    steps: [
      "Spread the towel on a table, bed, or your lap.",
      "Bring one edge over to meet the opposite edge and smooth it.",
      "Fold it in half again if you like.",
    ],
    ready: "One gentle fold at a time.",
    done: "One little fold counts.",
  },
  {
    id: "plant",
    title: "Care for a plant",
    seconds: 120,
    energy: "medium",
    scene: "window",
    materials: "A plant and its usual care instructions",
    steps: [
      "Look at the plant and the surface of its soil.",
      "Check its usual care instructions before deciding whether it needs water.",
      "If care is needed, do one small task such as watering as directed or gently wiping a dusty leaf. Observing the plant can be enough.",
    ],
    ready: "A little care for something green.",
    done: "A little care, given.",
  },
  {
    id: "snack",
    title: "Make a simple snack",
    seconds: 300,
    energy: "high",
    scene: "window",
    materials:
      "Ready-to-eat food that suits your needs, a plate, and clean hands",
    steps: [
      "Wash your hands and choose ingredients that suit your dietary needs.",
      "Put a simple ready-to-eat snack on a plate, such as crackers and a topping.",
      "Sit somewhere comfortable to enjoy it, and put unused food away.",
    ],
    ready: "Something simple is enough.",
    done: "A little snack, made with care.",
  },
  {
    id: "origami",
    title: "Fold a paper bird",
    seconds: 300,
    energy: "high",
    scene: "window",
    materials: "A square sheet of paper and a flat surface",
    steps: [
      "Lay a square sheet of paper on a flat surface.",
      "Begin by creasing both diagonals and opening the sheet again.",
      "Turn the paper over and crease it in half in both directions, opening it again.",
      "Follow the illustrated guide for the wings, head, and tail.",
    ],
    guide: {
      label: "Illustrated paper-bird instructions",
      url: "https://origami.me/bird/",
    },
    ready: "One little fold to begin.",
    done: "A little bird, folded with care.",
  },
  {
    id: "collage",
    title: "Make a little collage",
    seconds: 300,
    energy: "high",
    scene: "window",
    materials: "Scrap paper, a base sheet, and optional glue",
    steps: [
      "Choose a few paper scraps or tear shapes from spare paper.",
      "Arrange them on a base sheet in a way you like.",
      "Leave the pieces loose or glue them down.",
    ],
    ready: "A few little pieces are enough.",
    done: "Little pieces, brought together.",
  },
];

export const activityById = Object.fromEntries(
  activities.map((activity) => [activity.id, activity]),
) as Record<ActivityId, Activity>;
