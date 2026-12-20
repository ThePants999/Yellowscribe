const request = require("supertest");
const fs = require("fs");
const path = require("path");
const {server, loadModules} = require("../service");

beforeAll(() => loadModules());

test("get_army_by_id rejects codes that are not 8 hex characters", async () => {
    const res = await request(server).get("/get_army_by_id?id=../package");
    expect(res.status).toBe(404);
    expect(res.text).not.toContain("Elastic-Beanstalk-Sample-App");
});

test("getArmyCode without a modules param stores the roster and replies once", async () => {
    const res = await request(server)
        .post("/getArmyCode")
        .send(JSON.stringify({edition: "10e", order: [], units: {}}));
    expect(res.status).toBe(200);
    const code = JSON.parse(res.text).code;
    const stored = path.join(__dirname, "..", "files", `${code}.json`);
    expect(fs.existsSync(stored)).toBe(true);
    fs.unlinkSync(stored);
});

test("getFormattedArmy without a filename falls back to the rosz parser", async () => {
    const roster = fs.readFileSync(path.join(__dirname, "../samples", "sample-hemlock.ros"));
    const res = await request(server).post("/getFormattedArmy").send(roster);
    expect(res.status).toBe(200);
});
