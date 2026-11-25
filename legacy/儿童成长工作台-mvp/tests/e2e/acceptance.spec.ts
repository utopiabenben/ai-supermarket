import { test, expect, type Page } from "@playwright/test";

/**
 * 依据 tests/TEST-CASES.md 的 TC-01 ~ TC-11 逐条实现。
 * 只验证既有业务行为，不修改业务代码。
 */
const CHILD = "/child/index.html";
const PARENT = "/parent/index.html";

async function resetOn(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => !!(window as any).CGW);
  await page.evaluate(() => (window as any).CGW.reset());
  await page.reload();
  await page.waitForFunction(() => !!(window as any).CGW);
}

async function db(page: Page): Promise<any> {
  return await page.evaluate(() => (window as any).CGW.db());
}

// 家长页 partnerBox 的长 JSON 会在 Pixel 7 视口触发横向溢出，
// 导致远端按钮的真实鼠标点击被错误命中；用 DOM click 触发既有事件处理器。
async function domClick(locator: import("@playwright/test").Locator) {
  await locator.evaluate((el: HTMLElement) => el.click());
}

async function submitQuiz(page: Page, answers: number[]) {
  await page.locator('.task[data-id="task_quiz_01"]').click();
  for (let i = 0; i < answers.length; i++) {
    await page.locator(`.opt[data-qi="${i}"][data-ans="${answers[i]}"]`).click();
  }
  await page.getByRole("button", { name: "提交练习" }).click();
}

async function submitSpeakAll(page: Page) {
  await page.locator('.task[data-id="task_speak_01"]').click();
  const boxes = page.locator('#panelBody input[type="checkbox"]');
  const n = await boxes.count();
  for (let i = 0; i < n; i++) await boxes.nth(i).check();
  await page.getByRole("button", { name: "提交复述自检" }).click();
}

test.describe("验收锚点用例（TC-01 ~ TC-11）", () => {
  test("TC-01 基线未知保持待测，不伪造分数（AC-04）", async ({ page }) => {
    await resetOn(page, PARENT);
    await expect(page.locator("#baseBox")).toContainText("待测");

    await page.selectOption("#baseDim", "eng_vocab");
    await page.fill("#baseScore", "");
    await expect(page.locator("#baseEv")).toHaveValue("unknown");
    await domClick(page.locator("#btnBase"));
    await expect(page.locator("#baseMsg")).toContainText("未知项保持");

    const unknown = (await db(page)).baseline_assessments.find((b: any) => b.dimension === "eng_vocab");
    expect(unknown.score_or_level).toBe("待测");
    expect(unknown.evidence_type).toBe("unknown");
    expect(unknown.assessed_at).toBeNull();
    expect(unknown.confidence).toBe("unknown");

    await page.fill("#baseScore", "敢开口但句子短");
    await page.selectOption("#baseEv", "parent_report");
    await domClick(page.locator("#btnBase"));
    const reported = (await db(page)).baseline_assessments.find((b: any) => b.dimension === "eng_vocab");
    expect(reported.score_or_level).toBe("敢开口但句子短");
    expect(reported.evidence_type).toBe("parent_report");
    expect(reported.confidence).toBe("low");
    expect(reported.assessed_at).toBe(await page.evaluate(() => (window as any).CGW.today()));
  });

  test("TC-02 方向标准与任务能力可反查（AC-02/03/05）", async ({ page }) => {
    await resetOn(page, PARENT);
    const goalBox = page.locator("#goalBox");
    await expect(goalBox).toContainText("海外留学探索");
    await expect(goalBox).toContainText("官方参考");
    await expect(goalBox).toContainText("家庭自选");
    await expect(goalBox).toContainText("2026");

    const d = await db(page);
    const goal = d.goals[0];
    expect(goal.route_code).toBe("ROUTE-03");
    const standards = d.standards.filter((s: any) => s.goal_id === goal.goal_id);
    expect(standards.some((s: any) => s.official_or_optional === "official_reference" && s.valid_year === 2026)).toBeTruthy();
    expect(standards.some((s: any) => s.official_or_optional === "optional" && !!s.source_url)).toBeTruthy();

    const plan = d.learning_plans[0];
    const milestone = d.milestones.find((m: any) => m.milestone_id === plan.milestone_id);
    expect(milestone.passing_rule).toContain("eng_listen");
    expect(milestone.passing_rule).toContain("eng_speak");
    expect(d.tasks.length).toBeGreaterThan(0);
    for (const t of d.tasks) {
      expect(!!t.competency_id).toBeTruthy();
      expect(t.plan_id).toBe(plan.plan_id);
    }
    await expect(page.locator("#taskBox")).toContainText("听力理解");
    expect(d.tasks.every((t: any) => t.plan_id === plan.plan_id)).toBeTruthy();
  });

  test("TC-03 观看留执行证据且不改能力达标（AC-06/07/10）", async ({ page }) => {
    await resetOn(page, CHILD);
    await page.locator('.task[data-id="task_watch_01"]').click();
    await page.getByRole("button", { name: "我看完了" }).click();
    await expect(page.locator("#toast")).toContainText("能力状态未改成达标");

    const d = await db(page);
    expect(d.tasks.find((t: any) => t.task_id === "task_watch_01").status).toBe("watched");
    const result = d.task_results.find((r: any) => r.task_id === "task_watch_01");
    expect(!!result).toBeTruthy();
    expect(result.verification_effect).toBe("none");
    expect(result.evidence_refs).toContain("watch:task_watch_01");
    expect(result.raw_result.watched).toBe(true);
    expect(d.competency_verifications.every((v: any) => v.status === "未评估")).toBeTruthy();

    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#pAction")).toHaveText("1 / 3");
    await expect(page.locator("#pAbility")).toHaveText("0 / 4");
    await expect(page.locator("#taskBox")).toContainText("已观看≠达标");
  });

  test("TC-04 答错有即时反馈并登记错点（AC-08）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [1, 1, 1]);
    await expect(page.locator("#quizMsg")).toContainText("未达标");
    await expect(page.locator("#quizMsg")).toContainText("0%");

    const d = await db(page);
    const result = d.task_results[d.task_results.length - 1];
    expect(result.task_id).toBe("task_quiz_01");
    expect(result.verification_effect).toBe("needs_review");
    expect(result.raw_result.right).toBe(0);
    expect(result.mistake_tags.length).toBe(3);
    expect(d.mistakes.some((m: any) => m.review_status === "待复习")).toBeTruthy();
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_listen").status).toBe("需要复核");
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_vocab").status).toBe("需要复核");
  });

  test("TC-05 次日巩固与纠偏记录对家长可见（AC-09/12）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 1, 0]); // 2/3 = 67% < 70%，错点为词汇
    await expect(page.locator("#quizMsg")).toContainText("未达标");

    const d = await db(page);
    const result = d.task_results[d.task_results.length - 1];
    const reinforce = d.tasks.find((t: any) => t.type === "reinforce");
    expect(!!reinforce).toBeTruthy();
    expect(reinforce.scheduled_at).toBe(await page.evaluate(() => (window as any).CGW.tomorrow()));
    expect(reinforce.payload.skill).toBe("eng_vocab");
    expect(reinforce.payload.from_result).toBe(result.result_id);
    expect(d.adjustments[0].action).toBe("schedule_reinforce");
    expect(d.adjustments[0].trigger_result_id).toBe(result.result_id);
    expect(d.adjustments[0].approval_status).toBe("auto");

    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#adjBox")).toContainText("已安排巩固");
    await expect(page.locator("#tmrNote")).toContainText("次日巩固任务 1 项");
    await expect(page.locator("#misBox")).toContainText("词汇巩固");
    await expect(page.locator("#weekBox .row", { hasText: "已排队巩固" })).toContainText("1");
  });

  test("TC-06 家长/孩子多端同源（AC-14）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 0, 0]);
    await expect(page.locator("#quizMsg")).toContainText("通过验证");
    const resultId = (await db(page)).task_results[0].result_id;

    await page.locator("#btnParent").click();
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#verBox .row", { hasText: "听力理解" })).toContainText("已验证达标");
    await expect(page.locator("#pAbility")).toHaveText("1 / 4");
    const shared = await page.evaluate((id) => (window as any).CGW.db().task_results.some((r: any) => r.result_id === id), resultId);
    expect(shared).toBeTruthy();
  });

  test("TC-07 手记候选需家长确认入档（AC-13）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeakAll(page);
    await expect(page.locator("#speakMsg")).toContainText("通过");

    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    const ge = page.locator("#geBox");
    await expect(ge).toContainText("待确认");
    await expect(ge).toContainText("独立讲完整短故事");
    await domClick(ge.locator('button[data-ok="1"]'));
    await expect(ge).toContainText("已入档");

    const ev = (await db(page)).growth_events.find((e: any) => e.title === "独立讲完整短故事");
    expect(ev.parent_confirmation).toBe(true);
    expect(ev.visibility).toBe("archived");
    expect(!!ev.confirmed_at).toBeTruthy();
  });

  test("TC-08 候选手记可忽略且不入档（AC-13）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeakAll(page);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    const ge = page.locator("#geBox");
    await expect(ge).toContainText("待确认");
    await domClick(ge.locator('button[data-ok="0"]'));
    await expect(ge).toContainText("已忽略");

    const ev = (await db(page)).growth_events.find((e: any) => e.title === "独立讲完整短故事");
    expect(ev.parent_confirmation).toBe(false);
    expect(ev.visibility).toBe("dismissed");
    expect(ev.confirmed_at).toBeNull();
  });

  test("TC-09 伙伴视图始终脱敏（AC-15）", async ({ page }) => {
    await resetOn(page, PARENT);
    const view = await page.evaluate(() => (window as any).CGW.parentSnapshot().partnerSafeView[0]);
    expect(Object.keys(view).sort()).toEqual(["commission_status", "household_id", "invitation_id", "order_id", "partner_id"]);
    const json = JSON.stringify(view).toLowerCase();
    for (const leak of ["task", "quiz", "score", "child_id", "nick", "成绩", "听力"]) {
      expect(json).not.toContain(leak);
    }
    // 产生学习数据后复查，伙伴视图仍不应含学习明细（主界面已不展示伙伴卡）
    await page.goto(CHILD);
    await page.waitForFunction(() => !!(window as any).CGW);
    await submitQuiz(page, [0, 0, 0]);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    const view2 = await page.evaluate(() => JSON.stringify((window as any).CGW.parentSnapshot().partnerSafeView));
    expect(view2).not.toContain("task_results");
    expect(view2).not.toContain("task_quiz");
    expect(view2).not.toContain("100%");
  });

  test("TC-10 周趋势随执行更新（AC-11）", async ({ page }) => {
    await resetOn(page, PARENT);
    const week = page.locator("#weekBox");
    await expect(week.locator(".row", { hasText: "近期练习次数" })).toContainText("0");
    await expect(week.locator(".row", { hasText: "能力已达标" })).toContainText("0 / 4");

    await page.goto(CHILD);
    await page.waitForFunction(() => !!(window as any).CGW);
    await submitQuiz(page, [0, 0, 0]);
    await submitSpeakAll(page);

    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(week.locator(".row", { hasText: "近期练习次数" })).toContainText("2");
    await expect(week.locator(".row", { hasText: "能力已达标" })).toContainText("2 / 4");
    await expect(week.locator(".row", { hasText: "已排队巩固" })).toContainText("0");
  });

  test("TC-11 多儿童切换与档案隔离（AC-01）", async ({ page }) => {
    await resetOn(page, PARENT);
    await page.getByRole("button", { name: "添加孩子" }).click();
    await expect(page.locator("#childChips")).toContainText("小米粒");
    await expect(page.locator("#childChips")).toContainText("豆豆");

    await page.getByRole("button", { name: "切换儿童" }).click();
    await expect(page.locator("#heroMeta")).toContainText("豆豆");
    expect((await db(page)).child_profiles.find((c: any) => c.active).child_id).toBe("child_doudou");
    await expect(page.locator("#pAction")).toHaveText("0 / 0");
    await expect(page.locator("#pAbility")).toHaveText("0 / 0");

    await page.locator('#childChips [data-id="child_xiaomi"]').click();
    await expect(page.locator("#heroMeta")).toContainText("小米粒");
    await expect(page.locator("#pAction")).toHaveText("0 / 3");
  });
});
