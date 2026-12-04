import { fillTemplate, firstNameOf } from "./templates";

describe("fillTemplate", () => {
  it("drops the business name and the sender's first name into the braces", () => {
    expect(
      fillTemplate("Hi {business}, it's {me}.", {
        business: "Glam Nails",
        me: "Sam",
      }),
    ).toBe("Hi Glam Nails, it's Sam.");
  });

  it("leaves an unknown placeholder alone so the typo shows in the preview", () => {
    expect(fillTemplate("Hi {bizness}", { business: "Glam Nails" })).toBe(
      "Hi {bizness}",
    );
  });

  it("keeps {me} when the sender's name is not known", () => {
    expect(fillTemplate("It's {me}", { business: "Glam Nails" })).toBe(
      "It's {me}",
    );
  });
});

describe("firstNameOf", () => {
  it("takes the first word of a full name", () => {
    expect(firstNameOf("Sam Rivera")).toBe("Sam");
    expect(firstNameOf(undefined)).toBe("");
  });
});
