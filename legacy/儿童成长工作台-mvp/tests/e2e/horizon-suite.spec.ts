import { test, expect, type Page, type Locator } from "@playwright/test";

/**
 * Horizon QA 套件：逐条实现 tests/docs/01-WEB-TEST-CASES.md（TC-WEB-001~018）
 * 与 tests/docs/02-SECURITY-TEST-CASES.md（TC-SEC-001~003）。
 * 用例文档是唯一权威来源；本文件只做执行实现，不改业务代码。
 */
const CHILD = "/child/index.html";
const PARENT = "/parent/index.html";
const STORE = "cgw_mvp_v1";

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

// 家长页 partnerBox 长 JSON 在 Pixel 7 触发横向溢出，远端按钮真实点击会被拦截；
// 除 TC-WEB-018 专门验证该缺陷外，其余用例用 DOM click 走同一事件处理器。
async function domClick(locator: Locator) {
  await locator.evaluate((el: HTMLElement) => el.click());
}

async function submitQuiz(page: Page, answers: number[]) {
  await page.locator('.task[data-id="task_quiz_01"]').click();
  for (let i = 0; i < answers.length; i++) {
    await page.locator(`.opt[data-qi="${i}"][data-ans="${answers[i]}"]`).click();
  }
  await page.getByRole("button", { name: "提交练习" }).click();
}

async function submitSpeak(page: Page, checked: number) {
  await page.locator('.task[data-id="task_speak_01"]').click();
  const boxes = page.locator('#panelBody input[type="checkbox"]');
  const n = await boxes.count();
  for (let i = 0; i < checked; i++) await boxes.nth(i).check();
  await page.getByRole("button", { name: "提交复述自检" }).click();
}

test.describe("Horizon · 功能/UI/数据层（TC-WEB）", () => {
  test("TC-WEB-001 观看完成只记执行，不改能力验证", async ({ page }) => {
    await resetOn(page, CHILD);
    await page.locator('.task[data-id="task_watch_01"]').click();
    await page.getByRole("button", { name: "我看完了" }).click();
    await expect(page.locator("#toast")).toContainText("能力状态未改成达标");
    const d = await db(page);
    expect(d.tasks.find((t: any) => t.task_id === "task_watch_01").status).toBe("watched");
    const r = d.task_results.find((x: any) => x.task_id === "task_watch_01");
    expect(r.verification_effect).toBe("none");
    expect(r.evidence_refs).toContain("watch:task_watch_01");
    expect(d.competency_verifications.every((v: any) => v.status === "未评估")).toBeTruthy();
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#pAction")).toHaveText("1 / 3");
    await expect(page.locator("#pAbility")).toHaveText("0 / 4");
    await expect(page.locator("#taskBox")).toContainText("已观看≠达标");
  });

  test("TC-WEB-002 理解题全对触发达标与手记候选", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 0, 0]);
    await expect(page.locator("#quizMsg")).toContainText("通过验证");
    await expect(page.locator("#quizMsg")).toContainText("100%");
    const d = await db(page);
    const r = d.task_results[d.task_results.length - 1];
    expect(r.verification_effect).toBe("pass");
    expect(r.raw_result.right).toBe(3);
    expect(r.raw_result.score).toBe(1);
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_listen").status).toBe("已验证达标");
    expect(d.growth_events.some((e: any) => e.title === "首次完成英语理解验证" && e.visibility === "candidate")).toBeTruthy();
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#verBox .row", { hasText: "听力理解" })).toContainText("已验证达标");
    await expect(page.locator("#geBox")).toContainText("待确认");
  });

  test("TC-WEB-003 理解题 2/3 未达标，生成次日巩固与错点", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 1, 0]);
    await expect(page.locator("#quizMsg")).toContainText("未达标");
    await expect(page.locator("#quizMsg")).toContainText("67%");
    const d = await db(page);
    const result = d.task_results[d.task_results.length - 1];
    const reinforce = d.tasks.find((t: any) => t.type === "reinforce");
    expect(reinforce.scheduled_at).toBe(await page.evaluate(() => (window as any).CGW.tomorrow()));
    expect(reinforce.payload.skill).toBe("eng_vocab");
    expect(reinforce.payload.from_result).toBe(result.result_id);
    expect(d.adjustments[0].action).toBe("schedule_reinforce");
    expect(d.adjustments[0].approval_status).toBe("auto");
    expect(d.mistakes.some((m: any) => m.review_status === "待复习")).toBeTruthy();
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_vocab").status).toBe("需要复核");
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#adjBox")).toContainText("已安排巩固");
    await expect(page.locator("#tmrNote")).toContainText("次日巩固任务 1 项");
    await expect(page.locator("#misBox")).toContainText("词汇巩固");
    await expect(page.locator("#weekBox .row", { hasText: "已排队巩固" })).toContainText("1");
  });

  test("TC-WEB-004 复述自检全勾更新口语验证", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeak(page, 3);
    await expect(page.locator("#speakMsg")).toContainText("通过");
    await expect(page.locator("#speakMsg")).toContainText("100%");
    const d = await db(page);
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_speak").status).toBe("已验证达标");
    expect(d.task_results[d.task_results.length - 1].verification_effect).toBe("pass");
    expect(d.growth_events.some((e: any) => e.title === "独立讲完整短故事")).toBeTruthy();
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#verBox .row", { hasText: "口头复述" })).toContainText("已验证达标");
  });

  test("TC-WEB-005 复述自检未全勾，产生巩固与错题", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeak(page, 1);
    await expect(page.locator("#speakMsg")).toContainText("还差一点点");
    await expect(page.locator("#speakMsg")).toContainText("33%");
    const d = await db(page);
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_speak").status).toBe("需要复核");
    const reinforce = d.tasks.find((t: any) => t.type === "reinforce");
    expect(reinforce.payload.skill).toBe("复述不完整");
    expect(d.mistakes.some((m: any) => m.knowledge === "eng_speak" && m.review_status === "待复习")).toBeTruthy();
  });

  test("TC-WEB-006 次日巩固通过后更新能力验证", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 1, 0]);
    const reinforceId = await page.evaluate((key) => {
      const d = (window as any).CGW.db();
      const t = d.tasks.filter((x: any) => x.type === "reinforce")[0];
      t.scheduled_at = (window as any).CGW.today();
      localStorage.setItem(key, JSON.stringify(d));
      return t.task_id;
    }, STORE);
    await page.reload();
    await page.waitForFunction(() => !!(window as any).CGW);
    await page.locator(`.task[data-id="${reinforceId}"]`).click();
    await page.getByRole("button", { name: "这次练会了" }).click();
    const d = await db(page);
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_vocab").status).toBe("已验证达标");
    const r = d.task_results[d.task_results.length - 1];
    expect(r.verification_effect).toBe("pass");
    expect(r.raw_result.passed).toBe(true);
    expect(d.tasks.find((t: any) => t.task_id === reinforceId).status).toBe("done");
  });

  test("TC-WEB-007 家长确认候选手记后入档", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeak(page, 3);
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

  test("TC-WEB-008 家长忽略候选手记，不入档", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeak(page, 3);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    const ge = page.locator("#geBox");
    await domClick(ge.locator('button[data-ok="0"]'));
    await expect(ge).toContainText("已忽略");
    const ev = (await db(page)).growth_events.find((e: any) => e.title === "独立讲完整短故事");
    expect(ev.parent_confirmation).toBe(false);
    expect(ev.visibility).toBe("dismissed");
    expect(ev.confirmed_at).toBeNull();
  });

  test("TC-WEB-009 任务可反查目标、能力与计划", async ({ page }) => {
    await resetOn(page, PARENT);
    const d = await db(page);
    const goal = d.goals[0];
    const standards = d.standards.filter((s: any) => s.goal_id === goal.goal_id);
    const plan = d.learning_plans[0];
    const milestone = d.milestones.find((m: any) => m.milestone_id === plan.milestone_id);
    expect(d.tasks.length).toBeGreaterThan(0);
    for (const t of d.tasks) {
      expect(!!t.competency_id).toBeTruthy();
      expect(t.plan_id).toBe(plan.plan_id);
    }
    expect(milestone.passing_rule).toContain("eng_listen");
    expect(milestone.passing_rule).toContain("eng_speak");
    expect(standards.some((s: any) => s.official_or_optional === "official_reference" && s.valid_year === 2026)).toBeTruthy();
    expect(standards.some((s: any) => s.official_or_optional === "optional" && !!s.source_url)).toBeTruthy();
    await expect(page.locator("#taskBox")).toContainText("听力理解");
    expect(d.tasks.every((t: any) => t.plan_id === plan.plan_id)).toBeTruthy();
    await expect(page.locator("#goalBox")).toContainText("海外留学探索");
  });

  test("TC-WEB-010 未知基线保持待测，不伪造分数", async ({ page }) => {
    await resetOn(page, PARENT);
    await page.selectOption("#baseDim", "eng_vocab");
    await page.fill("#baseScore", "");
    await expect(page.locator("#baseEv")).toHaveValue("unknown");
    await domClick(page.locator("#btnBase"));
    await expect(page.locator("#baseMsg")).toContainText("未知项保持");
    const row = (await db(page)).baseline_assessments.find((b: any) => b.dimension === "eng_vocab");
    expect(row.score_or_level).toBe("待测");
    expect(row.evidence_type).toBe("unknown");
    expect(row.assessed_at).toBeNull();
    expect(row.confidence).toBe("unknown");
    await expect(page.locator("#baseBox")).toContainText("待测");
  });

  test("TC-WEB-011 基线填真实值记录证据类型与置信度", async ({ page }) => {
    await resetOn(page, PARENT);
    await page.selectOption("#baseDim", "eng_vocab");
    await page.fill("#baseScore", "敢开口但句子短");
    await page.selectOption("#baseEv", "parent_report");
    await domClick(page.locator("#btnBase"));
    const row = (await db(page)).baseline_assessments.find((b: any) => b.dimension === "eng_vocab");
    expect(row.score_or_level).toBe("敢开口但句子短");
    expect(row.evidence_type).toBe("parent_report");
    expect(row.confidence).toBe("low");
    expect(row.assessed_at).toBe(await page.evaluate(() => (window as any).CGW.today()));
    await expect(page.locator("#baseBox")).toContainText("敢开口但句子短");
  });

  test("TC-WEB-012 家长端与孩子端数据同源", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitQuiz(page, [0, 0, 0]);
    const resultId = (await db(page)).task_results[0].result_id;
    await page.locator("#btnParent").click();
    await page.waitForFunction(() => !!(window as any).CGW);
    const shared = await page.evaluate(
      ({ id, key }) => (window as any).CGW.db().task_results.some((r: any) => r.result_id === id) && !!localStorage.getItem(key),
      { id: resultId, key: STORE }
    );
    expect(shared).toBeTruthy();
    await expect(page.locator("#verBox .row", { hasText: "听力理解" })).toContainText("已验证达标");
    await expect(page.locator("#pAbility")).toHaveText("1 / 4");
  });

  test("TC-WEB-013 多儿童切换后数据隔离", async ({ page }) => {
    await resetOn(page, CHILD);
    await page.locator('.task[data-id="task_watch_01"]').click();
    await page.getByRole("button", { name: "我看完了" }).click();
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#pAction")).toHaveText("1 / 3");
    await page.getByRole("button", { name: "添加孩子" }).click();
    await page.getByRole("button", { name: "切换儿童" }).click();
    await expect(page.locator("#heroMeta")).toContainText("豆豆");
    expect((await db(page)).child_profiles.find((c: any) => c.active).child_id).toBe("child_doudou");
    await expect(page.locator("#pAction")).toHaveText("0 / 0");
    await expect(page.locator("#pAbility")).toHaveText("0 / 0");
    await page.locator('#childChips [data-id="child_xiaomi"]').click();
    await expect(page.locator("#heroMeta")).toContainText("小米粒");
    await expect(page.locator("#pAction")).toHaveText("1 / 3");
    await expect(page.locator("#childChips")).toContainText("豆豆");
  });

  test("TC-WEB-014 周趋势随执行结果更新", async ({ page }) => {
    await resetOn(page, PARENT);
    const week = page.locator("#weekBox");
    await expect(week.locator(".row", { hasText: "近期练习次数" })).toContainText("0");
    await expect(week.locator(".row", { hasText: "能力已达标" })).toContainText("0 / 4");
    await page.goto(CHILD);
    await page.waitForFunction(() => !!(window as any).CGW);
    await submitQuiz(page, [0, 0, 0]);
    await submitSpeak(page, 3);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(week.locator(".row", { hasText: "近期练习次数" })).toContainText("2");
    await expect(week.locator(".row", { hasText: "能力已达标" })).toContainText("2 / 4");
    await expect(week.locator(".row", { hasText: "已排队巩固" })).toContainText("0");
  });

  test("TC-WEB-015 标准区分官方参考与家庭自选", async ({ page }) => {
    await resetOn(page, PARENT);
    const box = page.locator("#goalBox");
    await expect(box).toContainText("官方参考");
    await expect(box).toContainText("家庭自选");
    await expect(box).toContainText("2026");
    const d = await db(page);
    const goal = d.goals[0];
    const stds = d.standards.filter((s: any) => s.goal_id === goal.goal_id);
    const official = stds.find((s: any) => s.official_or_optional === "official_reference");
    const optional = stds.find((s: any) => s.official_or_optional === "optional");
    expect(official.verify_status).toBe("待核验");
    expect(official.authority).toContain("非院校录取条件");
    expect(optional.source_url).toBeTruthy();
    expect(optional.authority).toContain("非斯坦福等大学官方必考");
  });

  test("TC-WEB-016 三分栏数值随任务状态变化", async ({ page }) => {
    await resetOn(page, PARENT);
    await expect(page.locator("#pAction")).toHaveText("0 / 3");
    await expect(page.locator("#pAbility")).toHaveText("0 / 4");
    await expect(page.locator("#pGap")).toHaveText("4");
    await page.goto(CHILD);
    await page.waitForFunction(() => !!(window as any).CGW);
    await page.locator('.task[data-id="task_watch_01"]').click();
    await page.getByRole("button", { name: "我看完了" }).click();
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#pAction")).toHaveText("1 / 3");
    await expect(page.locator("#pAbility")).toHaveText("0 / 4");
    await page.goto(CHILD);
    await page.waitForFunction(() => !!(window as any).CGW);
    await submitQuiz(page, [0, 0, 0]);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#pAction")).toHaveText("2 / 3");
    await expect(page.locator("#pAbility")).toHaveText("1 / 4");
    await expect(page.locator("#pGap")).toHaveText("3");
    await expect(page.locator("body")).toContainText("行动进度 ≠ 能力达标");
  });

  test("TC-WEB-017 70% 阈值精确边界（10 题答对 7 题）", async ({ page }) => {
    await resetOn(page, CHILD);
    await page.evaluate((key) => {
      const d = (window as any).CGW.db();
      const task = d.tasks.filter((t: any) => t.task_id === "task_quiz_01")[0];
      task.payload.questions = Array.from({ length: 10 }, (_, i) => ({
        id: "q" + (i + 1),
        prompt: "边界题 " + (i + 1),
        options: ["对", "错", "不确定"],
        answer: 0,
        skill: "eng_listen"
      }));
      localStorage.setItem(key, JSON.stringify(d));
    }, STORE);
    await page.reload();
    await page.waitForFunction(() => !!(window as any).CGW);
    const answers = Array.from({ length: 10 }, (_, i) => (i < 7 ? 0 : 1));
    await submitQuiz(page, answers);
    await expect(page.locator("#quizMsg")).toContainText("通过验证");
    await expect(page.locator("#quizMsg")).toContainText("70%");
    const d = await db(page);
    const r = d.task_results[d.task_results.length - 1];
    expect(r.raw_result.score).toBeCloseTo(0.7, 5);
    expect(r.verification_effect).toBe("pass");
    expect(d.competency_verifications.find((v: any) => v.competency_id === "eng_listen").status).toBe("已验证达标");
    expect(d.tasks.some((t: any) => t.type === "reinforce")).toBeFalsy();
  });

  // BUG-001 已修：主界面不再渲染长 JSON 伙伴卡；本条验证真实点击可达。
  test("TC-WEB-018 Pixel 7 视口下手记按钮可达（BUG-001 回归）", async ({ page }) => {
    await resetOn(page, CHILD);
    await submitSpeak(page, 3);
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await expect(page.locator("#geBox")).toContainText("待确认");
    const overflow = await page.evaluate(() => {
      const phone = document.querySelector(".phone") as HTMLElement;
      return phone.scrollWidth > phone.clientWidth + 1 || document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow).toBe(false);
    await page.locator('#geBox button[data-ok="1"]').scrollIntoViewIfNeeded();
    await page.locator('#geBox button[data-ok="1"]').click({ timeout: 5000, force: false });
    await expect(page.locator("#geBox")).toContainText("已入档");
  });
});

test.describe("Horizon · 安全子集（TC-SEC）", () => {
  test("TC-SEC-001 手录错题输入脚本标签被转义", async ({ page }) => {
    await resetOn(page, PARENT);
    await page.fill("#misKnow", "eng_vocab");
    await page.fill('#misContent', '<img src=x onerror="window.__xss=1">');
    await domClick(page.locator("#btnMis"));
    expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined();
    expect(await page.locator("#misBox img").count()).toBe(0);
    await expect(page.locator("#misBox")).toContainText("<img src=x onerror=");
    await page.reload();
    await page.waitForFunction(() => !!(window as any).CGW);
    expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined();
  });

  test("TC-SEC-002 伙伴安全视图不含儿童明细", async ({ page }) => {
    await resetOn(page, PARENT);
    const view = await page.evaluate(() => (window as any).CGW.parentSnapshot().partnerSafeView[0]);
    expect(Object.keys(view).sort()).toEqual([
      "commission_status", "household_id", "invitation_id", "order_id", "partner_id"
    ]);
    const json = JSON.stringify(view).toLowerCase();
    for (const leak of ["task", "quiz", "score", "child_id", "nick", "成绩", "听力"]) {
      expect(json).not.toContain(leak);
    }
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

  test("TC-SEC-003 localStorage 损坏时回退种子数据", async ({ page }) => {
    await page.goto(PARENT);
    await page.waitForFunction(() => !!(window as any).CGW);
    await page.evaluate((key) => localStorage.setItem(key, "{broken"), STORE);
    await page.reload();
    await page.waitForFunction(() => !!(window as any).CGW);
    const d = await db(page);
    expect(!!d.child_profiles && d.child_profiles.length > 0).toBeTruthy();
    expect(!!d.tasks && d.tasks.length > 0).toBeTruthy();
    expect(!!d.standards && d.standards.length > 0).toBeTruthy();
    await expect(page.getByRole("heading", { name: "儿童成长工作台" })).toBeVisible();
  });
});
