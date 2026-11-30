import { HANDS } from "@/domain/rules/hands";

import { publicSingDeclaration, singFamilies, singFamily } from "./singPresentation";

test("maps every catalog entry into seven illustration families", () => {
  expect(Object.keys(singFamilies).sort()).toEqual(HANDS.map((hand) => hand.name).sort());
  expect(new Set(Object.values(singFamilies)).size).toBe(7);
  expect(singFamily("unknown")).toBeUndefined();
});

test("all four Pair declarations have identical public payloads without hidden metadata", () => {
  const payloads = ["Pair", "Pair of 10", "Pair of 11", "Pair of 12"].map((handName, index) =>
    publicSingDeclaration("deal:1", {
      declared: true,
      playerId: "player:1",
      cards: [{ rank: 12, suit: "coins" }],
      match: { handName, playerId: "player:1", points: index + 1, strength: 12 },
    }),
  );
  for (const payload of payloads)
    expect(payload).toEqual({
      id: "deal:1:declare:player:1",
      dealId: "deal:1",
      player: "player:1",
      family: "pair",
    });
  expect(
    publicSingDeclaration("deal:1", { declared: false, playerId: "p", cards: [] }),
  ).toBeUndefined();
});
