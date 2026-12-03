import startupDocument from "../index.html?raw";

test("the startup document loads the global appearance stylesheet before app JavaScript", () => {
  const document = new DOMParser().parseFromString(startupDocument, "text/html");
  const stylesheet = document.querySelector('link[rel="stylesheet"]');
  const appScript = document.querySelector('script[type="module"]');
  expect(stylesheet?.getAttribute("href")).toBe("/src/index.css");
  expect(
    stylesheet!.compareDocumentPosition(appScript!) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(document.documentElement.classList.contains("dark")).toBe(false);
  expect(document.documentElement.style.colorScheme).toBe("");
});
