const DataModel = require("../bin/10e11eDataModel");
const {roszParse} = require("../bin/roszParser");

function weaponWith(keywords) {
    const weapon = new DataModel.Weapon("Test gun", '24"', 1, "3+", 4, 0, 1);
    for (const keyword of keywords) {
        weapon.addAbility(new DataModel.Ability(keyword, "", []));
    }
    weapon.completeParse();
    return weapon;
}

test("keywords without rules text are not repeated as special abilities", () => {
    expect(weaponWith(["Anti-infantry 4+", "Devastating Wounds", "Rapid Fire 1"]).abilities)
        .toBe("Anti-infantry 4+, Devastating Wounds, Rapid Fire 1");
    expect(weaponWith(["Assault", "Sustained Hits D3"]).abilities)
        .toBe("Assault, Sustained Hits D3");
    expect(weaponWith(["Psychic"]).abilities).toBe("Psychic");
});

const ROSTER_10E = (unitInner) => `<?xml version="1.0" encoding="UTF-8"?>
<roster id="r" name="t" gameSystemId="sys-352e-adc2-7639-d6a9" xmlns="http://www.battlescribe.net/schema/rosterSchema">
  <forces><force id="f" name="Army Roster" catalogueName="Test"><selections>
    <selection id="s1" name="Lonely Model" number="1" type="model">${unitInner}</selection>
  </selections></force></forces></roster>`;

test("a unit with no categories or rule descriptions still parses", () => {
    const roster = roszParse(Buffer.from(ROSTER_10E(
        `<rules><rule id="r1" name="Deep Strike"/></rules>`)));
    const unit = [...roster.units.values()][0];
    expect(unit.name).toBe("Lonely Model");
    expect(unit.abilities.has("Deep Strike")).toBe(true);
});
