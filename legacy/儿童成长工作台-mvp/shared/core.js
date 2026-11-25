/* 儿童成长工作台 MVP · 共享数据层
 * WorkBuddy 表名常量 + localStorage 演示库
 * 规则：观看 ≠ 达标；任务进度与能力验证分字段
 */
(function (global) {
  "use strict";

  var TABLES = {
    child_profiles: "child_profiles",
    goals: "goals",
    standards: "standards",
    milestones: "milestones",
    baseline_assessments: "baseline_assessments",
    learning_plans: "learning_plans",
    tasks: "tasks",
    task_results: "task_results",
    competency_verifications: "competency_verifications",
    adjustments: "adjustments",
    growth_events: "growth_events",
    mistakes: "mistakes",
    partner_attributions: "partner_attributions"
  };

  var STORAGE_KEY = "cgw_mvp_v1";
  var COMPETENCIES = {
    eng_listen: { id: "eng_listen", subject: "英语", name: "听力理解", passScore: 0.7 },
    eng_speak: { id: "eng_speak", subject: "英语", name: "口头复述", passScore: 0.7 },
    eng_vocab: { id: "eng_vocab", subject: "英语", name: "词汇巩固", passScore: 0.8 },
    eng_read: { id: "eng_read", subject: "英语", name: "阅读理解", passScore: 0.7 }
  };

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function tomorrow() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function seed() {
    var childId = "child_xiaomi";
    var goalId = "goal_overseas_eng";
    var stdOfficial = "std_eng_cefr_a2_ref";
    var stdOptional = "std_pet_b1_optional";
    var mileId = "mile_term_eng";
    var planId = "plan_week_1";
    var tWatch = "task_watch_01";
    var tQuiz = "task_quiz_01";
    var tSpeak = "task_speak_01";

    return {
      meta: { version: 1, seeded_at: new Date().toISOString(), note: "MVP 演示库 · 可重置" },
      child_profiles: [{
        child_id: childId,
        guardian_id: "guardian_demo",
        nick: "小米粒",
        grade: "小学3年级",
        stage: "小学中段",
        age: 8,
        interests: ["英语动画", "绘本", "户外"],
        consent_status: "guardian_agreed",
        active: true
      }],
      goals: [{
        goal_id: goalId,
        child_id: childId,
        route_code: "ROUTE-03",
        route_name: "海外留学探索",
        target_id: "eng_focus",
        target_label: "英语能力提升（当前侧重点）",
        priority: "primary",
        time_horizon: "term",
        status: "active"
      }],
      standards: [
        {
          standard_id: stdOfficial,
          goal_id: goalId,
          official_or_optional: "official_reference",
          title: "适龄英语听说读写基础能力（规划参考）",
          authority: "家庭课程规划 · 非院校录取条件",
          region: "通用",
          valid_year: 2026,
          source_url: "",
          verified_at: null,
          verify_status: "待核验",
          criteria: "听力能抓住关键词；能用自己的话复述短故事；核心词汇正确率≥70%",
          version: "2026.11"
        },
        {
          standard_id: stdOptional,
          goal_id: goalId,
          official_or_optional: "optional",
          title: "B1 Preliminary (PET) · 家庭自选阶段里程碑",
          authority: "Cambridge English · 家庭可选，非斯坦福等大学官方必考",
          region: "国际",
          valid_year: 2026,
          source_url: "https://www.cambridgeenglish.org/",
          verified_at: "2026-11-16",
          verify_status: "来源已记录",
          criteria: "仅作远期参考，小学阶段不作为官方达标判断",
          version: "ref-2026"
        }
      ],
      milestones: [{
        milestone_id: mileId,
        goal_id: goalId,
        standard_id: stdOfficial,
        phase: "本学期",
        deadline: "2027-01-15",
        passing_rule: "eng_listen + eng_speak 均达到已验证达标",
        status: "in_progress"
      }],
      baseline_assessments: [
        { assessment_id: "base_listen", child_id: childId, dimension: "eng_listen", score_or_level: "待测", evidence_type: "unknown", assessed_at: null, confidence: "unknown", note: "未知/待测，禁止用推测冒充" },
        { assessment_id: "base_speak", child_id: childId, dimension: "eng_speak", score_or_level: "家长观察：敢开口但句子短", evidence_type: "parent_report", assessed_at: "2026-11-10", confidence: "low", note: "家长自报，证据等级较低" },
        { assessment_id: "base_vocab", child_id: childId, dimension: "eng_vocab", score_or_level: "待测", evidence_type: "unknown", assessed_at: null, confidence: "unknown", note: "未知/待测" },
        { assessment_id: "base_read", child_id: childId, dimension: "eng_read", score_or_level: "待测", evidence_type: "unknown", assessed_at: null, confidence: "unknown", note: "未知/待测" }
      ],
      learning_plans: [{
        plan_id: planId,
        child_id: childId,
        milestone_id: mileId,
        period: "week",
        period_key: "2026-W46",
        version: 1,
        approved_by_guardian: true,
        title: "第 1 周 · 动画理解 + 复述"
      }],
      tasks: [
        {
          task_id: tWatch,
          plan_id: planId,
          child_id: childId,
          competency_id: "eng_listen",
          scheduled_at: today(),
          type: "watch",
          title: "看英语动画短片（占位）",
          target_rule: "complete_watch",
          note: "完成观看只记『已观看』，不更新能力达标",
          status: "pending",
          payload: {
            video: {
              title: "The Little Cat Goes to Market",
              duration_sec: 90,
              poster_label: "占位动画",
              src: "",
              license: "placeholder"
            }
          }
        },
        {
          task_id: tQuiz,
          plan_id: planId,
          child_id: childId,
          competency_id: "eng_listen",
          scheduled_at: today(),
          type: "quiz",
          title: "理解题 · 听音选义",
          target_rule: "score>=0.7",
          depends_on: tWatch,
          status: "pending",
          payload: {
            questions: [
              { id: "q1", prompt: "小猫去了哪里？", options: ["超市 market", "学校 school", "医院 hospital"], answer: 0, skill: "eng_listen" },
              { id: "q2", prompt: "小猫买了什么？", options: ["牛奶 milk", "鞋子 shoes", "飞机 plane"], answer: 0, skill: "eng_vocab" },
              { id: "q3", prompt: "结尾小猫的心情？", options: ["开心 happy", "生气 angry", "害怕 scared"], answer: 0, skill: "eng_listen" }
            ]
          }
        },
        {
          task_id: tSpeak,
          plan_id: planId,
          child_id: childId,
          competency_id: "eng_speak",
          scheduled_at: today(),
          type: "speak",
          title: "用自己的话复述故事",
          target_rule: "self_check_pass",
          status: "pending",
          payload: {
            prompt: "用中文或英语说一说：小猫去了哪里？买了什么？心情怎么样？",
            checklist: ["提到地点", "提到物品", "提到心情"]
          }
        }
      ],
      task_results: [],
      competency_verifications: [
        { verification_id: "ver_listen", child_id: childId, competency_id: "eng_listen", rule_version: "v1", evidence_refs: [], status: "未评估", verified_at: null },
        { verification_id: "ver_speak", child_id: childId, competency_id: "eng_speak", rule_version: "v1", evidence_refs: [], status: "未评估", verified_at: null },
        { verification_id: "ver_vocab", child_id: childId, competency_id: "eng_vocab", rule_version: "v1", evidence_refs: [], status: "未评估", verified_at: null },
        { verification_id: "ver_read", child_id: childId, competency_id: "eng_read", rule_version: "v1", evidence_refs: [], status: "未评估", verified_at: null }
      ],
      adjustments: [],
      growth_events: [],
      mistakes: [],
      partner_attributions: [{
        partner_id: "partner_demo",
        invitation_id: "inv_demo",
        household_id: "hh_demo",
        order_id: null,
        commission_status: "none",
        note: "渠道侧仅见归因与订购，不可见儿童学习明细"
      }],
      /* P1 标准库样例：未绑到当前目标，供扩展选用 */
      standard_templates: [
        {
          template_id: "tpl_route01",
          route_code: "ROUTE-01",
          route_name: "国内普通升学",
          official_or_optional: "official_reference",
          title: "义务教育阶段基础学力（规划参考）",
          authority: "国家课程标准 · 家庭规划用，非录取承诺",
          valid_year: 2026,
          verify_status: "待核验",
          criteria: "语数英基础任务完成率与错题复习闭环可追踪"
        },
        {
          template_id: "tpl_route06",
          route_code: "ROUTE-06",
          route_name: "艺术发展",
          official_or_optional: "optional",
          title: "艺术兴趣持续练习（家庭自选）",
          authority: "家庭自选 · 非艺术统考官方要求",
          valid_year: 2026,
          verify_status: "来源待补",
          criteria: "每周艺体打卡次数与作品入档次数"
        }
      ],
      /* AI小喵并入桥：统一 child_id，积分层占位 */
      miao_bridge: {
        child_id: childId,
        source_project: "AI小喵学习台",
        points: 0,
        pet_enabled: false,
        note: "P1：错题/积分/跟课视频挂此 child_id"
      }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var data = seed();
    save(data);
    return data;
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data;
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return load();
  }

  function db() { return load(); }

  function activeChild(data) {
    data = data || db();
    return data.child_profiles.filter(function (c) { return c.active; })[0] || data.child_profiles[0];
  }

  function tasksForDay(dateStr, childId) {
    var data = db();
    childId = childId || activeChild(data).child_id;
    dateStr = dateStr || today();
    return data.tasks.filter(function (t) {
      return t.child_id === childId && t.scheduled_at === dateStr;
    });
  }

  function countDone(tasks) {
    var done = tasks.filter(function (t) { return t.status === "done" || t.status === "watched"; }).length;
    return { done: done, total: tasks.length, ratio: tasks.length ? done / tasks.length : 0 };
  }

  function findTask(taskId) {
    return db().tasks.filter(function (t) { return t.task_id === taskId; })[0];
  }

  function upsertResult(result) {
    var data = db();
    data.task_results.push(result);
    return save(data);
  }

  function setTaskStatus(taskId, status) {
    var data = db();
    data.tasks.forEach(function (t) {
      if (t.task_id === taskId) t.status = status;
    });
    return save(data);
  }

  /** 观看完成：只记已观看，不改能力达标 */
  function completeWatch(taskId) {
    var task = findTask(taskId);
    if (!task || task.type !== "watch") throw new Error("不是观看任务");
    var result = {
      result_id: uid("res"),
      task_id: taskId,
      completed_at: new Date().toISOString(),
      raw_result: { watched: true, license: (task.payload.video || {}).license || "placeholder" },
      mistake_tags: [],
      evidence_refs: ["watch:" + taskId],
      verification_effect: "none",
      note: "已观看 ≠ 已掌握"
    };
    upsertResult(result);
    setTaskStatus(taskId, "watched");
    return { result: result, verification: null };
  }

  function updateVerification(childId, competencyId, status, evidenceRef, score) {
    var data = db();
    var ver = data.competency_verifications.filter(function (v) {
      return v.child_id === childId && v.competency_id === competencyId;
    })[0];
    if (!ver) {
      ver = {
        verification_id: uid("ver"),
        child_id: childId,
        competency_id: competencyId,
        rule_version: "v1",
        evidence_refs: [],
        status: "未评估",
        verified_at: null
      };
      data.competency_verifications.push(ver);
    }
    if (evidenceRef) ver.evidence_refs.push(evidenceRef);
    ver.status = status;
    ver.last_score = score;
    if (status === "已验证达标") ver.verified_at = new Date().toISOString();
    save(data);
    return ver;
  }

  function createAdjustment(triggerResultId, action, reason, taskPatch) {
    var data = db();
    var adj = {
      adjustment_id: uid("adj"),
      trigger_result_id: triggerResultId,
      action: action,
      reason: reason,
      old_plan_version: 1,
      new_plan_version: 1,
      approval_status: "auto",
      created_at: new Date().toISOString(),
      task_patch: taskPatch || null
    };
    data.adjustments.push(adj);
    save(data);
    return adj;
  }

  function addReinforceTask(childId, competencyId, skillTag, fromResultId) {
    var data = db();
    var task = {
      task_id: uid("task"),
      plan_id: data.learning_plans[0].plan_id,
      child_id: childId,
      competency_id: competencyId,
      scheduled_at: tomorrow(),
      type: "reinforce",
      title: "巩固 · " + ((COMPETENCIES[competencyId] || {}).name || competencyId) + (skillTag ? " / " + skillTag : ""),
      target_rule: "score>=0.7",
      status: "pending",
      payload: {
        prompt: "针对上次错点做一道轻量练习，再复查一次。",
        skill: skillTag || competencyId,
        from_result: fromResultId
      }
    };
    data.tasks.push(task);
    save(data);
    createAdjustment(fromResultId, "schedule_reinforce", "练习未达标，安排次日巩固", { task_id: task.task_id });
    return task;
  }

  /** 理解题提交：按正确率更新验证；错点生成巩固任务 */
  function submitQuiz(taskId, answers) {
    var task = findTask(taskId);
    if (!task || task.type !== "quiz") throw new Error("不是练习任务");
    var qs = (task.payload && task.payload.questions) || [];
    var right = 0;
    var mistakes = [];
    qs.forEach(function (q, i) {
      var ok = answers[i] === q.answer;
      if (ok) right += 1;
      else mistakes.push({ qid: q.id, skill: q.skill, prompt: q.prompt });
    });
    var score = qs.length ? right / qs.length : 0;
    var pass = score >= 0.7;
    var result = {
      result_id: uid("res"),
      task_id: taskId,
      completed_at: new Date().toISOString(),
      raw_result: { answers: answers, right: right, total: qs.length, score: score },
      mistake_tags: mistakes.map(function (m) { return m.skill; }),
      evidence_refs: ["quiz:" + taskId],
      verification_effect: pass ? "pass" : "needs_review"
    };
    upsertResult(result);
    setTaskStatus(taskId, "done");

    var childId = task.child_id;
    var verStatus = pass ? "已验证达标" : "需要复核";
    var ver = updateVerification(childId, task.competency_id, verStatus, result.result_id, score);

    // 词汇错点单独记
    mistakes.forEach(function (m) {
      if (m.skill === "eng_vocab") {
        updateVerification(childId, "eng_vocab", "需要复核", result.result_id, score);
      }
    });

    var reinforce = null;
    if (!pass && mistakes.length) {
      reinforce = addReinforceTask(childId, mistakes[0].skill || task.competency_id, mistakes[0].skill, result.result_id);
      addMistake(childId, "英语", mistakes[0].skill, mistakes[0].prompt, "待复习");
    } else if (pass) {
      maybeRecommendGrowth(childId, "首次完成英语理解验证", [result.result_id]);
    }

    return { result: result, verification: ver, reinforce: reinforce, score: score, pass: pass, mistakes: mistakes };
  }

  /** 复述自检：家长/孩子勾选清单，全勾才算达标证据 */
  function submitSpeak(taskId, checks, note) {
    var task = findTask(taskId);
    if (!task || task.type !== "speak") throw new Error("不是复述任务");
    var list = (task.payload && task.payload.checklist) || [];
    var okCount = checks.filter(Boolean).length;
    var score = list.length ? okCount / list.length : 0;
    var pass = score >= 0.7;
    var result = {
      result_id: uid("res"),
      task_id: taskId,
      completed_at: new Date().toISOString(),
      raw_result: { checks: checks, note: note || "", score: score },
      mistake_tags: pass ? [] : ["eng_speak"],
      evidence_refs: ["speak:" + taskId],
      verification_effect: pass ? "pass" : "needs_review"
    };
    upsertResult(result);
    setTaskStatus(taskId, "done");
    var ver = updateVerification(task.child_id, "eng_speak", pass ? "已验证达标" : "需要复核", result.result_id, score);
    var reinforce = null;
    if (!pass) {
      reinforce = addReinforceTask(task.child_id, "eng_speak", "复述不完整", result.result_id);
      addMistake(task.child_id, "英语", "eng_speak", "复述清单未完成", "待复习");
    } else {
      maybeRecommendGrowth(task.child_id, "独立讲完整短故事", [result.result_id]);
    }
    return { result: result, verification: ver, reinforce: reinforce, score: score, pass: pass };
  }

  function completeReinforce(taskId, passed) {
    var task = findTask(taskId);
    if (!task) throw new Error("任务不存在");
    var score = passed ? 1 : 0;
    var result = {
      result_id: uid("res"),
      task_id: taskId,
      completed_at: new Date().toISOString(),
      raw_result: { passed: !!passed, score: score },
      mistake_tags: passed ? [] : [task.competency_id],
      evidence_refs: ["reinforce:" + taskId],
      verification_effect: passed ? "pass" : "needs_review"
    };
    upsertResult(result);
    setTaskStatus(taskId, "done");
    var ver = updateVerification(task.child_id, task.competency_id, passed ? "已验证达标" : "需要复核", result.result_id, score);
    return { result: result, verification: ver };
  }

  function addMistake(childId, subject, knowledge, content, reviewStatus) {
    var data = db();
    var row = {
      mistake_id: uid("mis"),
      child_id: childId,
      subject: subject,
      knowledge: knowledge,
      content: content,
      review_status: reviewStatus || "待复习",
      created_at: new Date().toISOString()
    };
    data.mistakes.unshift(row);
    save(data);
    return row;
  }

  function addMistakeManual(subject, knowledge, content) {
    var child = activeChild();
    return addMistake(child.child_id, subject, knowledge, content, "待复习");
  }

  function maybeRecommendGrowth(childId, title, evidenceRefs) {
    var data = db();
    var exists = data.growth_events.some(function (e) {
      return e.child_id === childId && e.title === title && e.parent_confirmation !== true;
    });
    if (exists) return null;
    var ev = {
      event_id: uid("ge"),
      child_id: childId,
      title: title,
      linked_evidence_refs: evidenceRefs || [],
      parent_confirmation: false,
      visibility: "candidate",
      created_at: new Date().toISOString()
    };
    data.growth_events.unshift(ev);
    save(data);
    return ev;
  }

  function confirmGrowthEvent(eventId, confirm) {
    var data = db();
    data.growth_events.forEach(function (e) {
      if (e.event_id === eventId) {
        e.parent_confirmation = !!confirm;
        e.visibility = confirm ? "archived" : "dismissed";
        e.confirmed_at = confirm ? new Date().toISOString() : null;
      }
    });
    return save(data);
  }

  function parentSnapshot() {
    var data = db();
    var child = activeChild(data);
    var dayTasks = tasksForDay(today(), child.child_id);
    var progress = countDone(dayTasks);
    var vers = data.competency_verifications.filter(function (v) { return v.child_id === child.child_id; });
    var goal = data.goals.filter(function (g) { return g.child_id === child.child_id && g.status === "active"; })[0];
    var standards = data.standards.filter(function (s) { return s.goal_id === (goal && goal.goal_id); });
    var baselines = data.baseline_assessments.filter(function (b) { return b.child_id === child.child_id; });
    var tomorrowTasks = tasksForDay(tomorrow(), child.child_id);
    var weekResults = data.task_results.slice(-20);
    var passCount = vers.filter(function (v) { return v.status === "已验证达标"; }).length;

    return {
      child: child,
      goal: goal,
      standards: standards,
      baselines: baselines,
      todayTasks: dayTasks,
      progress: progress,
      verifications: vers,
      adjustments: data.adjustments.slice().reverse().slice(0, 10),
      mistakes: data.mistakes.filter(function (m) { return m.child_id === child.child_id; }),
      growthEvents: data.growth_events.filter(function (e) { return e.child_id === child.child_id; }),
      tomorrowTasks: tomorrowTasks,
      weekTrend: {
        results: weekResults.length,
        competencies_passed: passCount,
        competencies_total: vers.length,
        reinforce_queued: tomorrowTasks.filter(function (t) { return t.type === "reinforce"; }).length
      },
      partnerSafeView: data.partner_attributions.map(function (p) {
        return {
          partner_id: p.partner_id,
          invitation_id: p.invitation_id,
          household_id: p.household_id,
          order_id: p.order_id,
          commission_status: p.commission_status
          /* 故意不含儿童任务/成绩明细 */
        };
      }),
      standardTemplates: data.standard_templates || [],
      miaoBridge: data.miao_bridge || null
    };
  }

  function setBaseline(dimension, scoreOrLevel, evidenceType, note) {
    var data = db();
    var child = activeChild(data);
    var row = data.baseline_assessments.filter(function (b) {
      return b.child_id === child.child_id && b.dimension === dimension;
    })[0];
    if (!row) return null;
    if (!scoreOrLevel || scoreOrLevel === "未知" || scoreOrLevel === "待测") {
      row.score_or_level = "待测";
      row.evidence_type = "unknown";
      row.assessed_at = null;
      row.confidence = "unknown";
      row.note = note || "未知/待测，禁止用推测冒充";
    } else {
      row.score_or_level = scoreOrLevel;
      row.evidence_type = evidenceType || "parent_report";
      row.assessed_at = today();
      row.confidence = evidenceType === "school_score" ? "medium" : "low";
      row.note = note || "";
    }
    save(data);
    return row;
  }

  function switchChild(childId) {
    var data = db();
    data.child_profiles.forEach(function (c) {
      c.active = c.child_id === childId;
    });
    return save(data);
  }

  function addSecondChildDemo() {
    var data = db();
    if (data.child_profiles.some(function (c) { return c.child_id === "child_doudou"; })) return data;
    data.child_profiles.push({
      child_id: "child_doudou",
      guardian_id: "guardian_demo",
      nick: "豆豆",
      grade: "小学4年级",
      stage: "小学中段",
      age: 9,
      interests: ["足球"],
      consent_status: "guardian_agreed",
      active: false
    });
    return save(data);
  }

  global.CGW = {
    TABLES: TABLES,
    COMPETENCIES: COMPETENCIES,
    today: today,
    tomorrow: tomorrow,
    load: load,
    reset: reset,
    db: db,
    activeChild: activeChild,
    tasksForDay: tasksForDay,
    countDone: countDone,
    completeWatch: completeWatch,
    submitQuiz: submitQuiz,
    submitSpeak: submitSpeak,
    completeReinforce: completeReinforce,
    addMistakeManual: addMistakeManual,
    confirmGrowthEvent: confirmGrowthEvent,
    parentSnapshot: parentSnapshot,
    setBaseline: setBaseline,
    switchChild: switchChild,
    addSecondChildDemo: addSecondChildDemo,
    seed: seed
  };
})(window);
