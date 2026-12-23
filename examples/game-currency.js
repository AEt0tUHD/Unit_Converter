import { UnitConverter } from "../src/index.js";
const game = new UnitConverter({ defaults: false });
game.addCategory("currency", { baseUnit: "coin" });
game.addUnit("coin", { category: "currency", factor: 1 });
game.addUnit("gold", { category: "currency", factor: 10 });
game.addUnit("diamond", { category: "currency", factor: 100 });
console.log(game.convert(3, "diamond", "coin")); // 300
