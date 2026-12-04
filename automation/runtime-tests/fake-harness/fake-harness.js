// A harness with two atoms (count, label) and actions that change them now, later or in bursts.
// ?name=<name> sets its name (default "fake"); ?readyAfter=<ms> delays `ready` (default 200).
(() => {
    const params = new URLSearchParams(location.search);
    const name = params.get("name") ?? "fake";
    const readyAfter = Number(params.get("readyAfter") ?? 200);
    const state = { count: 0, label: "initial" };
    let seq = 0;

    const harness = {
        ready: false,
        atoms: ["count", "label"],
        actions: ["increment", "setLabel", "setCountLater", "burst", "receiveProps", "fail", "double"],
        log: [],
        props: 0,
        snapshot: () => ({ ...state }),
        call(action, ...args) {
            if (!harness.actions.includes(action)) {
                throw new Error(`unknown action ${action}`);
            }
            return actions[action](...args);
        },
        reset() {
            harness.log = [];
        }
    };

    function set(atom, value) {
        if (state[atom] === value) {
            return;
        }
        state[atom] = value;
        harness.log.push({ seq: seq++, t: performance.now(), atom, value });
    }

    const actions = {
        increment: (by = 1) => {
            set("count", state.count + by);
            return state.count;
        },
        setLabel: label => set("label", label),
        setCountLater: (value, ms) => {
            setTimeout(() => set("count", value), ms);
        },
        burst: (times, intervalMs) => {
            for (let i = 1; i <= times; i++) {
                setTimeout(() => set("count", state.count + 1), i * intervalMs);
            }
        },
        receiveProps: () => {
            harness.props += 1;
        },
        fail: () => {
            throw new Error("fake failure");
        },
        double: value => new Promise(resolve => setTimeout(() => resolve(value * 2), 50))
    };

    window.__harness = { ...window.__harness, [name]: harness };
    setTimeout(() => {
        harness.log.push({ seq: seq++, t: performance.now(), atom: "count", value: state.count });
        harness.log.push({ seq: seq++, t: performance.now(), atom: "label", value: state.label });
        harness.props = 1;
        harness.ready = true;
    }, readyAfter);
})();
