jest.mock("mendix/filters/builders");
import { and, attribute, contains, equals, literal, or, startsWith } from "mendix/filters/builders";
import { attrId, listAttribute, ListValueServer, obj } from "../src/main";

const fruits = { a: "Apple", b: "Banana", c: "Cherry", d: "Blueberry" } as Record<string, string>;
const items = Object.keys(fruits).map(key => obj(key));
const name = listAttribute<string>(item => fruits[item.id.slice(-1)], attrId("name"));
const code = listAttribute<string>(item => `c_${item.id.slice(-1)}`, attrId("code"));

function names(server: ListValueServer): string[] | undefined {
    return server.view().items?.map(item => fruits[item.id.slice(-1)]);
}

describe("ListValueServer", () => {
    it("lists every item until the widget sets a limit", () => {
        const server = new ListValueServer(items);

        expect(names(server)).toEqual(["Apple", "Banana", "Cherry", "Blueberry"]);
        expect(server.view().hasMoreItems).toBe(false);
    });

    it("answers setLimit with that many items and reports more", () => {
        const server = new ListValueServer(items);

        server.view().setLimit(2);

        expect(names(server)).toEqual(["Apple", "Banana"]);
        expect(server.view().limit).toBe(2);
        expect(server.view().hasMoreItems).toBe(true);
    });

    it("answers setFilter with the matching items, ignoring case in string functions", () => {
        const server = new ListValueServer(items, { attributes: [name, code] });

        server.view().setFilter(contains(attribute(name.id), literal("an")));
        expect(names(server)).toEqual(["Banana"]);

        server.view().setFilter(startsWith(attribute(name.id), literal("b")));
        expect(names(server)).toEqual(["Banana", "Blueberry"]);

        server
            .view()
            .setFilter(or(equals(attribute(code.id), literal("c_a")), equals(attribute(code.id), literal("c_c"))));
        expect(names(server)).toEqual(["Apple", "Cherry"]);

        server
            .view()
            .setFilter(and(startsWith(attribute(name.id), literal("b")), contains(attribute(name.id), literal("r"))));
        expect(names(server)).toEqual(["Blueberry"]);
    });

    it("applies the limit to the matching items and hands the filter back on the list", () => {
        const server = new ListValueServer(items, { attributes: [name] });
        const filter = startsWith(attribute(name.id), literal("b"));

        server.view().setFilter(filter);
        server.view().setLimit(1);

        expect(names(server)).toEqual(["Banana"]);
        expect(server.view().hasMoreItems).toBe(true);
        expect(server.view().filter).toBe(filter);
    });

    it("keeps the view's identity until something changes", () => {
        const server = new ListValueServer(items);
        const first = server.view();

        expect(server.view()).toBe(first);

        first.setLimit(2);

        expect(server.view()).not.toBe(first);
    });

    it("holds a change as loading until it responds, when deferred", () => {
        const server = new ListValueServer(items, { deferred: true });

        server.view().setLimit(2);

        expect(server.view().status).toBe("loading");
        expect(server.view().items).toBeUndefined();

        server.respond();

        expect(server.view().status).toBe("available");
        expect(names(server)).toEqual(["Apple", "Banana"]);
    });

    it("fails loudly for a filter on an attribute it was not given", () => {
        const server = new ListValueServer(items);

        server.view().setFilter(contains(attribute(name.id), literal("a")));

        expect(() => server.view()).toThrow(/has no attribute attr_name/);
    });
});
