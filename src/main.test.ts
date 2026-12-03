import startupDocument from "../index.html?raw";

test("the startup document declares dark appearance before app JavaScript can run", () => {
  const document = new DOMParser().parseFromString(startupDocument, "text/html");
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  expect(document.documentElement.style.colorScheme).toBe("dark");
});
