import assert from "node:assert/strict"

// Restrict to the active Sonner title: detail pages include the same copy in source listings.
export async function expectToast(demo, message, previous = message) {
  const page = demo.page()
  const titles = page
    .locator(
      "[data-sonner-toast][data-visible=true][data-mounted=true]:not([data-removed=true]) [data-title]:visible"
    )
    .and(page.getByText(message, { exact: true }))
  await titles.waitFor()
  assert.equal(await titles.count(), 1, message)
  assert.ok(
    await titles.evaluate(
      (node) =>
        !!node.closest(
          "[data-sonner-toaster][data-y-position=bottom][data-x-position=center]"
        ) &&
        !!node.closest("[aria-live=polite]") &&
        !node.closest("[aria-hidden=true], [data-ui-demo]")
    ),
    "Expected a live bottom-center global notification: " + message
  )
  for (const label of new Set([message, previous]))
    assert.equal(await demo.getByText(label, { exact: true }).count(), 0, label)
  return titles
}
