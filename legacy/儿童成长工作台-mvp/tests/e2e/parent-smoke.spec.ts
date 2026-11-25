import { test, expect } from "@playwright/test";

async function reset(page: import("@playwright/test").Page, path = "/parent/index.html") {
  await page.goto(path);
  await page.waitForFunction(() => !!(window as any).CGW);
  await page.evaluate(() => (window as any).CGW.reset());
  await page.reload();
  await page.waitForFunction(() => !!(window as any).CGW);
}

test.describe("家长端冒烟", () => {
  test.beforeEach(async ({ page }) => {
    await reset(page);
  });

  test("三分栏与目标标准可见", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "儿童成长工作台" })).toBeVisible();
    await expect(page.locator("#pAction")).not.toHaveText("—");
    await expect(page.locator("#pAbility")).not.toHaveText("—");
    await expect(page.locator("#pGap")).not.toHaveText("—");
    await expect(page.locator("#goalBox")).toContainText("海外留学探索");
    await expect(page.locator("#goalBox .tag.warn").filter({ hasText: "家庭自选" })).toBeVisible();
    await expect(page.locator("#baseBox")).toContainText("待测");
    await expect(page.locator("#devPanel")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("开发者面板");
    await expect(page.locator("body")).not.toContainText("渠道伙伴");
  });

  test("多儿童切换与伙伴数据脱敏", async ({ page }) => {
    await page.getByRole("button", { name: "添加孩子" }).click();
    await expect(page.getByRole("button", { name: "豆豆" })).toBeVisible();
    await page.getByRole("button", { name: "豆豆" }).click();
    await expect(page.locator("#heroMeta")).toContainText("豆豆");
    const safe = await page.evaluate(() => {
      const v = (window as any).CGW.parentSnapshot().partnerSafeView[0];
      return {
        hasPartner: !!v?.partner_id,
        keys: Object.keys(v || {}),
        blob: JSON.stringify(v),
      };
    });
    expect(safe.hasPartner).toBe(true);
    expect(safe.keys.sort()).toEqual(
      ["commission_status", "household_id", "invitation_id", "order_id", "partner_id"].sort()
    );
    expect(safe.blob).not.toContain("task_quiz");
  });

  test("BUG-001 页面不横向溢出且手记按钮可点", async ({ page }) => {
    await page.evaluate(() => {
      const CGW = (window as any).CGW;
      const data = CGW.db();
      data.growth_events.unshift({
        event_id: "ge_bug001",
        child_id: CGW.activeChild().child_id,
        title: "BUG001 可达性校验",
        linked_evidence_refs: [],
        parent_confirmation: false,
        visibility: "candidate",
        created_at: new Date().toISOString(),
      });
      localStorage.setItem("cgw_mvp_v1", JSON.stringify(data));
    });
    await page.reload();
    await page.waitForFunction(() => !!(window as any).CGW);

    const overflow = await page.evaluate(() => {
      const phone = document.querySelector(".phone") as HTMLElement;
      return {
        phoneScroll: phone.scrollWidth > phone.clientWidth + 1,
        docScroll: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    expect(overflow.phoneScroll, "phone 横向溢出").toBe(false);
    expect(overflow.docScroll, "文档横向溢出").toBe(false);

    const btn = page.locator("#geBox").getByRole("button", { name: "确认入档" }).first();
    await btn.scrollIntoViewIfNeeded();
    await btn.click({ trial: false, force: false });
    await expect(page.locator("#geBox")).toContainText("已入档");
  });

  test("页面不出现开发调试文案", async ({ page }) => {
    await expect(page.locator("#partnerBox")).toHaveCount(0);
    await expect(page.locator("#tplBox")).toHaveCount(0);
    await expect(page.locator("#miaoBox")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("AI小喵并入桥");
    await expect(page.locator("body")).not.toContainText("重置演示");
  });
});
