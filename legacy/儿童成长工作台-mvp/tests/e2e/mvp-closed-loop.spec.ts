import { test, expect } from "@playwright/test";

async function resetOn(page: import("@playwright/test").Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => !!(window as any).CGW);
  await page.evaluate(() => (window as any).CGW.reset());
  await page.reload();
  await page.waitForFunction(() => !!(window as any).CGW);
}

test.describe("MVP 目标闭环", () => {
  test("观看 ≠ 达标", async ({ page }) => {
    await resetOn(page, "/child/index.html");
    await page.locator('.task[data-id="task_watch_01"]').click();
    await page.getByRole("button", { name: "我看完了" }).click();
    await expect(page.locator("#toast")).toContainText("能力状态未改成达标");

    await page.goto("/parent/index.html");
    await page.waitForFunction(() => !!(window as any).CGW);
    const listenRow = page.locator("#verBox .row", { hasText: "听力理解" });
    await expect(listenRow).toBeVisible();
    await expect(listenRow).not.toContainText("已验证达标");
    await expect(page.locator("#taskBox")).toContainText("已观看≠达标");
  });

  test("答错理解题 → 需要复核 + 次日巩固", async ({ page }) => {
    await resetOn(page, "/child/index.html");
    await page.locator('.task[data-id="task_quiz_01"]').click();
    await expect(page.getByRole("button", { name: "提交练习" })).toBeVisible();

    // 每题选错误项（index 1）
    for (let i = 0; i < 3; i++) {
      await page.locator(`.opt[data-qi="${i}"][data-ans="1"]`).click();
    }
    await page.getByRole("button", { name: "提交练习" }).click();
    await expect(page.locator("#quizMsg")).toContainText("未达标", { timeout: 10_000 });
    await expect(page.locator("#quizMsg")).toContainText("巩固");

    await page.goto("/parent/index.html");
    await page.waitForFunction(() => !!(window as any).CGW);
    const listenRow = page.locator("#verBox .row", { hasText: "听力理解" });
    await expect(listenRow).toContainText("需要复核");
    await expect(page.locator("#adjBox")).toContainText("已安排巩固");
    await expect(page.locator("#tmrNote")).toContainText("次日巩固任务");
    await expect(page.locator("#misBox")).not.toContainText("暂无错题");
  });

  test("答对理解题 → 已验证达标并可确认手记", async ({ page }) => {
    await resetOn(page, "/child/index.html");
    await page.locator('.task[data-id="task_quiz_01"]').click();
    await expect(page.getByRole("button", { name: "提交练习" })).toBeVisible();
    for (let i = 0; i < 3; i++) {
      await page.locator(`.opt[data-qi="${i}"][data-ans="0"]`).click();
    }
    await page.getByRole("button", { name: "提交练习" }).click();
    await expect(page.locator("#quizMsg")).toContainText("通过验证", { timeout: 10_000 });

    await page.goto("/parent/index.html");
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#verBox .row", { hasText: "听力理解" })).toContainText("已验证达标");
    await expect(page.locator("#geBox")).toContainText("首次完成英语理解验证");

    await page.evaluate(() => {
      const CGW = (window as any).CGW;
      const ev = CGW.db().growth_events.find((e: any) => e.visibility === "candidate");
      if (!ev) throw new Error("missing growth candidate");
      CGW.confirmGrowthEvent(ev.event_id, true);
    });
    await page.evaluate(() => {
      // 触发家长页重绘
      location.reload();
    });
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#geBox")).toContainText("已入档");
  });

  test("复述自检通过更新口语验证", async ({ page }) => {
    await resetOn(page, "/child/index.html");
    await page.locator('.task[data-id="task_speak_01"]').click();
    await expect(page.getByRole("button", { name: "提交复述自检" })).toBeVisible();
    const boxes = page.locator('#panelBody input[type="checkbox"]');
    const n = await boxes.count();
    for (let i = 0; i < n; i++) await boxes.nth(i).check();
    await page.getByRole("button", { name: "提交复述自检" }).click();
    await expect(page.locator("#speakMsg")).toContainText("通过", { timeout: 10_000 });

    await page.goto("/parent/index.html");
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#verBox .row", { hasText: "口头复述" })).toContainText("已验证达标");
  });
});
