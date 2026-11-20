import { companionAssets, type CompanionId } from "../theme/assets";
export type FriendId =
  | CompanionId
  | "hamster"
  | "squirrel"
  | "snake"
  | "fox"
  | "piglet"
  | "alpaca";
export type Friend = {
  id: FriendId;
  name: string;
  body: number;
  description: string;
  starter?: CompanionId;
};
// Original catalog descriptions and body artwork from the current Figma prototype.
export const friends: readonly Friend[] = [
  {
    id: "sleepy",
    starter: "sleepy",
    name: "Sleepy",
    body: companionAssets.sleepy.body,
    description: "The caramel dog with a checked scarf.",
  },
  {
    id: "rabbit",
    starter: "rabbit",
    name: "Rabbit",
    body: companionAssets.rabbit.body,
    description: "A soft cream rabbit with long, floppy ears.",
  },
  {
    id: "tabby",
    starter: "tabby",
    name: "Tabby",
    body: companionAssets.tabby.body,
    description: "A striped tabby with a long, curled tail.",
  },
  {
    id: "hamster",
    name: "Hamster",
    body: require("../../assets/along/friend-hamster.png"),
    description: "A round caramel hamster with cream cheeks.",
  },
  {
    id: "squirrel",
    name: "Squirrel",
    body: require("../../assets/along/friend-squirrel.png"),
    description: "A little red squirrel with a soft, curled tail.",
  },
  {
    id: "snake",
    name: "Snake",
    body: require("../../assets/along/friend-snake.png"),
    description: "A gentle green snake in a checked scarf.",
  },
  {
    id: "fox",
    name: "Fox",
    body: require("../../assets/along/friend-fox.png"),
    description: "An orange fox with a fluffy, cream-tipped tail.",
  },
  {
    id: "piglet",
    name: "Piglet",
    body: require("../../assets/along/friend-piglet.png"),
    description: "A rosy little piglet with soft, folded ears.",
  },
  {
    id: "alpaca",
    name: "Alpaca",
    body: require("../../assets/along/friend-alpaca.png"),
    description: "A cream alpaca with a fluffy little fringe.",
  },
];
export function friendById(id: unknown): Friend | undefined {
  return typeof id === "string"
    ? friends.find((friend) => friend.id === id)
    : undefined;
}
