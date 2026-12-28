import type { CharacterPowerName } from "../types";

export interface CardGroupText {
  description: string;
  title: string;
  /** What each card does, by its name in the main deck. */
  cards: Record<string, string>;
}

/** Describes what the game does with each card, which can be more exact than the printed text. */
export const CARD_GROUPS: CardGroupText[] = [
  {
    title: "Attacks",
    description: "Play these on your turn to take life points from other players.",
    cards: {
      stupefy:
        "Attack a player within your wand's range. They lose one life point unless they block it with Protego or hide. You can normally cast one per turn. It also answers Dementors and Wizard's Duels.",
      wizards_duel:
        "Challenge any player, at any distance. Starting with them, you take turns playing a Stupefy. The first to stop loses one life point.",
      dementors:
        "Every other player must play a Stupefy or lose one life point. Players with Expecto Patronum in front of them are safe.",
      garroting_gas:
        "Every player, including you, must play a Protego or lose one life point. A Vanishing Cabinet can hide its owner.",
      fiendfyre:
        "Set any player on fire. They turn over the top card of the deck: if it matches their house, the fire goes out. If not, they lose one life point and the fire passes to the next player, until someone puts it out. It can come back to you.",
      felix_felicis:
        "Select it together with a Stupefy to hit one player twice, or two players once each. It works at any distance, cannot be blocked and does not count as your Stupefy for the turn. A player with all three Deathly Hallows is immune. Felix Felicis then leaves the game for good.",
    },
  },
  {
    title: "Defense and healing",
    description: "Protego is played when you are attacked, not on your own turn.",
    cards: {
      protego: "Block a Stupefy aimed at you, or protect yourself from Garroting Gas.",
      butterbeer:
        "On your turn, regain one life point. If you lose your last life point while holding one, it is drunk for you and you stay alive.",
      three_broomsticks:
        "Every living player regains one life point, up to the number they started with.",
    },
  },
  {
    title: "Drawing, stealing and tricks",
    description: "Play these on your turn. All of them are discarded after use, even Azkaban.",
    cards: {
      honeydukes: "Draw two more cards this turn.",
      weasleys_wizard_weezes: "Draw three more cards this turn.",
      diagon_alley:
        "Turn over one card for each living player. Starting with you, everyone takes one in turn order.",
      accio:
        "Take a card from a player at a distance of one: a hidden card from their hand, or one in front of them. Your wand does not extend its reach, but Polyjuice Potion does.",
      expelliarmus:
        "Discard one card from any player, at any distance: a hidden card from their hand, or one in front of them.",
      azkaban:
        "Place in front of another player, but not the Minister. When their turn starts, they turn over the top card of the deck. If it matches their house they go free. If not, they lose that turn. Either way, Azkaban is then discarded.",
      apparate:
        "Move to a new seat between two other players. This changes the distances and the turn order.",
    },
  },
  {
    title: "Wands",
    description:
      "Place a wand in front of you to change how far your Stupefy reaches. You can have only one at a time. Without a wand, your range is one.",
    cards: {
      holly_wand:
        "Range two. You cannot lose your last life point to a Stupefy cast by the holder of the Yew Wand.",
      aspen_wand: "Range three.",
      larch_wand: "Range four.",
      yew_wand: "Range five.",
      elder_wand:
        "Range one, but you can cast any number of Stupefy cards on your turn. One of the three Deathly Hallows.",
    },
  },
  {
    title: "Magical items",
    description: "Place these in front of you. They keep working until someone removes them.",
    cards: {
      broomstick: "Other players count you as one seat farther away.",
      polyjuice_potion: "You count every other player as one seat closer.",
      vanishing_cabinet:
        "When you are the target of a Stupefy or Garroting Gas, you may turn over the top card of the deck. If it matches your house, you are safe.",
      invisibility_cloak:
        "When you are the target of a Stupefy, you may turn over the top card of the deck. If it does not match your house, the spell misses. With a Vanishing Cabinet as well, it always misses. One of the three Deathly Hallows.",
      expecto_patronum: "Dementors cannot attack you.",
      resurrection_stone:
        "Once per turn, choose one: take any card from the discard pile instead of a draw, or borrow a dead player's power until your next turn. One of the three Deathly Hallows.",
    },
  },
];

export const CHARACTER_TEXT: Record<CharacterPowerName, string> = {
  albus_dumbledore:
    "During his turn, cards in front of other players have no effect. That includes Broomsticks, hiding places and the Deathly Hallows.",
  arthur_weasley: "Each time he takes damage, he draws a card.",
  bellatrix_lestrange:
    "Other players need two Protego cards to block her Stupefy. One is enough against her Garroting Gas.",
  cedric_diggory:
    "If either of the two cards he draws at the start of his turn is a Hufflepuff card, he may draw a third.",
  dobby:
    "Once he has two cards in front of him, he has clothes: once per turn he may cast a free Stupefy at any player, at any distance. Before that, it costs him one life point. He must do it while he can still cast a Stupefy that turn.",
  dolores_umbridge:
    "When another player dies, she takes their hand and the cards in front of them. Molly may leave hers to someone else first.",
  draco_malfoy:
    "Each time another player hits him, by any means, he takes a card from that player's hand.",
  fenrir_greyback:
    "On his turn, he may discard any two cards from his hand to cast a Stupefy. It counts as his Stupefy for the turn.",
  fred_and_george: "At the start of their turn, they draw three cards and discard one.",
  gilderoy_lockhart: "Whenever his hand is empty, on any turn, he draws a card.",
  ginny_weasley: "She can use Stupefy cards as Protego cards, and Protego cards as Stupefy cards.",
  harry_potter:
    "The first hit that would kill him in a round leaves him on one life point instead. The power is ready again when his next turn starts.",
  hermione_granger:
    "Each time she uses a card from her hand on someone else's turn, she draws one.",
  james_potter: "Once on each of his turns, he may lose one life point to draw two cards.",
  lily_potter:
    "When another player is about to die, she may give up one of her own life points to save them.",
  lucius_malfoy: "Each time another player dies, he draws two cards.",
  luna_lovegood: "She can use any card as a Protego.",
  "mad-eye_moody": "He can see which players are Death Eaters. Other roles stay hidden from him.",
  minerva_mchonagall:
    "Twice on each of her turns, she may discard a card with a gray border to draw two cards.",
  molly_weasley:
    "She can give Protego cards to any player, even on someone else's turn. When she dies, she may choose who gets her hand and the cards in front of her.",
  mundungus_fletcher:
    "When he is the target of a Stupefy, he may turn over the top card of the deck. If it is a Slytherin card, the spell misses.",
  neville_longbottom:
    "He may discard two cards to regain one life point, even on someone else's turn.",
  nymphadora_tonks:
    "Once on each of her turns, she may copy the power of another living player until her next turn. She cannot copy Mad-Eye Moody.",
  peeves:
    "He may take his first card from another player's hand instead of the deck. His house is that of the player before him in the turn order.",
  peter_pettigrew:
    "At the start of his turn, he may take a card from in front of another player instead of drawing two cards.",
  remus_lupin: "He counts every other player as one seat closer.",
  ron_weasley: "He may take his first card from the top of the discard pile.",
  rubeus_hagrid: "Each Butterbeer gives him two life points instead of one.",
  severus_snape: "He may keep up to ten cards in his hand, whatever his life points.",
  sirius_black: "He can cast any number of Stupefy cards on his turn.",
  voldemort:
    "Each time another player dies, he regains two life points and can hold two more, up to seven. He cannot hide with a Vanishing Cabinet or Invisibility Cloak, but the Deathly Hallows still protect him.",
};
