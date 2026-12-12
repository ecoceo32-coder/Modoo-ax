/* 모두의 제조 AX — 단계형 자가진단, 탭, 신청 폼, 스크롤 효과 */
(function () {
  "use strict";

  var LABEL = {
    m_small: "제조(공장) 50인 미만",
    m_mid: "제조 50~300인",
    logi: "물류·운송·유통",
    etc: "기타 업종",
    d_manual: "수기·엑셀 위주",
    d_partial: "ERP·MES·WMS 일부 사용",
    d_auto: "실시간 자동 수집",
    p_quality: "품질·불량 검사",
    p_equip: "생산 현황·설비 고장",
    p_logi: "수주·출하·배차",
    p_plan: "생산 계획·원가",
    w_grant: "정부지원사업 연계",
    w_fast: "빠른 자부담 원포인트 AI",
    w_unsure: "도입 방식 미정",
    b_start: "어디서 시작할지 모름",
    b_adopt: "들여도 현장이 안 쓸까 걱정",
    b_doc: "사업계획서·관리 인력 부족",
    b_budget: "예산·자부담이 걱정"
  };
  var TOTAL = 5;
  var answers = {};
  var step = 1;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var quiz = document.getElementById("quiz");
  var result = document.getElementById("result");
  var progressBar = document.getElementById("progressBar");
  var progressText = document.getElementById("progressText");
  var progressWrap = document.querySelector(".progress");
  var resultDone = document.getElementById("resultDone");
  var backBtn = document.getElementById("quizBack");
  var nav = document.getElementById("quizNav");

  function stageOf(v) {
    if (v === "d_manual") return ["1단계 · 데이터 정리 이전", "수기·엑셀로 흩어진 작업지시·검사·출하 기록을 먼저 시스템에 남기는 것부터 시작합니다."];
    if (v === "d_partial") return ["2단계 · 시스템 부분 도입", "ERP·MES·WMS는 있으니 비어 있는 공정을 채우고 데이터를 잇는 것이 다음 과제입니다."];
    return ["3단계 · AI 적용 준비", "센서·설비 데이터가 쌓이고 있어 고장 예측·품질 AI 과제를 바로 설계할 수 있습니다."];
  }

  // 지원사업은 "검토 후보" — 규모·자격은 그해 공고문으로 다시 확인한다(결과 아래 안내 줄).
  function programOf() {
    var q1 = answers[1], q2 = answers[2], q4 = answers[4];
    if (q4 === "w_fast") {
      return ["자부담 원포인트 AI로 먼저", "한 공정만 6~9주 안에 구축하고, 성과가 나오면 다음 공고에서 AI 바우처 등으로 넓히는 길을 검토합니다."];
    }
    if (q1 === "m_mid") {
      // 수기 단계에서 바로 AI 고도화 과제는 평가에서 불리하다 — 데이터 정리 과제를 먼저.
      if (q2 === "d_manual") return ["중소기업 혁신바우처 → 제조AI특화 스마트공장", "먼저 소액 과제로 기록·데이터를 정리하고, 다음 공고에서 AI 고도화 과제(최대 2억 원 수준)로 이어 갑니다."];
      return ["제조AI특화 스마트공장", "품질·설비·공정 데이터에 AI를 적용하는 고도화 과제(공고 기준 최대 2억 원 수준)가 맞습니다."];
    }
    if (q1 === "m_small") return ["중소기업 혁신바우처", "첫 도입 소액 과제(공고 기준 최대 5천만 원 수준)로 시작하고, 이후 AI 바우처로 넓히는 길을 검토합니다."];
    if (q1 === "logi") return ["중소기업 스마트서비스", "수주·출하·배차 업무혁신 과제(공고 기준 최대 1억 원 수준)이며, 자동화 실증은 물류산업 AX 실증을 함께 검토합니다."];
    return ["AI 바우처", "AI 솔루션 도입 과제(공고 기준 최대 2억 원 수준)입니다. 규모가 작으면 혁신바우처도 함께 봅니다."];
  }

  function periodOf() {
    if (answers[4] === "w_fast") return ["약 6~9주", "진단 2주 + 구축 4~6주(자부담 원포인트)"];
    if (answers[4] === "w_unsure") return ["진단 2~4주 뒤 결정", "진단 결과로 지원사업 연계(총 4~6개월)와 자부담 원포인트(6~9주) 가운데 고릅니다."];
    return ["약 4~6개월", "진단 2~4주 + 공고·선정 6~10주 + 구축 8~12주"];
  }

  function firstOf(q3, q5) {
    var main = {
      p_quality: ["불량 사진 AI 분류부터", "작업자가 폰으로 불량을 찍어 유형별로 쌓습니다. 데이터가 모이면 라인 카메라 검사로 넓힙니다."],
      p_equip: ["작업장 태블릿 실적부터", "작업지시와 실적을 태블릿으로 남겨 현황판을 켜고, 주요 설비에 센서 경보를 답니다."],
      p_logi: ["AI 수주 접수부터", "카톡·엑셀로 오는 주문을 수주로 바꾸고 출하계획·배차까지 잇습니다."],
      p_plan: ["생산 계획·실제원가부터", "수주와 안전 재고로 생산 계획서 초안을 받아 결재 뒤 작업지시로 잇고, 작업지시별 실제원가를 모읍니다. 데이터가 쌓이면 납기 예측으로 넓힙니다."]
    }[q3] || ["30분 무료 사전 진단", "대상 공정 1개를 정하는 것부터 시작합니다."];
    var tail = {
      b_start: " 대상 공정은 30분 사전 진단에서 함께 정합니다.",
      b_adopt: " 계약 전에 닮은 공정의 시연 화면으로 먼저 써 봅니다.",
      b_doc: " 공고 일정에 맞춘 과제 구조와 사업계획서는 ABB가 함께 만듭니다.",
      b_budget: " 기본 기능은 무료로 시작하고, 정액 견적과 자부담 규모를 진단 때 먼저 드립니다."
    }[q5] || "";
    return [main[0], main[1] + tail];
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function setCell(id, descId, main, desc) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = main;
    var span = document.createElement("span");
    span.id = descId;
    span.textContent = desc;
    el.appendChild(span);
  }

  function buildSummary() {
    var st = stageOf(answers[2]);
    var pg = programOf();
    var pd = periodOf();
    return [
      "[30초 자가진단 요약]",
      "업종·규모: " + LABEL[answers[1]],
      "데이터 관리: " + LABEL[answers[2]],
      "급한 고민: " + LABEL[answers[3]],
      "도입 방식: " + LABEL[answers[4]],
      "막히는 점: " + LABEL[answers[5]],
      "진단 단계: " + st[0],
      "검토 사업: " + pg[0],
      "예상 기간: " + pd[0]
    ].join("\n");
  }

  function fillForm() {
    var size = document.getElementById("d-size");
    var issue = document.getElementById("d-issue");
    var summary = document.getElementById("d-summary");
    if (size) size.value = LABEL[answers[1]] || "";
    if (issue) issue.value = LABEL[answers[3]] || "";
    if (summary) summary.value = buildSummary();
  }

  function render() {
    var st = stageOf(answers[2]);
    var pg = programOf();
    var pd = periodOf();
    var ft = firstOf(answers[3], answers[5]);
    setText("resultTitle", LABEL[answers[1]] + " · " + st[0].split(" · ")[0] + " · " + LABEL[answers[4]]);
    setCell("rStage", "rStageDesc", st[0], st[1]);
    setCell("rProgram", "rProgramDesc", pg[0], pg[1]);
    setCell("rPeriod", "rPeriodDesc", pd[0], pd[1]);
    setCell("rFirst", "rFirstDesc", ft[0], ft[1]);
    fillForm();
    if (resultDone) resultDone.textContent = "진단 요약이 아래 신청 폼에 입력되었습니다.";
  }

  /** 지금 단계(1~5, 6 = 결과)를 그린다. */
  function show(next, focus) {
    step = next;
    var qs = quiz.querySelectorAll(".q");
    for (var i = 0; i < qs.length; i++) qs[i].classList.toggle("is-current", Number(qs[i].getAttribute("data-q")) === step);
    var done = Object.keys(answers).length;
    var items = quiz.querySelectorAll(".quiz-step");
    for (var j = 0; j < items.length; j++) {
      var n = Number(items[j].getAttribute("data-step"));
      items[j].classList.toggle("is-current", n === step);
      items[j].classList.toggle("is-done", Boolean(answers[n]) && n !== step);
      var b = items[j].querySelector("button");
      // 답한 단계 · 바로 다음 단계만 누를 수 있다.
      if (b) {
        b.disabled = !(answers[n] || n <= done + 1) || n === step;
        if (n === step) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      }
    }
    progressBar.style.width = (done / TOTAL * 100) + "%";
    progressText.textContent = step > TOTAL ? "완료" : step + " / " + TOTAL;
    if (progressWrap) progressWrap.setAttribute("aria-valuenow", String(done));
    var finished = step > TOTAL;
    result.classList.toggle("is-on", finished);
    quiz.classList.toggle("is-finished", finished);
    if (nav) nav.hidden = finished;
    if (backBtn) backBtn.disabled = step <= 1;
    if (finished) render();
    if (focus) {
      var target = finished ? document.getElementById("resultTitle") : quiz.querySelector('.q[data-q="' + step + '"] .q__title');
      if (target) {
        if (finished) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
      // 카드 머리가 화면 위로 지나갔으면 카드 머리로.
      var top = quiz.getBoundingClientRect().top;
      if (top < 0) quiz.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  if (quiz) {
    quiz.addEventListener("click", function (e) {
      var go = e.target.closest("[data-goto]");
      if (go && !go.disabled) {
        show(Number(go.getAttribute("data-goto")), true);
        return;
      }
      var btn = e.target.closest(".opt");
      if (!btn) return;
      var q = Number(btn.getAttribute("data-q"));
      answers[q] = btn.getAttribute("data-v");
      var group = quiz.querySelectorAll('.opt[data-q="' + q + '"]');
      for (var i = 0; i < group.length; i++) group[i].setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true");
      // 고른 것이 보이게 잠깐 두고 다음으로 — 아직 안 고른 앞 단계가 있으면 그리로.
      var next = q + 1;
      for (var k = 1; k <= TOTAL; k++) if (!answers[k]) { next = k; break; }
      if (Object.keys(answers).length === TOTAL) next = TOTAL + 1;
      show(q, false);
      window.setTimeout(function () { show(next, true); }, reduceMotion ? 0 : 320);
    });
    show(1, false);
  }

  if (backBtn) backBtn.addEventListener("click", function () { if (step > 1) show(step - 1, true); });
  var editBtn = document.getElementById("editQuiz");
  if (editBtn) editBtn.addEventListener("click", function () { show(TOTAL, true); });

  var resetBtn = document.getElementById("resetQuiz");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      answers = {};
      var all = quiz.querySelectorAll(".opt");
      for (var i = 0; i < all.length; i++) all[i].setAttribute("aria-pressed", "false");
      if (resultDone) resultDone.textContent = "";
      var summary = document.getElementById("d-summary");
      if (summary) summary.value = "";
      show(1, true);
    });
  }

  /* tabs */
  var tabs = document.querySelectorAll(".tab");
  function activateTab(name) {
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute("data-panel") === name;
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      var panel = document.getElementById(tabs[i].getAttribute("aria-controls"));
      if (panel) panel.classList.toggle("is-on", on);
    }
  }
  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function () {
      activateTab(this.getAttribute("data-panel"));
    });
  }
  var tabTargets = document.querySelectorAll("[data-tab-target]");
  for (var k = 0; k < tabTargets.length; k++) {
    tabTargets[k].addEventListener("click", function (e) {
      e.preventDefault();
      activateTab(this.getAttribute("data-tab-target"));
      document.getElementById("apply").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* forms — Formspree AJAX (2026-12-10 · FormSubmit Cloudflare 장애로 교체) */

  /* 접수 알림 메일 제목 — 건마다 회사명·신청자를 붙여 같은 제목이 한 스레드로 뭉치지 않게 한다(2026-12-10).
     no-JS 제출을 위해 폼의 숨은 _subject 값은 그대로 두고, 보낼 때만 제목을 바꾼다. */
  function fieldText(data, names) {
    for (var i = 0; i < names.length; i++) {
      var value = data.get(names[i]);
      if (value == null || typeof value !== "string") continue;
      value = value.replace(/\s+/g, " ").trim();
      if (value) return value;
    }
    return "";
  }
  function subjectFor(form, data) {
    var hidden = form.querySelector('input[name="_subject"]');
    var base = hidden && typeof hidden.value === "string" ? hidden.value.replace(/\s+/g, " ").trim() : "";
    if (!base) return "";
    var company = fieldText(data, ["회사명"]);
    var person = fieldText(data, ["신청자", "담당자명"]);
    var who = company && person ? company + "(" + person + ")" : (company || person);
    var subject = who ? base + " - " + who : base;
    return subject.length > 150 ? subject.slice(0, 150) : subject;
  }

  function sendForm(form) {
    var status = form.querySelector(".form-status");
    var btn = form.querySelector('button[type="submit"]');
    var label = btn ? btn.textContent : "";
    var endpoint = form.getAttribute("action") || "";
    var payload = new FormData(form);
    var subject = subjectFor(form, payload);
    if (subject) payload.set("_subject", subject);

    if (status) { status.textContent = "보내는 중입니다."; status.className = "form-status"; }
    if (btn) { btn.disabled = true; btn.textContent = "전송 중"; }

    return fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: payload
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.ok, json: json }; });
      })
      .then(function (r) {
        if (r.ok) {
          if (status) {
            status.textContent = form.getAttribute("data-success") || "신청이 접수되었습니다. 1영업일 안에 담당 컨설턴트가 연락드립니다.";
            status.className = "form-status ok";
          }
          form.reset();
          var summary = document.getElementById("d-summary");
          if (form.id === "panel-demo" && summary) summary.value = "";
          return true;
        }
        var message = "";
        if (r.json && r.json.errors && r.json.errors.length) {
          message = r.json.errors.map(function (e) { return e.message; }).join(" ");
        }
        throw new Error(message || "failed");
      })
      .catch(function () {
        if (status) {
          // 블로그처럼 전화번호를 싣지 않는 페이지는 data-fallback="email" 로 메일만 안내한다(2026-12-13).
          status.innerHTML = form.getAttribute("data-fallback") === "email"
            ? "전송이 완료되지 않았습니다. ecoceo32@gmail.com 으로 메일을 보내 주세요."
            : "전송이 완료되지 않았습니다. ecoceo32@gmail.com 으로 메일을 보내주시거나 010-3306-4218 로 연락 주세요.";
          status.className = "form-status err";
        }
        return false;
      })
      .then(function (sent) {
        if (btn) { btn.disabled = false; btn.textContent = label; }
        return sent;
      });
  }

  var forms = document.querySelectorAll("form.panel");
  for (var f = 0; f < forms.length; f++) {
    forms[f].addEventListener("submit", function (e) {
      e.preventDefault();
      sendForm(this);
    });
  }

  /* 무료 진단 방문 신청 모달 */
  var modal = document.getElementById("visitModal");
  if (modal) {
    var dialog = modal.querySelector(".visit-modal__dialog");
    var visitForm = document.getElementById("visitForm");
    var lastFocus = null;

    var openModal = function (e) {
      if (e) e.preventDefault();
      lastFocus = document.activeElement;
      var pageField = visitForm ? visitForm.querySelector("[data-page-field]") : null;
      if (pageField) pageField.value = location.origin + location.pathname;
      modal.hidden = false;
      requestAnimationFrame(function () { modal.classList.add("is-open"); });
      document.body.classList.add("visit-open");
      var first = visitForm ? visitForm.querySelector("input:not([type=hidden])") : null;
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) { first.focus(); } }
    };

    var closeModal = function () {
      modal.classList.remove("is-open");
      document.body.classList.remove("visit-open");
      window.setTimeout(function () { modal.hidden = true; }, 180);
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (err) { lastFocus.focus(); } }
    };

    var openers = document.querySelectorAll("[data-open-visit]");
    for (var o = 0; o < openers.length; o++) openers[o].addEventListener("click", openModal);

    var closers = modal.querySelectorAll("[data-close-visit]");
    for (var c = 0; c < closers.length; c++) closers[c].addEventListener("click", closeModal);

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab" && dialog) {
        var items = dialog.querySelectorAll('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea');
        if (!items.length) return;
        var firstItem = items[0];
        var lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
      }
    });

    if (visitForm) {
      visitForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var form = this;
        sendForm(form).then(function (sent) {
          if (sent) { window.setTimeout(closeModal, 2600); }
        });
      });
    }
  }

  /* result CTA는 도입기업 탭으로 */
  var cta = document.getElementById("resultCta");
  if (cta) {
    cta.addEventListener("click", function () {
      activateTab("demo");
    });
  }


  /* 글자 타이핑(2026-12-03) — 히어로 제목 · 대표 인용문. 원래 구조(<em> · <br> · <cite>)를 그대로 따라 만들어 강조 · 빛 흐름이 유지된다.
     높이는 처음부터 잡아 둬 아래가 들썩이지 않는다. 움직임 줄이기면 하지 않는다(문서에는 처음부터 글이 다 있다). */
  function typeOut(target, speed, delay) {
    var tpl = Array.prototype.slice.call(target.childNodes).map(function (n) { return n.cloneNode(true); });
    target.style.minHeight = target.getBoundingClientRect().height + "px";
    target.setAttribute("aria-label", target.textContent.replace(/\s+/g, " ").trim());
    target.textContent = "";
    var caret = document.createElement("span");
    caret.className = "type-caret";
    caret.setAttribute("aria-hidden", "true");
    target.appendChild(caret);
    var queue = [];
    // 찍을 일을 차례로 늘어놓는다 — 요소는 껍데기를 먼저 붙이고 안의 글자를 찍는다. 앞뒤 공백 덩이는 건너뛴다.
    (function plan(nodes, parentRef) {
      nodes.forEach(function (n) {
        if (n.nodeType === 3) {
          var text = n.nodeValue.replace(/[ \t\r\n]+/g, " ");
          if (!text.trim()) { queue.push(function () { parentRef().appendChild(document.createTextNode(text)); }); return; }
          var holder = { node: null };
          queue.push(function () { holder.node = document.createTextNode(""); parentRef().appendChild(holder.node); });
          Array.prototype.forEach.call(text, function (ch) { queue.push(function () { holder.node.nodeValue += ch; return true; }); });
        } else if (n.nodeType === 1) {
          var shell = { el: null };
          queue.push(function () { shell.el = n.cloneNode(false); parentRef().appendChild(shell.el); });
          plan(Array.prototype.slice.call(n.childNodes), function () { return shell.el; });
        }
      });
    })(tpl, function () { return target; });
    var step = 0;
    function typeNext() {
      var typed = false;
      while (step < queue.length && !typed) { typed = queue[step++]() === true; }
      var last = target.lastElementChild && target.lastElementChild !== caret && target.lastElementChild.tagName === "CITE" ? target.lastElementChild : target;
      last.appendChild(caret); // 커서는 늘 지금 찍은 글자 뒤
      if (step < queue.length) {
        window.setTimeout(typeNext, speed);
      } else {
        caret.classList.add("is-done");
        window.setTimeout(function () { caret.remove(); target.style.minHeight = ""; }, 1600);
      }
    }
    window.setTimeout(typeNext, delay);
  }
  var typeHero = document.querySelector(".hero h1");
  if (typeHero && !reduceMotion) typeOut(typeHero, 55, 450);
  // 인용문은 화면에 들어올 때 찍는다(옆에서 밀려 들어오는 동안 잠깐 기다렸다가).
  var typeQuote = document.querySelector(".expert__quote");
  if (typeQuote && !reduceMotion && "IntersectionObserver" in window) {
    var quoteIo = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      quoteIo.disconnect();
      typeOut(typeQuote, 38, 500);
    }, { rootMargin: "0px 0px -15% 0px" });
    quoteIo.observe(typeQuote);
  }

  /* 맨 위로 단추(2026-12-03) — 첫 화면을 지나 내려오면 오른쪽 아래에 뜬다. */
  var toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "맨 위로");
  toTop.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });
  document.body.appendChild(toTop);
  // 머리글 로고를 누르면 맨 위로(주소에 #top 을 남기지 않는다).
  // 블로그처럼 로고가 다른 문서(/)를 가리키는 쪽은 그냥 그 링크로 간다(2026-12-13).
  var brandLink = document.querySelector(".site-header .brand");
  if (brandLink && brandLink.getAttribute("href") === "#top") brandLink.addEventListener("click", function (ev) {
    ev.preventDefault();
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* scroll effects — 등장(차례대로) · 패럴랙스 · 헤더 그림자 · 진행 막대. 움직임 줄이기 설정이면 모두 끈다. */
  // 따로 표시하지 않은 덩이에도 등장 효과를 붙인다(2026-12-03 — 전문가 구역 · FAQ 줄). 왼쪽 · 오른쪽 덩이는 옆에서 밀려 들어온다.
  var autoReveal = [
    [".expert__head > :first-child", "reveal reveal--left"],
    [".expert__head > :last-child", "reveal reveal--right"],
    [".expert__sub", "reveal"],
    [".expert__grid > li", "reveal reveal--rise"],
    [".faq > details", "reveal"]
  ];
  autoReveal.forEach(function (pair) {
    var list = document.querySelectorAll(pair[0]);
    for (var k = 0; k < list.length; k++) {
      pair[1].split(" ").forEach(function (c) { list[k].classList.add(c); });
    }
  });
  // FAQ 상자 자체는 등장시키지 않는다 — 안의 질문 줄이 하나씩 올라온다.
  var faqBox = document.querySelector(".faq.reveal");
  if (faqBox) faqBox.classList.remove("reveal");
  // 정부지원사업 카드는 하나씩 페이드인되고, 다 나온 뒤 아래 표가 내려온다(2026-12-03).
  var dealBox = document.querySelector("#programs .prog");
  if (dealBox) {
    dealBox.classList.add("prog--deal", "reveal");
    Array.prototype.forEach.call(dealBox.children, function (a) { a.classList.remove("reveal"); });
    new MutationObserver(function (m, ob) {
      if (!dealBox.classList.contains("is-in")) return;
      ob.disconnect();
      window.setTimeout(function () { dealBox.classList.add("deal-done"); }, reduceMotion ? 0 : 1300);
    }).observe(dealBox, { attributes: true, attributeFilter: ["class"] });
  }
  var els = document.querySelectorAll(".reveal");
  // 같은 부모 안의 등장 요소는 차례로(최대 5단계).
  for (var r = 0; r < els.length; r++) {
    var sib = els[r].parentNode ? els[r].parentNode.querySelectorAll(":scope > .reveal") : [];
    var idx = Array.prototype.indexOf.call(sib, els[r]);
    if (idx > 0) els[r].style.setProperty("--reveal-i", String(Math.min(idx, 5)));
  }
  function revealAll() {
    for (var i = 0; i < els.length; i++) els[i].classList.add("is-in");
  }
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (var o = 0; o < els.length; o++) io.observe(els[o]);
    // (4초 뒤 전부 보이기는 뺐다 — 아래 덩이가 미리 다 나타나 스크롤 효과가 보이지 않았다. 2026-12-03)
  } else {
    revealAll();
  }

  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  // 폰 머리 접힘(2026-12-03 사용자 지시 "모바일에서는 스크롤 내리면 머리 접힘 효과 — 스크롤 속도와 같게") — 내린 만큼 위로 밀고 올린 만큼 내린다, 맨 위에서는 늘 보인다.
  var phoneHeader = window.matchMedia("(max-width:900px)");
  var lastY = window.scrollY || window.pageYOffset;
  var headerHide = 0;
  var bar = document.getElementById("scrollProgress");
  var para = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
      // 짙은 첫 화면(2026-12-03) — 히어로 아래 끝이 머리에 닿을 때까지는 머리도 짙게, 지나면 흰 머리.
      var heroBox = hero ? hero.getBoundingClientRect() : null;
      header.classList.toggle("on-hero", Boolean(heroBox && heroBox.bottom > header.offsetHeight));
      var dy = y - lastY;
      lastY = y;
      var nextHide = phoneHeader.matches ? Math.max(0, Math.min(header.offsetHeight, headerHide + dy, y)) : 0;
      if (nextHide !== headerHide) {
        headerHide = nextHide;
        header.style.transform = headerHide ? "translate3d(0," + -headerHide + "px,0)" : "";
      }
    }
    toTop.classList.toggle("is-shown", y > window.innerHeight * 0.8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    }
    var vh = window.innerHeight;
    for (var i = 0; i < para.length; i++) {
      var rect = para[i].getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) continue;
      var speed = Number(para[i].getAttribute("data-parallax")) || 0;
      var center = rect.top + rect.height / 2 - vh / 2;
      para[i].style.setProperty("--py", (-center * speed).toFixed(1) + "px");
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
