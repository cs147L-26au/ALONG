import { companionAssets, type CompanionId } from "../theme/assets";
export type FriendId = CompanionId;
export type Friend = {
  id: FriendId;
  name: string;
  body: number;
  description: string;
};
// Original catalog descriptions and body artwork from the current Figma prototype.
export const friends: readonly Friend[] = [
  {
    id: "sleepy",
    name: "Sleepy",
    body: companionAssets.sleepy.body,
    description: "The caramel dog with a checked scarf.",
  },
  {
    id: "rabbit",
    name: "Rabbit",
    body: companionAssets.rabbit.body,
    description: "A soft cream rabbit with long, floppy ears.",
  },
  {
    id: "tabby",
    name: "Tabby",
    body: companionAssets.tabby.body,
    description: "A striped tabby with a long, curled tail.",
  },
  {
    id: "hamster",
    name: "Hamster",
    body: companionAssets.hamster.body,
    description: "A round caramel hamster with cream cheeks.",
  },
  {
    id: "squirrel",
    name: "Squirrel",
    body: companionAssets.squirrel.body,
    description: "A little red squirrel with a soft, curled tail.",
  },
  {
    id: "snake",
    name: "Snake",
    body: companionAssets.snake.body,
    description: "A gentle green snake in a checked scarf.",
  },
  {
    id: "fox",
    name: "Fox",
    body: companionAssets.fox.body,
    description: "An orange fox with a fluffy, cream-tipped tail.",
  },
  {
    id: "piglet",
    name: "Piglet",
    body: companionAssets.piglet.body,
    description: "A rosy little piglet with soft, folded ears.",
  },
  {
    id: "alpaca",
    name: "Alpaca",
    body: companionAssets.alpaca.body,
    description: "A cream alpaca with a fluffy little fringe.",
  },
];
export function friendById(id: unknown): Friend | undefined {
  return typeof id === "string"
    ? friends.find((friend) => friend.id === id)
    : undefined;
}
