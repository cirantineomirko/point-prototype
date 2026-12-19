// Point demo: what to cook with what you bought. Amounts are for one person and follow the Swiss dietary recommendations (BLV and SGE).
// The recipes are plant-rich, as in the EAT-Lancet planetary health diet and WWF Switzerland's Future Foods: pulses, whole grains, seasonal Swiss vegetables.
// t = title · m = b(reakfast), m(ain), s(weet) · min = minutes · c = the light tint behind its drawing (y g r b o v, all six in each part) · v = bowl, pan or board
// need = [foods that work, amount, unit, 1 = only if you have it]. "#veg" is any vegetable. {0} is the food chosen for the first line.
(function (root) {
  "use strict";
  const is = (...d) => (f) => d.includes(f.diet), not = (t, ids) => (f) => t(f) && !ids.split(" ").includes(f.id.split(".")[0]);
  const PASTA = new Set("pasta spaghetti linguine penne rigatoni fusilli farfalle tagliatelle macaroni orecchiette".split(" "));
  const GROUP = { // a group, and what Point suggests buying if you have none of it
    "#veg": [not(is("veg", "leaf"), "avocados guacamole soup kimchi sauerkraut artichokes tomatosauce radishes vegbox lambslettuce lettuce corntin"), "carrots"], "#raw": [not(is("veg", "leaf"), "aubergine pumpkin leek asparagus greenbeans frozenpeas frozenspinach tinnedtomatoes tomatosauce soup beetroot mushrooms artichokes turnips parsnips sprouts chard freshpeas vegbox"), "carrots"], "#leaf": [is("leaf"), "lettuce"],
    "#fruit": [not(is("fruit", "berry"), "dates coconut fruitbox rhubarb quinces"), "apples"], "#pasta": [(f) => PASTA.has(f.id.split(".")[0]), "pasta"], "#grain": [(f) => /^(rice|basmati|couscous|bulgur|quinoa|polenta)/.test(f.id), "rice"],
    "#bread": [not(is("bread"), "pizza crackers pretzels wraps"), "bread"], "#hard": [not(is("hard"), "fondue"), "gruyere"], "#softc": [is("softc"), "feta"], "#milk": [is("milk"), "milk"], "#yog": [is("yog"), "yoghurt"],
    "#meat": [not(is("meat"), "burgers nuggets"), "chicken"], "#pulse": [not(is("pulse"), "hummus"), "chickpeas"], "#nut": [not(is("nut"), "tahini peanutbutter"), "nuts"],
  };
  const M = (id, t, m, min, c, v, need, how, waste) => ({ id, t, m, min, c, v, need, how, waste });
  const MEALS = [
    M("pancakes", "Oat pancakes", "b", 15, "b", "bowl", [["oatflour", 60, "g"], ["bananas", 1], ["oatdrink|#milk", 125, "ml"], ["yoghurt|#yog", 75, "g"], ["bakingpowder", 0.5, "tsp"], ["bakingsoda", 0.25, "tsp"], ["proteinpowder", 15, "g"]],
      ["Mix the oat flour, protein powder, baking powder and baking soda.", "Mash the bananas and stir in the oat drink and the yoghurt.", "Mix the two and wait five minutes. The batter puffs up by itself.", "Cook small pancakes in a hot non-stick pan, two minutes a side."],
      ["Brown bananas are the sweetest, so you need no sugar.", "Too many? They keep two days in the fridge. Warm them in the toaster."]),
    M("muesli", "Bircher muesli", "b", 10, "r", "bowl", [["oats|muesli", 50, "g"], ["apples|pears", 1], ["oatdrink|#milk", 100, "ml"], ["#yog", 50, "g", 1], ["frozenberries|blueberries|raspberries|strawberries", 50, "g", 1], ["hazelnuts|walnuts|#nut", 10, "g", 1]],
      ["Soak the oats in the {2}, with a spoon of yoghurt if you have some.", "Grate the whole fruit into it, skin and core too. Leave out only the pips and the stalk.", "Wait five minutes. Berries and nuts on top, if you have them."],
      ["Soft or wrinkled apples are perfect here.", "Make double. It is even better tomorrow."]),
    M("porridge", "Pear porridge", "b", 8, "y", "bowl", [["oats", 50, "g"], ["oatdrink|#milk", 200, "ml"], ["pears", 1], ["walnuts|#nut", 10, "g", 1], ["cinnamon", 1, "pinch", 1]],
      ["Bring the oats and the {1} to the boil with a pinch of salt.", "Turn off the heat, put the lid on and wait five minutes. It finishes by itself.", "Slice the pear over it, with a few walnuts and a pinch of cinnamon."],
      ["A pear too soft to bite melts into it. You need no sugar.", "Left over? Fry it in slices tomorrow."]),
    M("tofu", "Tofu scramble on toast", "b", 10, "v", "pan", [["tofu", 120, "g"], ["spinach|kale|frozenspinach|chard", 60, "g"], ["#bread", 2, "slices"], ["spices", 1, "pinch", 1]],
      ["Crumble the tofu with your fingers.", "Fry it in a little oil with a pinch of turmeric, salt and pepper. It turns yellow like egg.", "Stir in the {1} until it wilts, and put it on the toast."],
      ["Open tofu keeps four days in the fridge, under water. Change the water every day.", "Spinach and chard stalks go in too. Cut them small."]),
    M("hummus", "Hummus toast with carrots", "b", 5, "g", "board", [["#bread", 2, "slices"], ["hummus", 50, "g"], ["carrots", 1], ["seeds|#nut", 10, "g", 1], ["lemons", 0.25, "", 1]],
      ["Toast the bread. Old or frozen slices work just as well.", "Spread the hummus thick.", "Peel the carrot into ribbons on top, with a few seeds and a squeeze of lemon."],
      ["Limp carrots are crisp again after ten minutes in cold water.", "Carrot greens make a pesto: blend them with oil, nuts and salt."]),
    M("smoothie", "Green smoothie", "b", 5, "o", "bowl", [["bananas", 1], ["spinach|kale|frozenspinach", 40, "g"], ["oatdrink|#milk", 200, "ml"], ["oats", 15, "g", 1]],
      ["Put the {1} in the blender first, then everything else.", "Blend it for a minute, until it is smooth."],
      ["Brown bananas make it sweeter.", "Spinach about to wilt? This is where it goes. Frozen works too."]),

    M("lenticchie", "Pasta e lenticchie", "m", 30, "g", "bowl", [["lentils", 60, "g"], ["#pasta", 50, "g"], ["carrots|celery", 80, "g"], ["tinnedtomatoes|tomatoes|tomatopaste", 100, "g"], ["onions", 0.5, "", 1], ["rosemary", 1, "sprig", 1]],
      ["Fry the onion and the {2} in small pieces in a little oil.", "Add the lentils, the {3}, the rosemary and three times as much water. Cook for 20 minutes with the lid on.", "Add the pasta and cook it in the same pot, with a splash more water if it needs it."],
      ["The pasta cooks in the soup, so nothing is poured away. Its starch makes it creamy.", "It thickens overnight. Add a splash of water tomorrow."]),
    M("soup", "“Ugly” pumpkin soup", "m", 25, "y", "bowl", [["pumpkin", 250, "g"], ["lentils", 40, "g"], ["onions", 0.5, "", 1], ["ginger", 5, "g", 1], ["seeds|#nut", 10, "g", 1], ["#bread", 1, "slice", 1]],
      ["Cut the pumpkin into pieces. A Hokkaido keeps its skin: it goes soft.", "Cook it with the lentils, the onion and the ginger, just covered with water, for 20 minutes.", "Blend it. Seeds and old bread, fried in cubes, go on top."],
      ["Scarred or oddly shaped pumpkins taste the same. Shops turn them away for their looks, so Point has them delivered from the producer.", "Roast the pumpkin seeds: wash them, dry them, ten minutes at 180 °C.", "Freeze the rest in a jar. Leave two fingers of space at the top."]),
    M("curry", "Chickpea curry with rice", "m", 25, "v", "bowl", [["chickpeas", 120, "g"], ["spinach|kale|frozenspinach|chard", 80, "g"], ["tinnedtomatoes|tomatoes|coconutmilk", 120, "g"], ["rice|basmati", 60, "g"], ["onions", 0.5, "", 1], ["spices", 1, "tsp", 1]],
      ["Fry the onion with the spices in a little oil for a minute.", "Add the chickpeas and the {2}, and let it simmer for 15 minutes.", "Stir in the {1} at the end, and serve it with the rice."],
      ["Keep the water from the tin. It whips into a chocolate mousse.", "One part rice, two parts water, lowest heat, lid on: nothing to pour away."]),
    M("chili", "Chili sin carne", "m", 30, "b", "pan", [["kidneybeans", 120, "g"], ["tinnedtomatoes|tomatoes", 150, "g"], ["peppers|carrots|courgettes", 100, "g"], ["corntin|sweetcorn", 50, "g", 1], ["onions", 0.5, "", 1], ["rice|basmati|#bread", 60, "g"]],
      ["Fry the onion and the {2} in small pieces.", "Add the beans, the {1}, a little cumin and chili. Let it simmer for 20 minutes.", "Serve it with the {5}."],
      ["It tastes even better the next day. Cook double and freeze half.", "The liquid in the tins thickens the sauce. Pour it in too."]),
    M("polenta", "Polenta with mushroom ragù", "m", 25, "r", "bowl", [["polenta", 70, "g"], ["mushrooms", 150, "g"], ["oatdrink|#milk", 100, "ml", 1], ["onions|shallots", 0.5, "", 1], ["thyme|parsley|rosemary", 1, "sprig", 1]],
      ["Stir the polenta into three times as much boiling salted water. A splash of milk makes it softer.", "Fry the onion and the mushrooms in a little oil until brown, with a few herbs.", "Put the ragù on the soft polenta."],
      ["Left-over polenta sets firm. Fry it in slices tomorrow.", "Wrinkled mushrooms brown even better."]),
    M("stirfry", "Tofu stir-fry with noodles", "m", 15, "o", "pan", [["tofu", 100, "g"], ["noodles", 60, "g"], ["cabbage|carrots|broccoli|leek|#veg", 150, "g"], ["soysauce", 1, "tbsp"], ["ginger|garlic", 5, "g", 1]],
      ["Cook the noodles and keep a cup of their water.", "Fry the tofu in cubes until golden, then the {2} in thin strips, very hot.", "Toss in the noodles with the soy sauce and a splash of the water."],
      ["Half a cabbage, a lonely carrot: cut thin, it all fries in two minutes.", "Leek greens and broccoli stalks go in too."]),

    M("baked", "Baked apples", "s", 35, "g", "bowl", [["apples", 1], ["oats|walnuts|hazelnuts|raisins|#nut", 15, "g"], ["cinnamon", 1, "pinch", 1], ["#yog", 50, "g", 1]],
      ["Take out the core and fill the hole with the {1} and a pinch of cinnamon.", "Put them in the oven next to your dinner. It is hot anyway.", "Half an hour at 180 °C. Eat them warm, with a spoon of yoghurt if you have some."],
      ["Wrinkled apples are the sweetest."]),
    M("crumble", "Pear crumble", "s", 35, "y", "bowl", [["pears", 150, "g"], ["oats", 30, "g"], ["flour|oatflour", 15, "g"], ["butter|rapeseedoil", 15, "g"]],
      ["Rub the {3} into the oats and the {2} with a little sugar.", "Cut the pears into a dish, skin on, and put the crumbs on top.", "25 minutes at 180 °C."],
      ["Soft pears are better here than fresh ones.", "Bake it next to something else. The oven is hot anyway."]),
    M("bananabread", "Banana bread", "s", 55, "o", "board", [["bananas", 1], ["flour|oatflour", 60, "g"], ["#yog", 40, "g"], ["walnuts|#nut|darkchocolate", 10, "g", 1]],
      ["Mash the bananas and stir in the yoghurt, the flour and a teaspoon of baking powder.", "Fold in the nuts and bake it at 180 °C until a knife comes out clean."],
      ["The blacker the bananas, the better.", "Freeze it in slices and toast them straight from the freezer."]),
    M("mousse", "Chickpea chocolate mousse", "s", 15, "r", "bowl", [["chickpeas", 0.5, "tin"], ["darkchocolate", 30, "g"], ["mandarins|oranges", 0.5, "", 1]],
      ["Whisk the water from the tin of chickpeas until it is stiff, like egg white.", "Melt the chocolate and fold it in gently.", "Two hours in the fridge. Grate a little mandarin peel on top."],
      ["The water replaces three egg whites. The chickpeas go into tomorrow’s curry.", "Use the peel only if the fruit is untreated."]),
    M("ricepud", "Rice pudding with {2}", "s", 35, "v", "bowl", [["risotto|rice", 40, "g"], ["oatdrink|#milk", 250, "ml"], ["mandarins|oranges", 1], ["cinnamon", 1, "pinch", 1]],
      ["Bring the rice and the {1} to the boil with a pinch of salt and the cinnamon.", "Put the lid on and let it swell on the lowest heat for 30 minutes. Stir now and then.", "Put the {2} on top, in segments."],
      ["Last night’s rice works too. Warm it in the milk for five minutes.", "The last sip of milk in the carton has a good use here."]),
    M("frozen", "Frozen berry yoghurt", "s", 5, "b", "bowl", [["frozenberries|blueberries|raspberries|strawberries", 100, "g"], ["#yog", 80, "g"], ["honey|maplesyrup", 1, "tsp", 1]],
      ["Blend the frozen berries with the yoghurt until it is creamy.", "Eat it straight away, like soft ice cream."],
      ["Freeze berries before they turn soft. Dessert is then always ready."]),
    // not for today, so it is not in Diet: only a suggestion of Point's, as a list of its own. "waste" holds what keeps it safe (advice of the BfR, Germany's food safety institute)
    M("jar", "Sprouts in a jar", "g", 0, "g", "jar", [["broccoliseeds", 1, "tbsp"], ["radishseeds", 1, "tbsp"]],
      ["Wash the small bottle with very hot water. Put in 1 teaspoon of each seed, cover them with water and leave them overnight.", "Put a thin cloth over it with a rubber band and pour the water away. Stand it upside down, a little tilted, in a bright place but not in the sun.", "Every morning and every evening, fill it with fresh water, swirl it and drain it well. Point reminds you.", "After five to seven days they are ready. Then fill the big jar, with 2 teaspoons of each seed."],
      ["Only use seeds sold for sprouting.", "Rinse them well before you eat them, and eat them soon.", "Pregnant, very young, old or ill? Eat them only well cooked: raw sprouts can carry germs."]),
  ];
  // What goes with it: no food is bad, what counts is how much. The opposite of a grade per 100 g, which nobody eats.
  const WITH = {
    soft: ["Two fingers of {f}", "Per 100 g it looks far too sugary. But nobody drinks it by the bottle: two fingers next to your {m} are just right."], sweet: ["One row of {f}", "Per 100 g it looks terrible. One row after your {m} is just right."],
    alc: ["A small glass of {f}", "Not every day, and with a glass of water next to it."], snack: ["A handful of {f}", "The whole bag would be too much. A handful is fine."], fruit: ["{f} for dessert", "One of your two portions of fruit a day."],
  };
  root.Meals = { MEALS, GROUP, WITH };
})(typeof window !== "undefined" ? window : globalThis);
