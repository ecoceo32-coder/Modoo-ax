/* 모두의 제조 AX — 자가진단, 탭, 신청 폼 */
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
    p_equip: "설비·납기 지연",
    p_logi: "배차·재고·물류비",
    p_skill: "숙련공 기술·외국인 매뉴얼",
    w_grant: "정부지원사업 연계",
    w_fast: "빠른 자부담 원포인트 AI",
    b_start: "어디서 시작할지 모름",
    b_vendor: "공급기업 검증이 어려움",
    b_doc: "사업계획서·관리 인력 부족"
  };

  var answers = {};

  var quiz = document.getElementById("quiz");
  var result = document.getElementById("result");
  var progressBar = document.getElementById("progressBar");
  var progressText = document.getElementById("progressText");
  var progressWrap = document.querySelector(".progress");
  var resultDone = document.getElementById("resultDone");

  function stageOf(v) {
    if (v === "d_manual") return ["1단계 · 데이터 정리 이전", "수기·엑셀로 흩어진 기록을 먼저 디지털로 남기는 설계가 필요합니다."];
    if (v === "d_partial") return ["2단계 · 시스템 부분 도입", "ERP·MES·WMS는 있으니 연계와 데이터 품질 정비가 다음 과제입니다."];
    return ["3단계 · AI 적용 준비", "센서·설비 데이터가 쌓이고 있어 바로 AI 모델 적용이 가능합니다."];
  }

  function programOf() {
    var q1 = answers[1], q4 = answers[4];
    if (q4 === "w_fast") {
      return ["자부담 원포인트 AI + AI 바우처(최대 2억) 병행", "한 공정만 6~9주 안에 구축하고, 다음 공고에 AI 바우처로 확장합니다."];
    }
    if (q1 === "m_mid") return ["제조AI특화 스마트공장 (최대 2억)", "AI 적용 고도화 트랙입니다. 제조 50~300인 기업에 맞습니다."];
    if (q1 === "m_small") return ["중소기업 혁신바우처 (최대 5천만)", "첫 도입 소액 트랙입니다. 이후 AI 바우처(최대 2억)로 확장합니다."];
    if (q1 === "logi") return ["중소기업 스마트서비스 (최대 1억)", "물류·유통 업무혁신 트랙이며, 물류산업 AX 실증으로 확장합니다."];
    return ["AI 바우처 (최대 2억)", "솔루션 도입·검증 트랙입니다. 혁신바우처(최대 5천만) 병행도 가능합니다."];
  }

  function periodOf() {
    if (answers[4] === "w_fast") return ["약 6~9주", "진단 2주 + 구축 4~6주(자부담 원포인트)"];
    return ["약 4~6개월", "진단 2~4주 + 공고·선정 6~10주 + 구축 8~12주"];
  }

  function firstOf(v) {
    if (v === "b_vendor") return ["중립 기술 검증 리포트", "같은 기준표로 공급기업 2~3곳을 비교한 결과를 문서로 드립니다."];
    if (v === "b_doc") return ["과제 기획·사업계획서 지원", "공고 일정에 맞춘 과제 구조와 예산, PM 인력을 함께 붙입니다."];
    return ["30분 무료 사전 진단", "대상 공정 1개를 정하는 것부터 시작합니다. 진단 후 우선순위표를 드립니다."];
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
      "추천 사업: " + pg[0],
      "예상 기간: " + pd[0]
    ].join("\n");
  }

  function fillForm() {
    var size = document.getElementById("d-size");
    var issue = document.getElementById("d-issue");
    var summary = document.getElementById("d-summary");
    if (size) size.value = LABEL[answers[1]] || "";
    if (issue) {
      var map = { p_quality: "품질·불량 검사", p_equip: "설비·납기 지연", p_logi: "배차·재고·물류비", p_skill: "숙련공 기술·외국인 매뉴얼" };
      issue.value = map[answers[3]] || "";
    }
    if (summary) summary.value = buildSummary();
  }

  function render() {
    var st = stageOf(answers[2]);
    var pg = programOf();
    var pd = periodOf();
    var ft = firstOf(answers[5]);

    setText("resultTitle", LABEL[answers[1]] + " · " + st[0].split(" · ")[0] + " · " + LABEL[answers[4]]);
    setCell("rStage", "rStageDesc", st[0], st[1]);
    setCell("rProgram", "rProgramDesc", pg[0], pg[1]);
    setCell("rPeriod", "rPeriodDesc", pd[0], pd[1]);
    setCell("rFirst", "rFirstDesc", ft[0], ft[1]);

    result.classList.add("is-on");
    fillForm();
    if (resultDone) resultDone.textContent = "진단 요약이 아래 신청 폼에 입력되었습니다.";
  }

  function updateProgress() {
    var n = Object.keys(answers).length;
    progressBar.style.width = (n / 5 * 100) + "%";
    progressText.textContent = n + " / 5";
    if (progressWrap) progressWrap.setAttribute("aria-valuenow", String(n));
  }

  if (quiz) {
    quiz.addEventListener("click", function (e) {
      var btn = e.target.closest(".opt");
      if (!btn) return;
      var q = btn.getAttribute("data-q");
      var v = btn.getAttribute("data-v");
      answers[q] = v;
      var group = quiz.querySelectorAll('.opt[data-q="' + q + '"]');
      for (var i = 0; i < group.length; i++) group[i].setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true");
      updateProgress();
      if (Object.keys(answers).length === 5) render();
    });
  }

  var resetBtn = document.getElementById("resetQuiz");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      answers = {};
      var all = quiz.querySelectorAll(".opt");
      for (var i = 0; i < all.length; i++) all[i].setAttribute("aria-pressed", "false");
      result.classList.remove("is-on");
      if (resultDone) resultDone.textContent = "";
      var summary = document.getElementById("d-summary");
      if (summary) summary.value = "";
      updateProgress();
      document.getElementById("diagnosis").scrollIntoView({ behavior: "smooth", block: "start" });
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

  /* forms — formsubmit.co AJAX */
  var forms = document.querySelectorAll("form.panel");
  for (var f = 0; f < forms.length; f++) {
    forms[f].addEventListener("submit", function (e) {
      e.preventDefault();
      var form = this;
      var status = form.querySelector(".form-status");
      var btn = form.querySelector('button[type="submit"]');
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });
      payload._subject = "[모두의 제조 AX] " + (form.getAttribute("data-kind") || "신청");
      payload._template = "table";
      payload._captcha = "false";

      status.textContent = "보내는 중입니다.";
      status.className = "form-status";
      if (btn) { btn.disabled = true; btn.textContent = "전송 중"; }

      fetch("https://formsubmit.co/ajax/ecoceo32@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.ok, json: json }; }); })
        .then(function (r) {
          if (r.ok && String(r.json.success) === "true") {
            status.textContent = "신청이 접수되었습니다. 1영업일 안에 담당 컨설턴트가 연락드립니다.";
            status.className = "form-status ok";
            form.reset();
            if (form.id === "panel-demo") {
              var summary = document.getElementById("d-summary");
              if (summary) summary.value = "";
            }
          } else {
            throw new Error(r.json.message || "failed");
          }
        })
        .catch(function () {
          status.innerHTML = "전송이 완료되지 않았습니다. ecoceo32@gmail.com 으로 메일을 보내주시거나 010-3306-4218 로 연락 주세요.";
          status.className = "form-status err";
        })
        .then(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = form.getAttribute("data-kind") === "공급기업 파트너 등록" ? "파트너 등록 신청하기" : "무료 진단 신청하기";
          }
        });
    });
  }

  /* result CTA는 도입기업 탭으로 */
  var cta = document.getElementById("resultCta");
  if (cta) {
    cta.addEventListener("click", function () {
      activateTab("demo");
    });
  }

  /* reveal */
  var els = document.querySelectorAll(".reveal");
  function revealAll() {
    for (var i = 0; i < els.length; i++) els[i].classList.add("is-in");
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (var r = 0; r < els.length; r++) io.observe(els[r]);
    window.setTimeout(revealAll, 2500);
  } else {
    revealAll();
  }
})();
