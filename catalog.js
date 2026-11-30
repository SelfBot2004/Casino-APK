(function(root) {
  "use strict";
  const entries = [
    ["golden-goal","Golden Goal Jungle","JUNGLE FOOTBALL","⚽","Jungle football, golden boots and penalty bonuses.",["free-spins","collection","pick-bonus"]],
    ["bassline-bounty","Bassline Bounty","DEEP-SEA ADVENTURE","🐟","Fishing wilds collect virtual prizes and trigger free spins.",["free-spins","collection","multipliers"]],
    ["olympus-storm","Olympus Storm","TUMBLING MULTIPLIERS","⚡","A mythic 6×5 grid with cascading wins and storm multipliers.",["scatter-pay","tumbling","multipliers"]],
    ["olympus-wheel","Olympus Wheel Show","ROULETTE HYBRID","◎","European roulette meets a mythology-themed bonus board.",["roulette","bonus-number","multiplier-board"]],
    ["sugar-rush","Sugar Rush","CANDY CLUSTERS","🍬","Cluster wins, tumbling sweets and sticky multipliers.",["cluster-pay","tumbling","sticky-multipliers"]],
    ["cosmic-reels","Cosmic Reels","SPACE ADVENTURE","🪐","Expanding wilds, respins and supernova events.",["expanding-wilds","respins","collection"]],
    ["pharaohs-fortune","Pharaoh's Fortune","ANCIENT EGYPT","𓂀","Expanding symbols, scarab collection and tomb picks.",["expanding-symbols","pick-bonus","collection"]],
    ["jungle-relics","Jungle Relics","LOST TEMPLE","🗿","Cascades, treasure trails and temple rewards.",["tumbling","trail","pick-bonus"]],
    ["the-doghouse","The Doghouse","CANINE CHAOS","🐶","Sticky wilds, bone collection and kennel bonuses.",["sticky-wilds","collection","free-spins"]],
    ["treasure-tides","Treasure Tides","OCEAN TREASURE","⚓","Locked coins, respins and a deep-sea vault.",["hold-and-win","respins","collection"]],
    ["pirates-plunder","Pirate's Plunder","PIRATE ADVENTURE","🏴‍☠️","Map progression, chest picks and shipwreck prizes.",["trail","pick-bonus","hold-and-win"]],
    ["dragons-hoard","Dragon's Hoard","FIRE & GOLD","🐉","Dragon free spins, egg picks and firestorm wilds.",["free-spins","pick-bonus","wilds"]],
    ["neon-vault","Neon Vault","CYBER CASINO","💠","Vault-lock respins, mystery doors and neon coins.",["respins","mystery","collection"]],
    ["jewel-heist","Jewel Heist","THE BIG SCORE","💎","Safecracker picks, diamond spins and laser respins.",["pick-bonus","free-spins","respins"]],
    ["mega-mayhem","Mega Mayhem","VARIABLE REELS","💥","Variable reel heights and multiplier cascades.",["variable-reels","tumbling","multipliers"]],
    ["rainbow-riches","Rainbow Riches","LUCKY CLOVERS","🍀","Clover collection, prize wheels and bonus picks.",["collection","wheel","hold-and-win"]],
    ["fortunes-wheel","Fortune's Wheel","WHEEL BONANZA","🎡","Multi-stage prize wheels and streak rewards.",["wheel","multipliers","progression"]],
    ["mystery-mansion","Mystery Mansion","HAUNTED HOUSE","👻","Hidden doors, ghost wilds and secret rooms.",["mystery","wilds","collection"]],
    ["gold-rush-express","Gold Rush Express","ALL ABOARD","🚂","Moving train wilds, gold collection and minecart picks.",["walking-wilds","collection","pick-bonus"]],
    ["jackpot-kingdom","Jackpot Kingdom","ROYAL REWARDS","👑","Four tiers of simulated virtual jackpots.",["virtual-jackpots","wheel","collection"]],
    ["wild-west-wanted","Wild West Wanted","FRONTIER FORTUNE","🤠","Bounty spins, sheriff wilds and saloon bonuses.",["free-spins","walking-wilds","hold-and-win"]],
    ["cosmic-collision","Cosmic Collision","GALACTIC CHAOS","☄️","Symbol splitting, meteor respins and expanding grids.",["symbol-split","respins","grid-expansion"]],
    ["monster-mayhem","Monster Mayhem","CREATURE FEATURE","👾","Monster transformations, collections and boss battles.",["transformations","collection","boss-bonus"]],
    ["temple-of-tides","Temple of Tides","ATLANTIS RISING","🔱","Rising-water reel expansion and pearl collection.",["grid-expansion","collection","pick-bonus"]],
    ["frozen-fortune","Frozen Fortune","ICE & TREASURE","❄️","Frozen reveals, melting wilds and snowstorm respins.",["mystery","wilds","respins"]],
    ["candy-factory","Candy Factory","SWEET SCIENCE","🍭","Symbol cloning, colour clusters and conveyor wilds.",["symbol-cloning","cluster-pay","walking-wilds"]],
    ["space-invaders","Space Invaders","ARCADE ASSAULT","👽","Original alien-invasion arcade bonus and UFO wilds.",["arcade-bonus","boss-bonus","wilds"]],
    ["wild-safari","Wild Safari","ANIMAL KINGDOM","🦁","Stampede wilds, Big Five collection and waterhole picks.",["walking-wilds","collection","pick-bonus"]],
    ["enchanted-forest","Enchanted Forest","MAGICAL REALM","🧚","Fairy free spins, enchanted trails and crystal prizes.",["free-spins","trail","collection"]],
    ["vault-breakers","Vault Breakers","CRACK THE CODE","🔐","Lock picking, safecracker spins and vault progression.",["pick-bonus","hold-and-win","progression"]]
  ];
  root.LuckyVaultCatalog = entries.map(([id,name,tag,icon,desc,features], index) =>
    Object.freeze({id,name,tag,icon,desc,features:Object.freeze(features),number:index+1}));
})(typeof window !== "undefined" ? window : globalThis);
