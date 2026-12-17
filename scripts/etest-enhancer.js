(function () {
  "use strict";

  const IS_TEST = globalThis.__EE_TEST__ === true;
  if (!IS_TEST && window.top !== window) return;
  if (!IS_TEST && window.__eeEtestEnhancerInit) return;
  if (!IS_TEST) window.__eeEtestEnhancerInit = true;

  const isEtestPage = () => /^\/elearning(?:\/|$)/i.test(window.location.pathname);

  const ETEST_INPUT_LENGTH_KEY = "eeEtestInputLengthEnabled";
  const INPUT_LENGTH_MODE_KEY = "eeEtestInputLengthMode";
  const ETEST_COPY_KEY = "eeEtestCopyEnabled";
  const ARCHIVE_ENABLED_KEY = "eeTestArchiveEnabled";
  const ETEST_QUESTION_BUTTONS_KEY = "eeEtestQuestionButtonsEnabled";
  const ETEST_WHOLE_TEST_BUTTON_KEY = "eeEtestWholeTestButtonEnabled";
  const ETEST_INCLUDE_ANSWERS_KEY = "eeEtestIncludeAnswers";
  const ETEST_INCLUDE_IMAGES_KEY = "eeEtestIncludeImages";
  const AI_HELPER_ENABLED_KEY = "eeAiQuestionHelperEnabled";
  const AI_ANSWER_MODE_KEY = "eeAiAnswerMode";
  const AI_FILL_DELAY_KEY = "eeAiFillDelaySeconds";
  const AI_STEP_KEY = "eeAiFillStepSeconds";
  const AI_AUTO_KEY = "eeAiAutoFillEnabled";
  const AI_SEQUENTIAL_KEY = "eeAiSequentialFillEnabled";
  const COPY_BTN_CLASS = "ee-etest-question-copy-btn";
  const COPY_ALL_BTN_CLASS = "ee-etest-copyall-btn";
  const AI_BTN_CLASS = "ee-etest-ai-btn";
  const AI_ANSWER_CLASS = "ee-etest-ai-answer-preview";
  const QUESTION_CONTENT = ".etest-question-content";
  const AI_MATCH_PORT_ID = "ee-etest-ai-match-port";
  const AI_MATCH_EVENT = "ee-etest-ai-apply-matches";
  const STYLE_ID = "ee-etest-copy-style";
  const BLANK_MARKER = "___";
  const SELECTED_MARKER_TOKEN = "\ue000ee-selected\ue001";
  const SELECTED_MARKER_HTML = "<!--ee-selected-choice-->";
  const EXCLUDED_CLASSES = new Set([
    "etest-question-title",
    "etest-question-playactions",
    "etest-question-clearbtn",
    "etest-question-reportbtn",
    COPY_BTN_CLASS,
    COPY_ALL_BTN_CLASS,
    AI_BTN_CLASS,
    AI_ANSWER_CLASS,
  ]);
  const BLOCK_TAGS = new Set([
    "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DL", "DT", "DD",
    "FIGCAPTION", "FIGURE", "FOOTER", "H1", "H2", "H3", "H4", "H5", "H6",
    "HEADER", "HR", "LI", "MAIN", "NAV", "OL", "P", "PRE", "SECTION",
    "TABLE", "TBODY", "TFOOT", "THEAD", "UL",
  ]);
  const SAFE_HTML_TAGS = new Set([
    "B", "BLOCKQUOTE", "CODE", "DIV", "EM", "I", "LI", "OL", "P", "PRE",
    "S", "STRONG", "SUB", "SUP", "TABLE", "TBODY", "TD", "TFOOT", "TH",
    "THEAD", "TR", "U", "UL",
  ]);
  const BLANK_INPUT_TYPES = new Set([
    "", "date", "datetime-local", "email", "month", "number",
    "search", "tel", "text", "time", "url", "week",
  ]);
  const ANSWER_INPUT_TYPES = new Set([...BLANK_INPUT_TYPES].filter((type) => type !== "password"));

  let etestInputLengthEnabled = false;
  let useLengthPlaceholder = false;
  const inputLengthTitles = new Map();
  let inputLengthTooltip = null;
  let inputLengthTooltipOwner = null;

  function hideInputLengthTooltip() {
    window.removeEventListener("scroll", hideInputLengthTooltip, true);
    window.removeEventListener("resize", hideInputLengthTooltip);
    document.removeEventListener("keydown", dismissInputLengthTooltip);
    inputLengthTooltip?.remove();
    inputLengthTooltip = null;
    inputLengthTooltipOwner = null;
  }

  function dismissInputLengthTooltip(event) {
    if (event.key === "Escape") hideInputLengthTooltip();
  }

  function showInputLengthTooltip(input) {
    if (useLengthPlaceholder || lengthOnly) return;
    hideInputLengthTooltip();
    const entry = inputLengthTitles.get(input);
    if (!entry || !document.body) return;
    const rect = input.getBoundingClientRect();
    const tooltip = document.createElement("span");
    tooltip.className = "ee-etest-input-length-tooltip";
    tooltip.textContent = entry.label;
    tooltip.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;padding:4px 7px;border-radius:4px;font:12px/1.4 sans-serif;background:var(--ee-bg,#20262e);color:var(--ee-text,#fff);box-shadow:0 2px 6px #0003;";
    document.body.appendChild(tooltip);
    tooltip.style.left = `${Math.max(4, Math.min(rect.left, window.innerWidth - tooltip.offsetWidth - 4))}px`;
    tooltip.style.top = `${Math.max(4, Math.min(rect.bottom + 6, window.innerHeight - tooltip.offsetHeight - 4))}px`;
    inputLengthTooltip = tooltip;
    inputLengthTooltipOwner = input;
    window.addEventListener("scroll", hideInputLengthTooltip, true);
    window.addEventListener("resize", hideInputLengthTooltip);
    document.addEventListener("keydown", dismissInputLengthTooltip);
  }
  let etestCopyEnabled = false;
  let archiveEnabled = false;
  let archiveSession = null;
  let archiveTimer = null;
  const archiveImages = new WeakMap();
  let questionButtonsEnabled = true;
  let wholeTestButtonEnabled = true;
  let includeSelectedAnswers = true;
  let includeWholeTestImages = true;
  let aiHelperEnabled = false;
  let aiAnswerMode = "buttons";
  let aiHelperReplies = new WeakMap();
  let aiAnswerPreview = null;
  const HINT_OPACITY_KEY = "eeEtestHintOpacity";
  let hintOpacity = 35;
  const activePlaceholders = new Map();
  let shiftHeld = false;
  let lengthOnly = false;
  let lastShiftTime = -Infinity;
  let lastShiftQuestion = null;
  let aiFillDelaySeconds = 0;
  let aiSequentialFillEnabled = false;
  let aiFillStepSeconds = 0.5;
  let aiAutoFillEnabled = false;
  let aiQueue = null;
  let aiMatchRequestSequence = 0;
  let observerTimer = null;
  let snapshotTimer = null;
  let observer = null;
  let listenersInstalled = false;
  let seenSequence = 0;
  let activeTestScope = "";
  let activePlayerRoot = null;
  let lastAiQuestionContent = null;
  const seenQuestions = new Map();
  let aiRequestGeneration = 0;
  const pendingAiRequests = new Map();
  const boundAiButtons = new WeakSet();
  const preferenceOverrides = {};

  function getMessage(key, fallback, substitutions) {
    try {
      return EE.getMessage(key, substitutions) || fallback;
    } catch (_) {
      return fallback;
    }
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function decodeBasicEntities(value) {
    const decodeCodePoint = (raw, radix) => {
      const codePoint = parseInt(raw, radix);
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : "";
    };
    return String(value || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&#(\d+);/g, (_, code) => decodeCodePoint(code, 10))
      .replace(/&#x([0-9a-f]+);/gi, (_, code) => decodeCodePoint(code, 16))
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, "\"")
      .replace(/&#39;|&apos;/gi, "'");
  }

  function normalizeInlineText(value) {
    return String(value || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t\f\v]+/g, " ")
      .trim();
  }

  function normalizeStructuredText(value) {
    const lines = String(value || "")
      .replace(/\r\n?/g, "\n")
      .replace(/\u00a0/g, " ")
      .split("\n")
      .map((line) => normalizeInlineText(line));
    const output = [];
    lines.forEach((line) => {
      if (line) {
        output.push(line);
      } else if (output.length && output[output.length - 1] !== "") {
        output.push("");
      }
    });
    while (output[0] === "") output.shift();
    while (output[output.length - 1] === "") output.pop();
    return output.join("\n");
  }

  function hasClass(element, className) {
    if (!element || !className) return false;
    if (element.classList && typeof element.classList.contains === "function") {
      return element.classList.contains(className);
    }
    return String(element.className || "").split(/\s+/).includes(className);
  }

  function shouldExcludeElement(element) {
    if (!element || element.nodeType !== 1) return false;
    for (const className of EXCLUDED_CLASSES) {
      if (hasClass(element, className)) return true;
    }
    return ["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT"].includes(element.tagName);
  }

  function getOptionText(option) {
    if (!option) return "";
    const visible = normalizeInlineText(option.textContent || option.label || "");
    if (visible) return visible;
    const htmlText = typeof option.getAttribute === "function"
      ? option.getAttribute("data-htmltext")
      : option.dataHtmlText;
    return normalizeInlineText(decodeBasicEntities(htmlText));
  }

  function isPlaceholderOption(option, index = 0) {
    const text = getOptionText(option);
    const normalized = text.toLocaleLowerCase();
    if (!text) return true;
    if (/^-{1,}\s*.*\s*-{1,}$/.test(text)) return true;
    if (/^(choose|select|pick|vyber|vyberte|zvoľ|zvolte|zvolte|vyberte|vyberte)\b/u.test(normalized)) return true;
    const value = option && option.value != null ? String(option.value) : "";
    return index === 0 && !value && (option.disabled || option.hidden || option.selected);
  }

  function getChoiceLabels(select) {
    return getDropdownOptions(select).map(getOptionText);
  }

  function getDropdownOptions(select) {
    const options = Array.from((select && select.options) || []);
    const seen = new Set();
    return options.filter((option, index) => {
      if (option.disabled || option.hidden || option.parentElement?.disabled || isPlaceholderOption(option, index)) return false;
      const label = getOptionText(option);
      if (!label || seen.has(label)) return false;
      seen.add(label);
      return true;
    });
  }

  function selectedOptionLabels(select) {
    const options = Array.from((select && select.options) || []);
    return options
      .filter((option, index) => option.selected && !isPlaceholderOption(option, index))
      .map(getOptionText)
      .filter(Boolean);
  }

  function sanitizeImageSource(source) {
    if (!source) return "";
    if (/^data:image\/(?:avif|gif|jpeg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(source)) {
      return source.replace(/\s+/g, "");
    }
    try {
      const url = new URL(source, typeof document !== "undefined" ? document.baseURI : undefined);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function sanitizeLinkTarget(target) {
    if (!target) return "";
    try {
      const url = new URL(target, typeof document !== "undefined" ? document.baseURI : undefined);
      return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function serializeChildren(node, includeImages, fieldIds) {
    return Array.from(node.childNodes || []).reduce((result, child) => {
      const serialized = serializeNode(child, includeImages, fieldIds);
      result.plain += serialized.plain;
      result.html += serialized.html;
      return result;
    }, { plain: "", html: "" });
  }

  function formatAnswerOptionText(value) {
    return normalizeInlineText(value).replace(/^([A-Za-z]|\d+)\s*[).:-]\s*/, "$1) ");
  }

  function isSelectedChoice(element) {
    if (!element || !hasClass(element, "etest-alist-answer")) return false;
    if (element.getAttribute) {
      if (element.getAttribute("aria-checked") === "true") return true;
      if (element.getAttribute("aria-selected") === "true") return true;
    }
    if (["selected", "checked", "isSelected", "is-selected", "etest-answered"].some((name) => hasClass(element, name))) {
      return true;
    }
    return Boolean(
      typeof element.querySelector === "function"
      && element.querySelector("input[type='checkbox']:checked, input[type='radio']:checked"),
    );
  }

  function readableMath(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.nodeValue || "";
    const tag = String(node.tagName || "").toLowerCase();
    if (["annotation", "annotation-xml"].includes(tag)) return "";
    const children = Array.from(node.children || node.childNodes || []).filter(child => child.nodeType === 1);
    const parts = children.map(readableMath);
    if (tag === "mfrac") return `(${parts[0] || ""})/(${parts[1] || ""})`;
    if (tag === "msup") return `${parts[0] || ""}^(${parts[1] || ""})`;
    if (tag === "msub") return `${parts[0] || ""}_(${parts[1] || ""})`;
    if (tag === "msqrt") return `√(${parts.join("")})`;
    if (tag === "mover" && /[→⃗]/.test(parts[1] || "")) return `vec(${parts[0] || ""})`;
    return Array.from(node.childNodes || []).map(readableMath).join("");
  }

  function serializeNode(node, includeImages, fieldIds) {
    if (!node) return { plain: "", html: "" };
    if (node.nodeType === 3) {
      return { plain: node.nodeValue || "", html: escapeHtml(node.nodeValue || "") };
    }
    if (node.nodeType !== 1 || shouldExcludeElement(node)) return { plain: "", html: "" };

    if (hasClass(node, "katex") && typeof node.querySelector === "function") {
      const math = node.querySelector(".katex-mathml math, math");
      const visual = node.querySelector(".katex-html");
      const plain = math ? readableMath(math) : String(visual?.textContent || "");
      return { plain, html: escapeHtml(plain) };
    }
    const tagName = String(node.tagName || "").toUpperCase();
    if (tagName === "BR") return { plain: "\n", html: "<br>" };
    if (tagName === "SELECT") {
      const choices = getChoiceLabels(node);
      if (!choices.length) return { plain: BLANK_MARKER, html: `<span>${BLANK_MARKER}</span>` };
      const label = `[${choices.join(" / ")}]`;
      return { plain: label, html: `<span>${escapeHtml(label)}</span>` };
    }
    if (fieldIds?.has(node)) return { plain: `[blank:${fieldIds.get(node)}]`, html: "" };
    if (tagName === "TEXTAREA") {
      return { plain: BLANK_MARKER, html: `<span>${BLANK_MARKER}</span>` };
    }
    if (tagName === "INPUT") {
      const type = String(node.type || (node.getAttribute && node.getAttribute("type")) || "").toLowerCase();
      if (BLANK_INPUT_TYPES.has(type)) {
        return { plain: BLANK_MARKER, html: `<span>${BLANK_MARKER}</span>` };
      }
      return { plain: "", html: "" };
    }
    if (tagName === "IMG") {
      const alt = normalizeInlineText(node.alt || (node.getAttribute && node.getAttribute("alt")) || "");
      if (!includeImages) return { plain: alt, html: escapeHtml(alt) };
      const source = sanitizeImageSource(node.currentSrc || node.src || (node.getAttribute && node.getAttribute("src")));
      if (!source) return { plain: "", html: "" };
      return {
        plain: alt ? `\n[${alt}]\n` : "\n",
        html: `<img src="${escapeHtml(source)}" alt="${escapeHtml(alt)}" style="max-width:100%;height:auto;">`,
      };
    }

    if ((hasClass(node, "etest-answer-input-field-outer") || hasClass(node, "etest-agroups-select-outer"))
      && typeof node.querySelector === "function") {
      const select = node.querySelector("select");
      if (select) return serializeNode(select, includeImages);
    }

    if (hasClass(node, "etest-pair-item") && typeof node.querySelector === "function") {
      const left = node.querySelector(".pair-l");
      const right = node.querySelector(".pair-r");
      if (left && right) {
        const leftValue = serializeNode(left, includeImages);
        const rightValue = serializeNode(right, includeImages);
        const leftPlain = normalizeStructuredText(leftValue.plain).replace(/\n+/g, " ");
        const rightPlain = normalizeStructuredText(rightValue.plain).replace(/\n+/g, " ");
        return {
          plain: `${leftPlain} → ${rightPlain}\n`,
          html: `<div>${leftValue.html} → ${rightValue.html}</div>`,
        };
      }
    }

    if (tagName === "TR") {
      const cells = Array.from(node.childNodes || []).filter((child) => ["TD", "TH"].includes(child.tagName));
      const values = cells.map((cell) => serializeChildren(cell, includeImages, fieldIds));
      return {
        plain: `${values.map((value) => normalizeStructuredText(value.plain).replace(/\n+/g, " ")).join("\t")}\n`,
        html: `<tr>${values.map((value, index) => `<${cells[index].tagName.toLowerCase()}>${value.html}</${cells[index].tagName.toLowerCase()}>`).join("")}</tr>`,
      };
    }

    const children = serializeChildren(node, includeImages, fieldIds);
    if (hasClass(node, "etest-answer-num")) {
      return { plain: `${children.plain} `, html: `${children.html} ` };
    }
    if (hasClass(node, "etest-alist-answer")) {
      const line = formatAnswerOptionText(normalizeStructuredText(children.plain).replace(/\n+/g, " "));
      const selectedPlain = isSelectedChoice(node) ? ` ${SELECTED_MARKER_TOKEN}` : "";
      const selectedHtml = isSelectedChoice(node) ? SELECTED_MARKER_HTML : "";
      return {
        plain: line ? `${line}${selectedPlain}\n` : "",
        html: line ? `<div>${children.html}${selectedHtml}</div>` : "",
      };
    }
    if (hasClass(node, "etest-alist-abcd")) {
      return {
        plain: `\n\n${normalizeStructuredText(children.plain)}`,
        html: `<div>${children.html}</div>`,
      };
    }

    if (tagName === "A") {
      const href = sanitizeLinkTarget(node.href || (node.getAttribute && node.getAttribute("href")));
      return {
        plain: children.plain,
        html: href ? `<a href="${escapeHtml(href)}">${children.html}</a>` : children.html,
      };
    }

    if (BLOCK_TAGS.has(tagName)) {
      const safeTag = SAFE_HTML_TAGS.has(tagName) ? tagName.toLowerCase() : "div";
      return {
        plain: `\n${children.plain}\n`,
        html: `<${safeTag}>${children.html}</${safeTag}>`,
      };
    }
    if (SAFE_HTML_TAGS.has(tagName)) {
      const safeTag = tagName.toLowerCase();
      return { plain: children.plain, html: `<${safeTag}>${children.html}</${safeTag}>` };
    }
    return children;
  }

  function extractElementText(element) {
    return normalizeStructuredText(serializeNode(element, false).plain)
      .replaceAll(SELECTED_MARKER_TOKEN, "")
      .replace(/\n+/g, " ")
      .trim();
  }

  function collectSelectedAnswers(content) {
    if (!content || typeof content.querySelectorAll !== "function") return [];
    const answers = [];
    const sources = new Set();
    const addAnswer = (value, source) => {
      const normalized = normalizeInlineText(value);
      if (!normalized || sources.has(source)) return;
      sources.add(source);
      answers.push(normalized);
    };

    content.querySelectorAll("input, textarea, select").forEach((control, index) => {
      const tagName = String(control.tagName || "").toUpperCase();
      const type = String(control.type || "").toLowerCase();
      if (tagName === "SELECT") {
        selectedOptionLabels(control).forEach((label, optionIndex) => addAnswer(label, `select-${index}-${optionIndex}`));
      } else if (tagName === "TEXTAREA" || (tagName === "INPUT" && ANSWER_INPUT_TYPES.has(type))) {
        addAnswer(control.value, `field-${index}`);
      } else if (tagName === "INPUT" && ["checkbox", "radio"].includes(type) && control.checked) {
        const host = typeof control.closest === "function"
          ? (control.closest(".etest-alist-answer") || control.closest("label"))
          : null;
        if (!host || !hasClass(host, "etest-alist-answer")) {
          addAnswer(host ? extractElementText(host) : control.value, `check-${index}`);
        }
      }
    });

    content.querySelectorAll(".etest-alist-ordering").forEach((list, index) => {
      const order = Array.from(list.querySelectorAll(".etest-alist-answer"))
        .map(extractElementText)
        .filter(Boolean);
      if (order.length) addAnswer(order.join(" → "), `order-${index}`);
    });

    content.querySelectorAll(".etest-pair-item").forEach((pair, index) => {
      const left = pair.querySelector(".pair-l");
      const right = pair.querySelector(".pair-r");
      const leftText = left ? extractElementText(left) : "";
      const rightText = right ? extractElementText(right) : "";
      if (leftText && rightText) addAnswer(`${leftText} → ${rightText}`, `pair-${index}`);
    });
    return answers;
  }

  function getQuestionNumber(content) {
    if (!content || typeof content.querySelector !== "function") return "";
    for (const selector of [".etest-question-number-value", ".etest-question-number-result", ".etest-question-number-title"]) {
      const value = normalizeInlineText(content.querySelector(selector)?.textContent || "");
      const number = value.match(/\d+(?:[._-]\d+)*/)?.[0];
      if (number) return number.slice(0, 40);
    }
    return "";
  }

  function getQuestionIdentity(content, index, plainBody) {
    const explicitKeys = ["data-cardid", "data-questionid", "data-question-id", "data-id", "data-eid"];
    for (const key of explicitKeys) {
      const value = content && typeof content.getAttribute === "function" ? content.getAttribute(key) : "";
      if (value) return `${key}:${value}`;
    }
    const number = getQuestionNumber(content);
    if (number) return `number:${number}`;
    return `position:${index}:${plainBody.slice(0, 120)}`;
  }

  function getQuestionType(content) {
    if (!content || typeof content.querySelector !== "function") return "question";
    if (content.querySelector(".etest-agroups")) return "grouping";
    const types = [
      ["ordering", ".etest-alist-ordering"],
      ["matching", ".etest-pair-item"],
      ["choice", ".etest-alist-answer"],
      ["dropdown", "select"],
      ["fill-in", "textarea, input:not([type='radio']):not([type='checkbox'])"],
    ].filter(([, selector]) => content.querySelector(selector)).map(([type]) => type);
    if (types.includes("ordering")) return "ordering";
    if (types.includes("matching")) return "matching";
    if (types.length > 1) return "mixed";
    if (types.length) return types[0];
    return "question";
  }

  function isBlankControl(control) {
    if (String(control?.tagName || "").toUpperCase() === "TEXTAREA") return true;
    return BLANK_INPUT_TYPES.has(String(control?.type || "").toLowerCase());
  }

  function blankFields(content) {
    return Array.from(content.querySelectorAll("textarea, input")).filter(isBlankControl);
  }

  function indexedQuestionBody(content) {
    const ids = new Map(blankFields(content).map((field, index) => [field, index]));
    return normalizeStructuredText(serializeNode(content, false, ids).plain);
  }

  function getQuestionInteractionData(content, type) {
    if (!content || typeof content.querySelectorAll !== "function") return {};
    const interactionData = {};
    if (type === "choice" || type === "ordering" || type === "mixed") {
      interactionData.options = Array.from(content.querySelectorAll(".etest-alist-answer"))
        .map(extractElementText)
        .filter(Boolean);
    }
    if (type === "choice" || type === "mixed") {
      if (hasSingleChoice(content)) interactionData.choiceLimit = 1;
    }
    if (type === "grouping") {
      interactionData.groups = getGroupingTargets(content).map(group => group.label);
      interactionData.options = getGroupingItems(content).map(extractElementText);
    }
    if (type === "dropdown" || type === "mixed") {
      interactionData.dropdowns = Array.from(content.querySelectorAll("select"))
        .map(getChoiceLabels)
        .filter((choices) => choices.length);
    }
    if (type === "fill-in" || type === "mixed") {
      interactionData.blanks = blankFields(content).length;
    }
    if (type === "matching") {
      interactionData.pairs = Array.from(content.querySelectorAll(".etest-pair-item"))
        .map((pair) => {
          const left = pair.querySelector(".pair-l");
          const right = pair.querySelector(".pair-r");
          return left && right ? [extractElementText(left), extractElementText(right)] : null;
        })
        .filter((pair) => pair && pair[0] && pair[1]);
    }
    return interactionData;
  }

  function buildQuestionModel(content, index = 0) {
    const withoutImages = serializeNode(content, false);
    const withImages = serializeNode(content, true);
    const plainBody = normalizeStructuredText(withoutImages.plain);
    const type = getQuestionType(content);
    return {
      identity: getQuestionIdentity(content, index, plainBody),
      number: getQuestionNumber(content),
      plainBody,
      htmlBody: withImages.html,
      htmlBodyWithoutImages: withoutImages.html,
      answers: collectSelectedAnswers(content),
      type,
      interactionData: getQuestionInteractionData(content, type),
      order: index,
    };
  }

  function renderAnswerPlain(answers) {
    const label = getMessage("etestSelectedAnswer", "Selected answer");
    if (!answers.length) return "";
    if (answers.length === 1) return `${label}: ${answers[0]}`;
    return `${label}:\n${answers.map((answer) => `- ${answer}`).join("\n")}`;
  }

  function renderQuestionPlain(model, options = {}) {
    const prefix = options.numbered ? `${options.index + 1}. ` : "";
    const marker = `(${getMessage("etestSelectedMarker", "selected")})`;
    const body = String(model.plainBody || "").replaceAll(
      ` ${SELECTED_MARKER_TOKEN}`,
      options.includeAnswers ? ` ${marker}` : "",
    );
    const sections = [`${prefix}${body}`.trim()];
    const answer = options.includeAnswers ? renderAnswerPlain(model.answers || []) : "";
    if (answer) sections.push(answer);
    return `${sections.filter(Boolean).join("\n\n")}\n`;
  }

  function renderAnswerHtml(answers) {
    const label = escapeHtml(getMessage("etestSelectedAnswer", "Selected answer"));
    if (!answers.length) return "";
    if (answers.length === 1) return `<p><strong>${label}:</strong> ${escapeHtml(answers[0])}</p>`;
    return `<div><strong>${label}:</strong><ul>${answers.map((answer) => `<li>${escapeHtml(answer)}</li>`).join("")}</ul></div>`;
  }

  function renderQuestionHtml(model, options = {}) {
    const number = options.numbered ? `<strong>${options.index + 1}. </strong>` : "";
    const selectedMarker = ` <span>(${escapeHtml(getMessage("etestSelectedMarker", "selected"))})</span>`;
    const body = String(options.includeImages ? model.htmlBody : model.htmlBodyWithoutImages).replaceAll(
      SELECTED_MARKER_HTML,
      options.includeAnswers ? selectedMarker : "",
    );
    const answer = options.includeAnswers ? renderAnswerHtml(model.answers || []) : "";
    const type = escapeHtml(model.type || "question");
    const interactionData = encodeURIComponent(JSON.stringify(model.interactionData || {}));
    return `<section data-ee-question-type="${type}" data-ee-question-data="${escapeHtml(interactionData)}">${number}${body}${answer}</section>`;
  }

  function renderTestPayload(models, options = {}) {
    const plain = models.map((model, index) => renderQuestionPlain(model, {
      numbered: true,
      index,
      includeAnswers: options.includeAnswers,
    }).trimEnd()).join("\n\n") + (models.length ? "\n" : "");
    const html = models.map((model, index) => renderQuestionHtml(model, {
      numbered: true,
      index,
      includeAnswers: options.includeAnswers,
      includeImages: options.includeImages,
    })).join("<hr>");
    return { plain, html };
  }

  function writePlainText(text) {
    const copyWithLegacyCommand = () => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
      (document.body || document.documentElement).appendChild(textarea);
      textarea.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } finally {
        textarea.remove();
      }
      return copied ? Promise.resolve() : Promise.reject(new Error("Clipboard copy was rejected"));
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(copyWithLegacyCommand);
    }
    return copyWithLegacyCommand();
  }

  function writeClipboard(payload) {
    const canWriteRich = navigator.clipboard
      && typeof navigator.clipboard.write === "function"
      && typeof ClipboardItem === "function"
      && typeof Blob === "function";
    if (!canWriteRich || !payload.html) return writePlainText(payload.plain);
    const item = new ClipboardItem({
      "text/plain": new Blob([payload.plain], { type: "text/plain" }),
      "text/html": new Blob([payload.html], { type: "text/html" }),
    });
    return navigator.clipboard.write([item]).catch(() => writePlainText(payload.plain));
  }

  function flashFeedback(button, icon, status, ok, successMessage) {
    const originalClass = icon.className;
    const originalLabel = button.getAttribute("aria-label") || "";
    const message = ok
      ? (successMessage || getMessage("etestCopySucceeded", "Copied"))
      : getMessage("etestCopyFailed", "Copy failed");
    icon.className = ok ? "fa fa-fw fa-check" : "fa fa-fw fa-times";
    button.classList.add(ok ? "ee-copy-ok" : "ee-copy-fail");
    button.setAttribute("aria-label", message);
    button.title = message;
    status.textContent = message;
    setTimeout(() => {
      icon.className = originalClass;
      button.classList.remove("ee-copy-ok", "ee-copy-fail");
      button.setAttribute("aria-label", originalLabel);
      button.title = originalLabel;
      status.textContent = "";
    }, 1200);
  }

  function createIconButton(className, label, iconClass = "fa fa-fw fa-copy") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.title = label;
    button.setAttribute("aria-label", label);
    const icon = document.createElement("i");
    icon.className = iconClass;
    icon.setAttribute("aria-hidden", "true");
    const status = document.createElement("span");
    status.className = "ee-etest-copy-status";
    status.setAttribute("aria-live", "polite");
    button.appendChild(icon);
    button.appendChild(status);
    return { button, icon, status };
  }

  function refreshTestScope() {
    const locationKey = `${window.location.pathname}${window.location.search}`;
    const playerRoot = document.querySelector(".etest-player");
    const playerChanged = activePlayerRoot && playerRoot !== activePlayerRoot;
    const routeChanged = activeTestScope && locationKey !== activeTestScope;
    if (playerChanged || routeChanged) {
      aiHelperReplies = new WeakMap();
      hideAiAnswer();
      cancelAiRequests();
      seenQuestions.clear();
      seenSequence = 0;
    }
    activePlayerRoot = playerRoot;
    activeTestScope = locationKey;
    wakeAiQueue();
  }

  function snapshotQuestion(content, index = 0) {
    if (!content) return;
    const model = buildQuestionModel(content, index);
    if (!model.plainBody) return;
    const previous = seenQuestions.get(model.identity);
    model.seenAt = previous ? previous.seenAt : seenSequence++;
    seenQuestions.set(model.identity, model);
  }

  function snapshotVisibleQuestions() {
    refreshTestScope();
    const contents = Array.from(document.querySelectorAll(".etest-question-content"));
    contents.forEach((content, index) => {
      snapshotQuestion(content, index);
    });
    return contents;
  }

  function archiveImage(image) {
    const source = image.currentSrc || image.src || "";
    const cached = archiveImages.get(image);
    if (cached?.source === source && image.complete) return cached.result;
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) return null;
    let result = null;
    try {
      // Copy only already-loaded pixels. Never retain/fetch signed image URLs.
      if (image.naturalWidth * image.naturalHeight > 16000000) return null;
      const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/png");
      if (data.length <= 220000) result = { data, alt: String(image.alt || "").slice(0, 300) };
    } catch (_) { /* Unreadable cross-origin pixels are marked as omitted. */ }
    archiveImages.set(image, { source, result });
    return result;
  }

  function flushArchive() {
    clearTimeout(archiveTimer);
    archiveTimer = null;
    const session = archiveSession;
    if (!archiveEnabled || !session?.pending.size) return;
    const snapshot = { id: session.id, title: session.title, sequence: ++session.sequence, questions: [...session.pending.values()] };
    session.pending.clear();
    try {
      chrome.runtime.sendMessage({ type: "ee-test-archive-save", snapshot }, (response) => {
        if (chrome.runtime.lastError || !response?.ok) {
          if (archiveEnabled && archiveSession === session) {
            for (const question of snapshot.questions) {
              const latest = [...session.seen.values()].find((entry) => entry.id === question.id);
              if (latest?.signature === JSON.stringify(question) && !session.pending.has(question.id)) session.pending.set(question.id, question);
            }
          }
          chrome.storage.local.set({ eeTestArchiveStatus: response?.error === "eeArchiveFull" ? "eeArchiveFull"
            : response?.error === "eeArchiveUnsupported" ? "eeArchiveUnsupported" : "eeArchiveStorageError" });
        }
      });
    } catch (_) { /* An invalidated extension context cannot save; never interrupt the test. */ }
  }

  function getArchiveTestTitle(root) {
    for (const selector of [".etest-player-title-name", ".etest-header-title", ".etest-introslide-hero-title"]) {
      const heading = root?.querySelector(selector);
      const name = heading?.querySelector?.(".interactiveElem");
      const source = name || heading;
      const clone = source?.cloneNode?.(true);
      clone?.querySelectorAll(".sr-only, .etest-player-title-time, .etest-player-title-score, .desc-icon").forEach(node => node.remove());
      const title = String((clone || source)?.textContent || "").replace(/\s+/g, " ").trim();
      if (title) return title.slice(0, 160);
    }
    return "";
  }

  function captureArchiveVisible() {
    if (!archiveEnabled || !isEtestPage()) return;
    const root = document.querySelector(".etest-player");
    if (!root) { flushArchive(); archiveSession = null; return; }
    const route = `${window.location.pathname}${window.location.search}`;
    if (!archiveSession || archiveSession.root !== root || archiveSession.route !== route) {
      flushArchive();
      archiveSession = { id: crypto.randomUUID(), root, route, sequence: 0, pending: new Map(), seen: new Map(),
        title: getArchiveTestTitle(root) };
    }
    const session = archiveSession;
    const title = getArchiveTestTitle(root);
    const titleChanged = Boolean(title && title !== session.title);
    if (titleChanged) session.title = title;
    root.querySelectorAll(".etest-question-content").forEach((content, index) => {
      const model = { plainBody: normalizeStructuredText(serializeNode(content, false).plain),
        number: getQuestionNumber(content), answers: collectSelectedAnswers(content) };
      let body = model.plainBody.replaceAll(SELECTED_MARKER_TOKEN, "");
      if (model.number && body.startsWith(`${model.number}\n`)) body = body.slice(model.number.length + 1);
      const identity = getQuestionIdentity(content, index, body);
      const previous = session.seen.get(identity);
      if (!previous && session.seen.size >= 300) {
        chrome.storage.local.set({ eeTestArchiveStatus: "eeArchiveFull" });
        return;
      }
      const imageNodes = [...content.querySelectorAll("img")].filter((image) => !shouldExcludeElement(image));
      const images = imageNodes.slice(0, 4).map(archiveImage).filter(Boolean);
      const visualsOmitted = images.length < imageNodes.length || Array.from(content.querySelectorAll("svg, canvas")).some(node => !node.closest(".katex")?.querySelector("math"));
      if (!body && !images.length && !visualsOmitted) return;
      const choices = [...content.querySelectorAll(".etest-alist-answer")].filter(isSelectedChoice).map(extractElementText);
      const question = { id: previous?.id || `q${session.seen.size}`, number: model.number, body, answers: [...choices, ...model.answers],
        images, visualsOmitted };
      const signature = JSON.stringify(question);
      if (previous?.signature === signature) {
        // Persist a late native title even when no answers changed. Resend one
        // current question using the existing validated snapshot contract.
        if (titleChanged && !session.pending.size) session.pending.set(question.id, question);
        return;
      }
      session.seen.set(identity, { id: question.id, signature });
      session.pending.set(question.id, question);
    });
    if (session.pending.size && !archiveTimer) archiveTimer = setTimeout(flushArchive, 250);
  }

  function getSeenQuestionModels() {
    snapshotVisibleQuestions();
    return Array.from(seenQuestions.values())
      .filter((model) => model.plainBody)
      .sort((a, b) => {
        const aNumber = Number.parseFloat(a.number);
        const bNumber = Number.parseFloat(b.number);
        if (Number.isFinite(aNumber) && Number.isFinite(bNumber) && aNumber !== bNumber) return aNumber - bNumber;
        return a.seenAt - b.seenAt;
      });
  }

  function getBlankControls(content) {
    if (!content || typeof content.querySelectorAll !== "function") return [];
    return Array.from(content.querySelectorAll("textarea, input"))
      .filter(isBlankControl);
  }

  function getDropdownOption(select, answerIndex) {
    return getDropdownOptions(select)[answerIndex] || null;
  }

  function setControlValue(control, value) {
    control.value = value;
    control.dispatchEvent(new Event("input", { bubbles: true }));
    control.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function syncDropdownDisplay(select, option) {
    if (!select || !option || typeof select.closest !== "function") return;
    const host = select.closest(".etest-answer-input-field-outer");
    const buttonId = select.id ? `${select.id}-button` : "";
    const button = buttonId && typeof select.ownerDocument?.getElementById === "function"
      ? select.ownerDocument.getElementById(buttonId)
      : null;
    const label = button?.querySelector?.(".ui-selectmenu-text")
      || host?.querySelector?.(".ui-selectmenu-text")
      || select.parentElement?.querySelector?.(".ui-selectmenu-text");
    if (!label) return;
    label.textContent = getOptionText(option);
    if (label.classList && typeof label.classList.add === "function") {
      label.classList.add("ee-etest-ai-filled-select");
    }
  }

  function applyDropdownOption(select, answerIndex) {
    const option = getDropdownOption(select, answerIndex);
    if (!option || select.disabled || selectedOptionLabels(select).length) return 0;
    if (hasClass(select, "etest-answer-input-field-select")) {
      const event = new CustomEvent("ee-etest-ai-select-option", {
        bubbles: true, cancelable: true, detail: option.index,
      });
      if (!select.dispatchEvent(event)) return select.selectedIndex === option.index ? 1 : 0;
    }
    select.value = option.value;
    option.selected = true;
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
    syncDropdownDisplay(select, option);
    return 1;
  }

  function getMatchingRows(content) {
    return Array.from(content.querySelectorAll(".etest-pair-item"));
  }

  function getOrderingRows(content) {
    return Array.from(content.querySelectorAll(".etest-alist-ordering .etest-alist-answer"));
  }

  function hasSingleChoice(content) {
    return Boolean(content.querySelector?.(
      ".etest-alist-abcd2:not(.multiChoice) > .etest-alist-answer, .etest-alist-answer[role='radio'], .etest-alist-answer input[type='radio']",
    ));
  }

  function hasOrderingAnswer(content) {
    const nativeList = content.querySelector?.(".etest-alist-ordering.etest-play");
    if (nativeList) return hasClass(nativeList, "etest-ordering-moved");
    return getOrderingRows(content).some((row, index) => Number.parseInt(row.dataset?.ind, 10) !== index);
  }

  function getGroupingItems(content) {
    return Array.from(content.querySelectorAll(".etest-agroups .etest-agroup-item"));
  }

  function getGroupingTargets(content) {
    return Array.from(content.querySelectorAll(".etest-agroups .etest-agroup")).flatMap((group) => {
      const label = extractElementText(group.querySelector(".etest-agroup-title"));
      const list = group.querySelector(".etest-agroup-items");
      return label && list ? [{ label, list }] : [];
    });
  }

  function groupingSteps(content, indexes) {
    if (!Array.isArray(indexes)) return [];
    const items = getGroupingItems(content);
    const groups = getGroupingTargets(content);
    if (!items.length || items.length !== indexes.length || !indexes.every(index => Number.isInteger(index) && groups[index])) return [];
    return items.flatMap((item, index) => {
      const target = groups[indexes[index]].list;
      if (target.contains(item)) return [];
      return [() => dispatchMouseDrag(item, target) && target.contains(item) ? 1 : 0];
    });
  }

  function hasMatchingAnswer(content) {
    return getMatchingRows(content).some((row) => hasClass(row, "isConnected"));
  }

  function dispatchMouseDrag(source, target, { before = false } = {}) {
    if (!source || !target || typeof source.getBoundingClientRect !== "function") return false;
    const sourceBox = source.getBoundingClientRect();
    const targetBox = target.getBoundingClientRect();
    if (!sourceBox.width || !sourceBox.height || !targetBox.width || !targetBox.height) return false;
    const startX = sourceBox.left + (sourceBox.width / 2);
    const startY = sourceBox.top + (sourceBox.height / 2);
    const endX = targetBox.left + (targetBox.width / 2);
    const endY = targetBox.top + (targetBox.height * (before ? 0.2 : 0.5));
    const mouse = (type, x, y, buttons) => new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      buttons,
      clientX: x,
      clientY: y,
      screenX: x,
      screenY: y,
    });
    const dispatch = (targetNode, type, x, y, buttons) => {
      const event = mouse(type, x, y, buttons);
      try {
        Object.defineProperty(event, "which", { value: buttons ? 1 : 0 });
      } catch (_) {
        // Browsers with a non-configurable MouseEvent.which derive it from button.
      }
      targetNode.dispatchEvent(event);
    };
    dispatch(source, "mousedown", startX, startY, 1);
    dispatch(document, "mousemove", startX + Math.sign(endX - startX || 1) * 6, startY + Math.sign(endY - startY || 1) * 6, 1);
    dispatch(document, "mousemove", startX + ((endX - startX) / 2), startY + ((endY - startY) / 2), 1);
    const endTarget = typeof target.dispatchEvent === "function" ? target : document;
    dispatch(endTarget, "mousemove", endX, endY, 1);
    dispatch(endTarget, "mouseup", endX, endY, 0);
    return true;
  }

  function applyAiMatches(content, matches) {
    const rows = getMatchingRows(content);
    if (!Array.isArray(matches)) return 0;
    if (matches.length !== rows.length || hasMatchingAnswer(content)) return 0;
    const validMatches = matches.every((match) => Number.isInteger(match.left) && Number.isInteger(match.right)
      && match.left >= 0 && match.left < rows.length && match.right >= 0 && match.right < rows.length);
    if (!validMatches || new Set(matches.map((match) => match.left)).size !== rows.length
      || new Set(matches.map((match) => match.right)).size !== rows.length) return 0;
    if (!IS_TEST) return applyAiMatchesThroughPage(content, matches);
    return matches.reduce((applied, match) => {
      const source = rows[match.right].querySelector(".pair-r");
      const target = rows[match.left];
      return dispatchMouseDrag(source, target) ? applied + 1 : applied;
    }, 0);
  }

  function applyAiMatchesThroughPage(content, matches, step) {
    if (!content || !document.documentElement) return 0;
    let port = document.getElementById(AI_MATCH_PORT_ID);
    if (!port) {
      port = document.createElement("div");
      port.id = AI_MATCH_PORT_ID;
      port.hidden = true;
      document.documentElement.appendChild(port);
    }
    const requestId = String(++aiMatchRequestSequence);
    content.dataset.eeAiMatchRequest = requestId;
    port.dataset.request = JSON.stringify({ id: requestId, matches, ...(step === undefined ? {} : { step }) });
    delete port.dataset.response;
    window.dispatchEvent(new Event(AI_MATCH_EVENT));
    delete content.dataset.eeAiMatchRequest;
    try {
      const response = JSON.parse(port.dataset.response || "");
      return response.id === requestId && Number.isInteger(response.applied) ? response.applied : 0;
    } catch (_) {
      return 0;
    } finally {
      delete port.dataset.request;
      delete port.dataset.response;
    }
  }

  function applyAiOrdering(content, ordering) {
    const originalRows = getOrderingRows(content);
    if (!originalRows.length || ordering.length !== originalRows.length || hasOrderingAnswer(content)) return 0;
    const intendedRows = ordering.map((index) => originalRows[index]);
    if (intendedRows.some((row) => !row)) return 0;

    let applied = 0;
    for (let index = 0; index < intendedRows.length; index += 1) {
      const source = intendedRows[index];
      const currentRows = getOrderingRows(content);
      if (currentRows[index] === source) continue;
      const target = currentRows[index];
      if (!dispatchMouseDrag(source, target, { before: true })) return 0;
      if (getOrderingRows(content)[index] !== source) return 0;
      applied += 1;
    }
    return applied;
  }

  function questionHasAnswer(content) {
    const hasChoice = Array.from(content.querySelectorAll(".etest-alist-answer")).some(isSelectedChoice);
    if (hasChoice) return true;
    const hasInput = getBlankControls(content).some((control) => String(control.value || "").trim());
    if (hasInput) return true;
    if (Array.from(content.querySelectorAll("select")).some((select) => selectedOptionLabels(select).length)) return true;
    if (hasOrderingAnswer(content)) return true;
    if (getGroupingItems(content).some(item => hasClass(item, "isMoved"))) return true;
    return hasMatchingAnswer(content);
  }

  function canApplyAiAnswer(content, suggestion) {
    if (content.querySelector?.(".etest-agroups")) return groupingSteps(content, suggestion.groupIndexes).length > 0;
    const choiceIndexes = suggestion.choiceIndexes || [];
    const fillIns = suggestion.fillIns || [];
    const dropdownIndexes = suggestion.dropdownIndexes || [];
    const matches = suggestion.matches || [];
    const ordering = suggestion.ordering || [];
    const optionRows = Array.from(content.querySelectorAll(".etest-alist-answer"));
    const blankControls = getBlankControls(content);
    const dropdowns = Array.from(content.querySelectorAll("select"));
    const matchingRows = getMatchingRows(content);
    const isOrdering = ordering.length === optionRows.length && optionRows.length > 0;
    if (optionRows.length && !choiceIndexes.length && !isOrdering) return false;
    if (hasSingleChoice(content) && choiceIndexes.length !== 1) return false;
    if (isOrdering && hasOrderingAnswer(content)) return false;
    if (blankControls.length && (fillIns.length !== blankControls.length || !fillIns.every(Boolean))) {
      return false;
    }
    if (dropdowns.length && (dropdownIndexes.length !== dropdowns.length
      || !dropdownIndexes.every(Number.isInteger))) return false;
    if (matchingRows.length && (matches.length !== matchingRows.length
      || new Set(matches.map((match) => match.left)).size !== matchingRows.length
      || new Set(matches.map((match) => match.right)).size !== matchingRows.length)) return false;
    return Boolean(optionRows.length || blankControls.length || dropdowns.length || matchingRows.length);
  }

  function applyAiAnswer(content, suggestion) {
    if (content.querySelector?.(".etest-agroups")) {
      const steps = groupingSteps(content, suggestion.groupIndexes);
      for (const step of steps) if (!step()) return 0;
      return steps.length;
    }
    let applied = 0;
    const optionRows = Array.from(content.querySelectorAll(".etest-alist-answer"));
    suggestion.choiceIndexes.forEach((index) => {
      const row = optionRows[index];
      if (!row || isSelectedChoice(row)) return;
      const control = row.querySelector("input[type='radio'], input[type='checkbox']");
      if (control && !control.checked) control.click();
      else row.click();
      if (isSelectedChoice(row) || control?.checked) applied += 1;
    });

    applied += applyAiOrdering(content, suggestion.ordering || []);

    const blankControls = getBlankControls(content);
    if (blankControls.length && suggestion.fillIns.length === blankControls.length && suggestion.fillIns.every(Boolean)) {
      suggestion.fillIns.forEach((value, index) => {
        const control = blankControls[index];
        if (String(control.value || "").trim()) return;
        setControlValue(control, value);
        applied += 1;
      });
    }

    const dropdowns = Array.from(content.querySelectorAll("select"));
    if (dropdowns.length && suggestion.dropdownIndexes.length === dropdowns.length
      && suggestion.dropdownIndexes.every(Number.isInteger)) {
      suggestion.dropdownIndexes.forEach((answerIndex, index) => {
        applied += applyDropdownOption(dropdowns[index], answerIndex);
      });
    }
    applied += applyAiMatches(content, suggestion.matches || []);
    return applied;
  }

  function sequentialAiSteps(content, suggestion) {
    if (content.querySelector(".etest-agroups")) return groupingSteps(content, suggestion.groupIndexes);
    const steps = [];
    for (const index of suggestion.choiceIndexes || []) steps.push(() => applyAiAnswer(content, {
      choiceIndexes: [index], fillIns: [], dropdownIndexes: [], matches: [], ordering: [],
    }));
    const orderingRows = getOrderingRows(content);
    if (suggestion.ordering?.length === orderingRows.length && orderingRows.length && !hasOrderingAnswer(content)) {
      const intended = suggestion.ordering.map(index => orderingRows[index]);
      for (const [index, source] of intended.entries()) steps.push(() => {
        const target = getOrderingRows(content)[index];
        if (target === source || !dispatchMouseDrag(source, target, { before: true })) return 0;
        return getOrderingRows(content)[index] === source ? 1 : 0;
      });
    }
    const blanks = getBlankControls(content);
    if (suggestion.fillIns?.length === blanks.length && suggestion.fillIns.every(Boolean)) {
      blanks.forEach((control, index) => steps.push(() => {
        if (String(control.value || "").trim()) return 0;
        setControlValue(control, suggestion.fillIns[index]);
        return 1;
      }));
    }
    const dropdowns = Array.from(content.querySelectorAll("select"));
    if (suggestion.dropdownIndexes?.length === dropdowns.length) {
      dropdowns.forEach((select, index) => steps.push(() => applyDropdownOption(select, suggestion.dropdownIndexes[index])));
    }
    if (suggestion.matches?.length) {
      const rows = getMatchingRows(content);
      suggestion.matches.forEach((match, step) => steps.push(() => IS_TEST
        ? dispatchMouseDrag(rows[match.right]?.querySelector(".pair-r"), rows[match.left]) ? 1 : 0
        : applyAiMatchesThroughPage(content, suggestion.matches, step)));
    }
    return steps;
  }

  function finishAiRequest(content, request) {
    if (pendingAiRequests.get(content) !== request) return;
    pendingAiRequests.delete(content);
    delete content.dataset.eeAiRequestPending;
    if (request.button) { request.button.disabled = false; request.button.removeAttribute("aria-busy"); }
    if (request.icon) request.icon.className = request.originalIconClass;
    if (request.status) request.status.textContent = "";
    request.resolve?.(request.outcome || "skipped");
  }

  function currentAiRequest(content, request) {
    refreshTestScope();
    if (pendingAiRequests.get(content) !== request || !(request.queue ? aiAutoFillEnabled : aiHelperEnabled)
      || request.generation !== aiRequestGeneration || request.route !== activeTestScope
      || request.player !== activePlayerRoot || !document.documentElement.contains(content)) return false;
    const current = buildQuestionModel(content);
    return current.identity === request.identity && current.plainBody === request.body
      && current.type === request.type && JSON.stringify(current.interactionData) === request.interactions
      && JSON.stringify(current.answers) === request.answers;
  }

  function waitAiFill(request, milliseconds) {
    return new Promise(resolve => {
      request.wake = resolve;
      request.timer = setTimeout(() => { request.wake = null; request.timer = null; resolve(true); }, milliseconds);
    });
  }

  function syncPlaceholders(hints) {
    for (const [input, entry] of activePlaceholders) {
      if (hints.has(input)) continue;
      if (input.getAttribute("placeholder") === entry.hint) {
        if (entry.original === null) input.removeAttribute("placeholder");
        else input.setAttribute("placeholder", entry.original);
      }
      input.classList.remove("ee-etest-hint");
      input.style.removeProperty("--ee-etest-hint-opacity");
      activePlaceholders.delete(input);
    }
    for (const [input, hint] of hints) {
      const current = input.getAttribute("placeholder");
      const entry = activePlaceholders.get(input);
      const original = entry && current === entry.hint ? entry.original : current;
      activePlaceholders.set(input, { original, hint });
      if (current !== hint) input.setAttribute("placeholder", hint);
      if (!input.classList.contains("ee-etest-hint")) input.classList.add("ee-etest-hint");
      setHintOpacity(input);
    }
  }

  function setHintOpacity(element) {
    const value = String(hintOpacity / 100);
    if (element.style.getPropertyValue("--ee-etest-hint-opacity") !== value) {
      element.style.setProperty("--ee-etest-hint-opacity", value);
    }
  }

  function hideAiAnswer() {
    aiAnswerPreview?.remove();
    aiAnswerPreview = null;
    syncPlaceholders(new Map());
  }

  function helperQuestionIdentity(content) {
    const body = normalizeStructuredText(serializeNode(content, false).plain
      .replaceAll(` ${SELECTED_MARKER_TOKEN}`, ""));
    return getQuestionIdentity(content, 0, body) + "\n" + body;
  }

  function showAiAnswer(content) {
    if (!content?.isConnected || !isEtestPage()) return hideAiAnswer();
    const hints = new Map();
    const showLengths = lengthOnly && etestInputLengthEnabled && content.querySelector(".etest-answer-input-field");
    if ((useLengthPlaceholder || showLengths) && etestInputLengthEnabled) {
      inputLengthTitles.forEach(({ count }, input) => {
        if (!input.value && input.closest(QUESTION_CONTENT) === content) hints.set(input, `(${count})`);
      });
    }
    const reply = !showLengths && aiHelperEnabled && aiHelperReplies.get(content);
    let inline = "";
    if (reply && helperQuestionIdentity(content) === reply.identity) {
      if (reply.answers) {
        const other = [];
        blankFields(content).forEach((field, index) => {
          const answer = reply.answers[index];
          if (field.value || !answer) return;
          if (field.matches("textarea, input:is([type=text], [type=number], [type=email], [type=search], [type=tel], [type=url], :not([type]))")) hints.set(field, answer);
          else other.push(`${index + 1}. ${answer}`);
        });
        inline = other.join(", ");
      } else {
        inline = reply.text || getMessage("aiSuggestionFailed", "Could not get a suggestion. Check AI settings and try again.");
      }
    }
    syncPlaceholders(hints);
    if (!inline || !content.contains(aiAnswerPreview)) {
      aiAnswerPreview?.remove();
      aiAnswerPreview = null;
    }
    if (!inline) return;
    if (!aiAnswerPreview) {
      aiAnswerPreview = document.createElement("span");
      aiAnswerPreview.className = AI_ANSWER_CLASS;
      const visible = node => node.getClientRects().length && getComputedStyle(node).visibility === "visible";
      const title = content.querySelector(":scope > .etest-question-title");
      const prompt = title && visible(title) ? title : Array.from(content.querySelectorAll(
        ".etest-question-text, .etest-question-body, p, :scope > .etest-question-composite",
      )).find(node => !node.closest(".etest-answer, .etest-alist-answer")
        && !node.querySelector(".etest-answer, .etest-alist-answer")
        && visible(node));
      if (prompt) prompt.appendChild(aiAnswerPreview);
      else content.prepend(aiAnswerPreview);
    }
    if (aiAnswerPreview.textContent !== inline) aiAnswerPreview.textContent = inline;
    setHintOpacity(aiAnswerPreview);
  }

  function storeAiHelperReply(content, response, runtimeError) {
    const suggestion = !runtimeError && response?.ok ? response.suggestion : null;
    aiHelperReplies.set(content, {
      identity: helperQuestionIdentity(content),
      answers: suggestion?.answers,
      text: suggestion?.answer,
    });
    if (shiftHeld && content.matches(":hover")) showAiAnswer(content);
    return suggestion?.answers || suggestion?.answer ? "received" : "error";
  }

  function updateAiAnswerOnPointer(event) {
    shiftHeld = event.shiftKey;
    const target = event.type === "pointerout" ? event.relatedTarget : event.target;
    const question = target?.closest?.(QUESTION_CONTENT);
    if (!shiftHeld) hideAiAnswer();
    else showAiAnswer(question);
  }

  function resetAiAnswerPreview(keepTap = false) {
    shiftHeld = false;
    lengthOnly = false;
    if (keepTap !== true) {
      lastShiftQuestion = null;
      lastShiftTime = -Infinity;
    }
    hideAiAnswer();
  }

  function cancelAiFillFromUser(event) {
    if (!event.isTrusted || (!pendingAiRequests.size && !aiQueue)) return;
    if (event.type === "keydown" && event.key === "Shift") return;
    if (event.type === "keydown" && event.key === "Escape") { cancelAiRequests(); return; }
    const content = event.target?.closest?.(".etest-question-content");
    if (content && pendingAiRequests.get(content)?.applying) return;
    if (content && aiQueue && ["input", "change"].includes(event.type)) aiQueue.edited.add(content);
    if (content && pendingAiRequests.has(content) && !event.target.closest(`.${AI_BTN_CLASS}`)) cancelAiRequests();
  }

  async function applyAiResponse(content, request, response, runtimeError) {
    try {
      if (!currentAiRequest(content, request)) { request.outcome = "cancelled"; logAiActivity("cancelled", request.queue ? "automatic" : "helper"); return; }
      if (!request.queue) {
        request.outcome = storeAiHelperReply(content, response, runtimeError);
        return;
      }
      if (runtimeError || !response?.ok || !response.suggestion) {
        request.outcome = "error";
        return;
      }
      const suggestion = response.suggestion;
      if (!questionHasAnswer(content) && canApplyAiAnswer(content, suggestion)) {
        if (request.status) request.status.textContent = getMessage("eeAiFillWaiting", "Waiting to fill · Esc cancels");
        if (aiFillDelaySeconds && !await waitAiFill(request, aiFillDelaySeconds * 1000)) return;
        const steps = aiSequentialFillEnabled ? sequentialAiSteps(content, suggestion) : [() => applyAiAnswer(content, suggestion)];
        let applied = 0;
        for (const [index, step] of steps.entries()) {
          if (index && !await waitAiFill(request, aiFillStepSeconds * 1000)) return;
          if (request.queue && !await waitForQueueQuestion(content, request.queue)) return;
          if (!currentAiRequest(content, request)) { request.outcome = "cancelled"; logAiActivity("cancelled", request.queue ? "automatic" : "helper"); return; }
          request.applying = true;
          try {
            const count = step();
            if (!count && request.type === "grouping") {
              applied = 0;
              break;
            }
            applied += count;
          } finally { request.applying = false; }
          // Only our own just-applied answer becomes the new expected state.
          const model = buildQuestionModel(content);
          Object.assign(request, { identity: model.identity, body: model.plainBody,
            type: model.type, interactions: JSON.stringify(model.interactionData), answers: JSON.stringify(model.answers) });
        }
        if (applied && questionHasAnswer(content)) { request.outcome = "applied"; logAiActivity("applied", request.queue ? "automatic" : "helper"); return; }
      }
      logAiActivity("not_applied", request.queue ? "automatic" : "helper");
    } catch (error) { request.outcome = "error"; throw error; }
    finally { finishAiRequest(content, request); }
  }

  function logAiActivity(event, feature = "helper") {
    try { chrome.runtime.sendMessage({ type: "ee-ai-activity", event, feature }, () => { void chrome.runtime.lastError; }); } catch (_) {}
  }

  function questionIsActive(content) {
    return document.querySelector(".etest-question-content:hover") === content
      || document.activeElement?.closest?.(".etest-question-content") === content;
  }

  function queueStillCurrent(queue) {
    return aiQueue === queue && aiAutoFillEnabled && isEtestPage()
      && queue.player === document.querySelector(".etest-player")
      && queue.player.classList.contains("cardsPerScreen-all")
      && queue.route === `${location.pathname}${location.search}`;
  }

  function wakeAiQueue() {
    const queue = aiQueue;
    if (!queue?.waiting) return;
    const { content, resolve } = queue.waiting;
    if (!queueStillCurrent(queue) || !content.isConnected || !questionIsActive(content)) {
      queue.waiting = null;
      resolve(queueStillCurrent(queue));
    }
  }

  function waitForQueueQuestion(content, queue) {
    if (!queueStillCurrent(queue)) return Promise.resolve(false);
    if (!questionIsActive(content)) return Promise.resolve(true);
    return new Promise(resolve => { queue.waiting = { content, resolve }; });
  }

  async function toggleAiQueue() {
    if (aiQueue) { cancelAiRequests(); return; }
    if (!aiAutoFillEnabled || !isEtestPage()) return;
    refreshTestScope();
    const player = document.querySelector(".etest-player");
    if (!player?.classList.contains("cardsPerScreen-all")) { logAiActivity("queue_unsupported", "automatic"); return; }
    const questions = Array.from(player.querySelectorAll(".etest-question-content"))
      .filter(content => content.getClientRects().length && getComputedStyle(content).visibility !== "hidden");
    if (!questions.length) { logAiActivity("queue_unsupported", "automatic"); return; }
    cancelAiRequests();
    // Work on other questions first; hold a result if its question gains focus.
    questions.sort((a, b) => Number(questionIsActive(a)) - Number(questionIsActive(b)));
    const queue = { player, route: `${location.pathname}${location.search}`, edited: new WeakSet(), waiting: null };
    aiQueue = queue;
    logAiActivity("queue_started", "automatic");
    try {
      for (const content of questions) {
        if (!queueStillCurrent(queue)) { if (aiQueue === queue) cancelAiRequests(); return; }
        if (!content.isConnected || queue.edited.has(content) || questionHasAnswer(content)) continue;
        const result = await requestAiSuggestion(content, null, { queue });
        if (["error", "cancelled"].includes(result)) { if (aiQueue === queue) cancelAiRequests(); return; }
      }
      if (aiQueue === queue) {
        if (queueStillCurrent(queue)) logAiActivity("queue_finished", "automatic");
        else cancelAiRequests();
      }
    } finally { if (aiQueue === queue) aiQueue = null; }
  }

  function cancelAiRequests() {
    if (aiQueue) {
      const queue = aiQueue;
      aiQueue = null;
      queue.waiting?.resolve(false);
      logAiActivity("queue_stopped", "automatic");
    }
    if (pendingAiRequests.size) logAiActivity("cancelled", [...pendingAiRequests.values()].some(request => request.queue) ? "automatic" : "helper");
    aiRequestGeneration += 1;
    for (const [content, request] of pendingAiRequests) {
      clearTimeout(request.timer);
      request.wake?.(false);
      request.wake = null;
      request.resolve?.("cancelled");
      delete content.dataset.eeAiRequestPending;
      if (request.button) {
        request.button.disabled = false;
        request.button.removeAttribute("aria-busy");
      }
      if (request.icon) request.icon.className = request.originalIconClass;
      if (request.status) request.status.textContent = "";
    }
    pendingAiRequests.clear();
  }

  function requestAiSuggestion(content, buttonState, options = {}) {
    if (!options.queue && aiQueue) cancelAiRequests();
    if (!(options.queue ? aiAutoFillEnabled : aiHelperEnabled) || !isEtestPage() || !content || content.dataset.eeAiRequestPending === "true") return Promise.resolve("skipped");
    refreshTestScope();
    const images = content.querySelectorAll(".ImageETestWidget img, .etest-answer-inner img, .etest-agroup-item img");
    if (Array.from(images).some(image => !String(image.alt || "").trim())) return Promise.resolve("skipped");
    const model = buildQuestionModel(content);
    if (!model.plainBody) return Promise.resolve("skipped");
    lastAiQuestionContent = content;
    if (!options.queue) {
      aiHelperReplies.delete(content);
      if (shiftHeld && content.matches(":hover")) showAiAnswer(content);
    }
    content.dataset.eeAiRequestPending = "true";
    const { button, icon, status } = buttonState || {};
    const originalIconClass = icon?.className;
    const request = { generation: aiRequestGeneration, identity: model.identity,
      body: model.plainBody, type: model.type, interactions: JSON.stringify(model.interactionData), answers: JSON.stringify(model.answers),
      route: activeTestScope, player: activePlayerRoot, button, icon, status, originalIconClass };
    request.queue = options.queue || null;
    const completion = new Promise(resolve => { request.resolve = resolve; });
    pendingAiRequests.set(content, request);
    if (button) {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    }
    if (icon) icon.className = "fa fa-fw fa-circle-o-notch fa-spin";
    if (status) status.textContent = getMessage("aiSuggestionLoading", "Getting suggestion");
    try { chrome.runtime.sendMessage({
      type: "ee-ai-question-suggestion",
      ...(options.queue ? { mode: "loaded-test" } : {}),
      question: {
        plainBody: !options.queue && model.type === "fill-in"
          ? indexedQuestionBody(content) : model.plainBody.replaceAll(SELECTED_MARKER_TOKEN, ""),
        type: model.type,
        interactionData: model.interactionData,
        currentAnswers: model.answers,
      },
    }, (response) => {
      const runtimeError = chrome.runtime.lastError;
      void applyAiResponse(content, request, response, runtimeError).catch(() => {
        if (!request.queue) storeAiHelperReply(content, null, true);
      });
    }); } catch (_) {
      request.outcome = "error";
      if (!request.queue) storeAiHelperReply(content, null, true);
      finishAiRequest(content, request);
    }
    return completion;
  }

  function makeAiButton(playactions) {
    const label = getMessage("aiSuggestQuestion", "Suggest answer");
    const { button, icon, status } = createIconButton(
      `etest-question-copybtn ${AI_BTN_CLASS}`,
      label,
      "fa fa-fw fa-question",
    );
    button.addEventListener("click", () => {
      const content = playactions.closest(".etest-question-content");
      if (!content || button.disabled) return;
      requestAiSuggestion(content, { button, icon, status });
    });
    boundAiButtons.add(button);
    return button;
  }

  function makeCopyButton(playactions) {
    const label = getMessage("etestCopyQuestion", "Copy question");
    const { button, icon, status } = createIconButton(
      `etest-question-copybtn ${COPY_BTN_CLASS}`,
      label,
    );
    button.addEventListener("click", () => {
      const content = playactions.closest(".etest-question-content");
      if (!content) return;
      const model = buildQuestionModel(content);
      if (!model.plainBody) return;
      const payload = {
        plain: renderQuestionPlain(model, { includeAnswers: includeSelectedAnswers }),
        html: renderQuestionHtml(model, { includeAnswers: includeSelectedAnswers, includeImages: true }),
      };
      writeClipboard(payload)
        .then(() => flashFeedback(button, icon, status, true))
        .catch(() => flashFeedback(button, icon, status, false));
    });
    return button;
  }

  function makeCopyAllButton() {
    const label = getMessage("etestCopyAllQuestions", "Copy whole test");
    const { button, icon, status } = createIconButton(
      `etest-screen-action-btn flat-button flat-button-blue ${COPY_ALL_BTN_CLASS}`,
      label,
    );
    button.addEventListener("click", () => {
      const models = getSeenQuestionModels();
      if (!models.length) return;
      const payload = renderTestPayload(models, {
        includeAnswers: includeSelectedAnswers,
        includeImages: includeWholeTestImages,
      });
      writeClipboard(payload)
        .then(() => flashFeedback(button, icon, status, true))
        .catch(() => flashFeedback(button, icon, status, false));
    });
    return button;
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const styleHost = document.head || document.documentElement;
    if (!styleHost) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .${COPY_BTN_CLASS}, .${AI_BTN_CLASS} {
        align-items: center;
        box-sizing: border-box;
        cursor: pointer;
        display: inline-flex;
        justify-content: center;
        font-size: 16px;
        line-height: 1;
        position: relative;
        transition: opacity 100ms ease-out, transform 100ms ease-out;
      }
      .${COPY_BTN_CLASS} > i, .${AI_BTN_CLASS} > i {
        color: currentColor !important;
        opacity: 1 !important;
        visibility: visible !important;
      }
      .${COPY_BTN_CLASS}, .${AI_BTN_CLASS} {
        appearance: none;
        background: transparent;
        border: 0;
        color: inherit;
        height: 32px;
        min-height: 0;
        min-width: 0;
        padding: 0;
        width: 32px;
      }
      .${COPY_BTN_CLASS}::before, .${AI_BTN_CLASS}::before {
        content: "";
        inset: -6px;
        position: absolute;
      }
      html.ee-dark .${COPY_BTN_CLASS}, html.ee-dark .${AI_BTN_CLASS} {
        background: transparent !important;
        border-color: transparent !important;
        color: var(--ee-text, #f5f7fa) !important;
      }
      .${COPY_BTN_CLASS}:focus-visible, .${COPY_ALL_BTN_CLASS}:focus-visible, .${AI_BTN_CLASS}:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
      }
      .${COPY_BTN_CLASS}:active, .${AI_BTN_CLASS}:active { transform: scale(0.97); }
      .${AI_BTN_CLASS}:disabled { cursor: wait; opacity: 0.62; }
      .ee-etest-hint::placeholder {
        color: currentColor !important;
        opacity: var(--ee-etest-hint-opacity) !important;
      }
      .${AI_ANSWER_CLASS} {
        position: static;
        overflow-wrap: anywhere;
        margin-inline-start: .55em;
        font-size: .8em;
        font-weight: normal;
        opacity: var(--ee-etest-hint-opacity);
        pointer-events: none;
        user-select: none;
      }
      .ee-etest-copy-status {
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        height: 1px;
        overflow: hidden;
        position: absolute;
        white-space: nowrap;
        width: 1px;
      }
      @media (prefers-reduced-motion: reduce) {
        .${COPY_BTN_CLASS}, .${AI_BTN_CLASS} { transition-duration: 0.01ms; }
        .${AI_BTN_CLASS} .fa-spin { animation: none !important; }
      }
    `;
    styleHost.appendChild(style);
  }

  function removeButtons() {
    document.querySelectorAll(`.${COPY_BTN_CLASS}, .${COPY_ALL_BTN_CLASS}, .${AI_BTN_CLASS}`).forEach((element) => element.remove());
  }


  function ensureInputLength() {
    const restoreTitle = (input, entry) => {
      if (entry.title === null) input.removeAttribute("title");
      else input.setAttribute("title", entry.title);
      input.removeEventListener("mouseenter", entry.show);
      input.removeEventListener("mouseleave", entry.hide);
      input.removeEventListener("focus", entry.show);
      input.removeEventListener("blur", entry.hide);
      if (inputLengthTooltipOwner === input) hideInputLengthTooltip();
    };
    if (!isEtestPage() || !etestInputLengthEnabled) {
      inputLengthTitles.forEach((title, input) => restoreTitle(input, title));
      inputLengthTitles.clear();
      return;
    }
    inputLengthTitles.forEach((title, input) => {
      if (!input.isConnected || !input.matches(".etest-answer-input-field")) {
        restoreTitle(input, title);
        inputLengthTitles.delete(input);
      }
    });
    document.querySelectorAll(".etest-answer-input-field").forEach((input) => {
      const width = /^\s*(\d+(?:\.\d+)?)ch\s*$/i.exec(input.style.width);
      const count = width ? Math.round((Number(width[1]) - 3) / 0.9) : NaN;
      if (!Number.isFinite(count) || count < 0) {
        if (inputLengthTitles.has(input)) {
          restoreTitle(input, inputLengthTitles.get(input));
          inputLengthTitles.delete(input);
        }
        return;
      }
      if (!inputLengthTitles.has(input)) {
        const entry = {
          title: input.getAttribute("title"),
          show: () => showInputLengthTooltip(input),
          hide: () => { if (inputLengthTooltipOwner === input) hideInputLengthTooltip(); },
        };
        inputLengthTitles.set(input, entry);
        input.addEventListener("mouseenter", entry.show);
        input.addEventListener("mouseleave", entry.hide);
        input.addEventListener("focus", entry.show);
        input.addEventListener("blur", entry.hide);
      }
      const entry = inputLengthTitles.get(input);
      entry.count = count;
      entry.label = getMessage("etestInputLengthTitle", `${count} znakov`, [String(count)]);
      input.removeAttribute("title");
      if (inputLengthTooltipOwner === input && inputLengthTooltip.textContent !== entry.label) {
        inputLengthTooltip.textContent = entry.label;
      }
    });
    if (useLengthPlaceholder && inputLengthTooltip) hideInputLengthTooltip();
  }

  function ensureButtons() {
    ensureInputLength();
    refreshTestScope();
    if (etestInputLengthEnabled) ensureStyles();
    if (shiftHeld && (aiHelperEnabled || (etestInputLengthEnabled && (useLengthPlaceholder || lengthOnly)))) {
      showAiAnswer(document.querySelector(`${QUESTION_CONTENT}:hover`));
    } else hideAiAnswer();
    document.querySelectorAll(`.${AI_ANSWER_CLASS}`).forEach((preview) => {
      if (preview !== aiAnswerPreview) preview.remove();
    });
    if (!isEtestPage() || (!etestCopyEnabled && !aiHelperEnabled && !aiAutoFillEnabled && !archiveEnabled)) {
      if (isEtestPage()) { clearTimeout(archiveTimer); archiveTimer = null; }
      else flushArchive();
      archiveSession = null;
      removeButtons();
      seenQuestions.clear();
      activeTestScope = "";
      activePlayerRoot = null;
      lastAiQuestionContent = null;
      return;
    }
    if (etestCopyEnabled || aiHelperEnabled) ensureStyles();
    captureArchiveVisible();
    if (etestCopyEnabled) snapshotVisibleQuestions();
    document.querySelectorAll(".etest-question-playactions").forEach((playactions) => {
      const question = playactions.closest(".etest-question-content");
      if (question && !pendingAiRequests.has(question)) delete question.dataset.eeAiRequestPending;
      const oldAiButton = playactions.querySelector(`.${AI_BTN_CLASS}`);
      if (oldAiButton && !boundAiButtons.has(oldAiButton)) oldAiButton.remove();
      if (!etestCopyEnabled || !questionButtonsEnabled) {
        playactions.querySelectorAll(`.${COPY_BTN_CLASS}`).forEach((button) => button.remove());
      } else if (!playactions.querySelector(`.${COPY_BTN_CLASS}`)) {
        playactions.insertBefore(makeCopyButton(playactions), playactions.firstChild);
      }
      if (!aiHelperEnabled || aiAnswerMode === "hotkeys") {
        playactions.querySelectorAll(`.${AI_BTN_CLASS}`).forEach((button) => button.remove());
      } else if (!playactions.querySelector(`.${AI_BTN_CLASS}`)) {
        const copyButton = playactions.querySelector(`.${COPY_BTN_CLASS}`);
        playactions.insertBefore(makeAiButton(playactions), copyButton?.nextSibling || playactions.firstChild);
      }
    });
    document.querySelectorAll(".etest-screen-actions").forEach((actions) => {
      if (!etestCopyEnabled || !wholeTestButtonEnabled) {
        actions.querySelectorAll(`.${COPY_ALL_BTN_CLASS}`).forEach((button) => button.remove());
        return;
      }
      if (!document.querySelector(".etest-question-content")) return;
      if (!actions.querySelector(`.${COPY_ALL_BTN_CLASS}`)) actions.appendChild(makeCopyAllButton());
    });
  }

  function scheduleEnsure() {
    if (observerTimer) return;
    observerTimer = setTimeout(() => {
      observerTimer = null;
      ensureButtons();
    }, 150);
  }

  function scheduleSnapshotFromEvent(event) {
    if ((!etestCopyEnabled && !archiveEnabled) || snapshotTimer) return;
    const target = event && event.target;
    if (!target || typeof target.closest !== "function") return;
    const content = target.closest(".etest-question-content");
    if (!content) return;
    snapshotTimer = setTimeout(() => {
      snapshotTimer = null;
      if (etestCopyEnabled) {
        refreshTestScope();
        const visibleQuestions = Array.from(document.querySelectorAll(".etest-question-content"));
        snapshotQuestion(content, Math.max(0, visibleQuestions.indexOf(content)));
      }
      captureArchiveVisible();
    }, 0);
  }

  function rememberAiQuestion(event) {
    const target = event && event.target;
    if (!target || typeof target.closest !== "function") return;
    const content = target.closest(".etest-question-content");
    if (content) lastAiQuestionContent = content;
  }

  function getCurrentAiQuestion(preferPointer = false) {
    if (!isEtestPage()) return null;
    const hovered = preferPointer ? document.querySelector(".etest-question-content:hover") : null;
    if (hovered) return hovered;
    if (lastAiQuestionContent && document.documentElement.contains(lastAiQuestionContent)) return lastAiQuestionContent;
    const focused = document.activeElement;
    if (focused && typeof focused.closest === "function") {
      const content = focused.closest(".etest-question-content");
      if (content) return content;
    }
    const questions = Array.from(document.querySelectorAll(".etest-question-content"));
    return questions.length === 1 ? questions[0] : null;
  }

  function snapshotBeforeNavigation(event) {
    if (!etestCopyEnabled && !archiveEnabled && !aiHelperEnabled && !aiAutoFillEnabled) return;
    const target = event && event.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest(`.${COPY_BTN_CLASS}, .${COPY_ALL_BTN_CLASS}, .${AI_BTN_CLASS}`)) return;
    if (target.closest(".etest-player-sidebar-question, .etest-screen-action-btn, .etest-header-nav")) {
      cancelAiRequests();
      if (etestCopyEnabled) snapshotVisibleQuestions();
      captureArchiveVisible();
      flushArchive();
    }
  }

  function initObserver() {
    if (!etestCopyEnabled && !aiHelperEnabled && !aiAutoFillEnabled && !archiveEnabled && !etestInputLengthEnabled) {
      observer?.disconnect();
      observer = null;
      clearTimeout(observerTimer);
      clearTimeout(snapshotTimer);
      observerTimer = null;
      snapshotTimer = null;
      return;
    }
    if (observer) return;
    if (!document.documentElement) {
      document.addEventListener("readystatechange", initObserver, { once: true });
      return;
    }
    observer = new MutationObserver(scheduleEnsure);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
      childList: true,
      subtree: true,
    });
    wakeAiQueue();
    if (listenersInstalled) return;
    listenersInstalled = true;
    window.addEventListener("pagehide", cancelAiRequests);
    document.addEventListener("input", scheduleSnapshotFromEvent, true);
    document.addEventListener("change", scheduleSnapshotFromEvent, true);
    document.addEventListener("pointerup", scheduleSnapshotFromEvent, true);
    for (const event of ["input", "change", "pointerdown", "keydown"]) document.addEventListener(event, cancelAiFillFromUser, true);
    document.addEventListener("pointermove", wakeAiQueue, { passive: true });
    document.addEventListener("focusin", wakeAiQueue, true);
    document.addEventListener("focusout", () => queueMicrotask(wakeAiQueue), true);
    window.addEventListener("scroll", wakeAiQueue, true);
    document.addEventListener("focusin", rememberAiQuestion, true);
    document.addEventListener("pointerdown", rememberAiQuestion, true);
    document.addEventListener("input", (event) => {
      if (!shiftHeld) return;
      const question = event.target.closest?.(QUESTION_CONTENT);
      if (question?.matches(":hover")) showAiAnswer(question);
    }, true);
    document.addEventListener("pointerover", updateAiAnswerOnPointer, true);
    document.addEventListener("pointerout", updateAiAnswerOnPointer, true);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Shift" || event.repeat) return;
      shiftHeld = true;
      const question = Array.from(document.querySelectorAll(`${QUESTION_CONTENT}:hover`)).pop();
      lengthOnly = etestInputLengthEnabled && !!question && question === lastShiftQuestion
        && event.timeStamp - lastShiftTime <= 350;
      lastShiftTime = lengthOnly ? -Infinity : event.timeStamp;
      lastShiftQuestion = lengthOnly ? null : question;
      if (lengthOnly) hideInputLengthTooltip();
      showAiAnswer(question);
    }, true);
    document.addEventListener("keyup", (event) => {
      if (event.key === "Shift" && !event.shiftKey) resetAiAnswerPreview(true);
    }, true);
    window.addEventListener("blur", resetAiAnswerPreview);
    window.addEventListener("pagehide", resetAiAnswerPreview);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) resetAiAnswerPreview();
    });
    document.addEventListener("click", snapshotBeforeNavigation, true);
    document.addEventListener("load", (event) => {
      if (archiveEnabled && event.target?.tagName === "IMG" && event.target.closest(".etest-question-content")) scheduleEnsure();
    }, true);
    window.addEventListener("pagehide", () => { captureArchiveVisible(); flushArchive(); });
    document.addEventListener("click", (event) => {
      rememberAiQuestion(event);
      scheduleSnapshotFromEvent(event);
    }, false);
  }

  function resolvePreferences(values = {}) {
    return {
      inputLengthEnabled: values[ETEST_INPUT_LENGTH_KEY] === true,
      useLengthPlaceholder: values[INPUT_LENGTH_MODE_KEY] === "placeholder",
      copyEnabled: values[ETEST_COPY_KEY] === true,
      archiveEnabled: values[ARCHIVE_ENABLED_KEY] === true,
      questionButtons: values[ETEST_QUESTION_BUTTONS_KEY] !== false,
      wholeTestButton: values[ETEST_WHOLE_TEST_BUTTON_KEY] !== false,
      selectedAnswers: values[ETEST_INCLUDE_ANSWERS_KEY] !== false,
      wholeTestImages: values[ETEST_INCLUDE_IMAGES_KEY] !== false,
      aiHelper: values[AI_HELPER_ENABLED_KEY] === true,
      aiAnswerMode: ["buttons", "hotkeys", "both"].includes(values[AI_ANSWER_MODE_KEY])
        ? values[AI_ANSWER_MODE_KEY]
        : "buttons",
      aiFillDelay: Number.isFinite(Number(values[AI_FILL_DELAY_KEY])) ? Math.max(0, Math.min(60, Number(values[AI_FILL_DELAY_KEY]))) : 0,
      aiSequential: values[AI_SEQUENTIAL_KEY] === true,
      aiStepSeconds: Number.isFinite(Number(values[AI_STEP_KEY])) ? Math.max(0.1, Math.min(10, Number(values[AI_STEP_KEY]))) : 0.5,
      aiAutoFill: values[AI_AUTO_KEY] === true,
    };
  }

  function resolveHintOpacity(value) {
    return Number.isFinite(value) ? Math.min(100, Math.max(10, value)) : 35;
  }

  function initStorage() {
    const keys = [
      ETEST_INPUT_LENGTH_KEY,
      INPUT_LENGTH_MODE_KEY,
      HINT_OPACITY_KEY,
      ETEST_COPY_KEY,
      ARCHIVE_ENABLED_KEY,
      ETEST_QUESTION_BUTTONS_KEY,
      ETEST_WHOLE_TEST_BUTTON_KEY,
      ETEST_INCLUDE_ANSWERS_KEY,
      ETEST_INCLUDE_IMAGES_KEY,
      AI_HELPER_ENABLED_KEY,
      AI_ANSWER_MODE_KEY,
      AI_FILL_DELAY_KEY,
      AI_SEQUENTIAL_KEY,
      AI_STEP_KEY,
      AI_AUTO_KEY,
    ];
    chrome.storage.local.get(keys, (result) => {
      const preferences = resolvePreferences({ ...result, ...preferenceOverrides });
      etestInputLengthEnabled = preferences.inputLengthEnabled;
      useLengthPlaceholder = preferences.useLengthPlaceholder;
      hintOpacity = resolveHintOpacity({ ...result, ...preferenceOverrides }[HINT_OPACITY_KEY]);
      etestCopyEnabled = preferences.copyEnabled;
      archiveEnabled = preferences.archiveEnabled;
      questionButtonsEnabled = preferences.questionButtons;
      wholeTestButtonEnabled = preferences.wholeTestButton;
      includeSelectedAnswers = preferences.selectedAnswers;
      includeWholeTestImages = preferences.wholeTestImages;
      aiHelperEnabled = preferences.aiHelper;
      aiAnswerMode = preferences.aiAnswerMode;
      aiFillDelaySeconds = preferences.aiFillDelay;
      aiSequentialFillEnabled = preferences.aiSequential;
      aiFillStepSeconds = preferences.aiStepSeconds;
      aiAutoFillEnabled = preferences.aiAutoFill;
      initObserver();
      ensureButtons();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      for (const key of keys) if (changes[key]) preferenceOverrides[key] = changes[key].newValue;
      if (changes[ETEST_INPUT_LENGTH_KEY]) etestInputLengthEnabled = changes[ETEST_INPUT_LENGTH_KEY].newValue === true;
      if (changes[INPUT_LENGTH_MODE_KEY]) useLengthPlaceholder = changes[INPUT_LENGTH_MODE_KEY].newValue === "placeholder";
      if (changes[HINT_OPACITY_KEY]) hintOpacity = resolveHintOpacity(changes[HINT_OPACITY_KEY].newValue);
      if (changes[ETEST_COPY_KEY]) etestCopyEnabled = changes[ETEST_COPY_KEY].newValue === true;
      if (changes[ARCHIVE_ENABLED_KEY]) {
        archiveEnabled = changes[ARCHIVE_ENABLED_KEY].newValue === true;
        if (!archiveEnabled) { clearTimeout(archiveTimer); archiveTimer = null; archiveSession = null; }
      }
      if (changes[ETEST_QUESTION_BUTTONS_KEY]) {
        questionButtonsEnabled = changes[ETEST_QUESTION_BUTTONS_KEY].newValue !== false;
      }
      if (changes[ETEST_WHOLE_TEST_BUTTON_KEY]) {
        wholeTestButtonEnabled = changes[ETEST_WHOLE_TEST_BUTTON_KEY].newValue !== false;
      }
      if (changes[ETEST_INCLUDE_ANSWERS_KEY]) includeSelectedAnswers = changes[ETEST_INCLUDE_ANSWERS_KEY].newValue !== false;
      if (changes[ETEST_INCLUDE_IMAGES_KEY]) includeWholeTestImages = changes[ETEST_INCLUDE_IMAGES_KEY].newValue !== false;
      if (changes[AI_HELPER_ENABLED_KEY]) {
        cancelAiRequests();
        aiHelperEnabled = changes[AI_HELPER_ENABLED_KEY].newValue === true;
        if (!aiHelperEnabled) {
          aiHelperReplies = new WeakMap();
          hideAiAnswer();
        }
      }
      if (changes[AI_ANSWER_MODE_KEY]) {
        cancelAiRequests();
        aiAnswerMode = ["buttons", "hotkeys", "both"].includes(changes[AI_ANSWER_MODE_KEY].newValue)
          ? changes[AI_ANSWER_MODE_KEY].newValue
          : "buttons";
      }
      if (changes[AI_AUTO_KEY]) { cancelAiRequests(); aiAutoFillEnabled = changes[AI_AUTO_KEY].newValue === true; }
      if (changes[AI_FILL_DELAY_KEY] || changes[AI_STEP_KEY] || changes[AI_SEQUENTIAL_KEY] || changes.eeAiContextEnabled || changes.eeAiContextText) {
        cancelAiRequests();
        if (changes[AI_FILL_DELAY_KEY]) aiFillDelaySeconds = resolvePreferences({ [AI_FILL_DELAY_KEY]: changes[AI_FILL_DELAY_KEY].newValue }).aiFillDelay;
        if (changes[AI_STEP_KEY]) aiFillStepSeconds = resolvePreferences({ [AI_STEP_KEY]: changes[AI_STEP_KEY].newValue }).aiStepSeconds;
        if (changes[AI_SEQUENTIAL_KEY]) aiSequentialFillEnabled = changes[AI_SEQUENTIAL_KEY].newValue === true;
      }
      if (Object.keys(changes).some(key => /^eeAi(?:Provider|Model|Endpoint|ApiKey|AccessToken|Reasoning|Thinking)/.test(key))) cancelAiRequests();
      if (keys.some((key) => changes[key])) { initObserver(); ensureButtons(); }
    });
  }

  if (IS_TEST) {
    globalThis.__eeTestExports = {
      initStorage,
      normalizeStructuredText,
      formatAnswerOptionText,
      getChoiceLabels,
      selectedOptionLabels,
      sanitizeImageSource,
      SELECTED_MARKER_TOKEN,
      serializeNode,
      collectSelectedAnswers,
      getQuestionIdentity,
      getQuestionType,
      isBlankControl,
      getQuestionInteractionData,
      buildQuestionModel,
      getSeenQuestionModels,
      getArchiveTestTitle,
      getQuestionNumber,
      readableMath,
      renderQuestionPlain,
      renderQuestionHtml,
      renderTestPayload,
      writePlainText,
      writeClipboard,
      resolvePreferences,
      questionHasAnswer,
      getBlankControls,
      getOrderingRows,
      hasOrderingAnswer,
      canApplyAiAnswer,
      applyAiAnswer,
      applyAiOrdering,
      syncDropdownDisplay,
      getCurrentAiQuestion,
      requestAiSuggestion,
      cancelAiRequests,
      init,
    };
    return;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    // Acknowledge delivery before starting work; Chrome otherwise reports a closed port.
    if (message?.type === "ee-ai-suggest-current-question" || message?.type === "ee-ai-toggle-loaded-test") {
      sendResponse?.({ received: true });
    }
    if (message?.type === "ee-ai-toggle-loaded-test") { void toggleAiQueue().catch(() => cancelAiRequests()); return; }
    if (message?.type === "ee-ai-suggest-current-question" && aiHelperEnabled) {
      if (aiAnswerMode === "buttons") { logAiActivity("shortcut_buttons"); return; }
      const content = getCurrentAiQuestion(true);
      if (content) requestAiSuggestion(content);
      else logAiActivity("shortcut_no_question");
      return;
    }
    if (!etestCopyEnabled) return;
    if (message?.type === "ee-etest-copy-current-question") {
      const content = getCurrentAiQuestion();
      content?.closest(".etest-question-content")?.querySelector(`.${COPY_BTN_CLASS}`)?.click();
      return;
    }
    if (message?.type === "ee-etest-copy-whole-test") {
      document.querySelector(`.${COPY_ALL_BTN_CLASS}`)?.click();
    }
  });

  function init() {
    EE.i18n?.subscribe?.(() => {
      if (shiftHeld && aiHelperEnabled) showAiAnswer(document.querySelector(`${QUESTION_CONTENT}:hover`));
    });
    // Reloading an extension invalidates old handlers, but their DOM can remain.
    // This runs once per attachment; repeated injection exits at the guard above.
    removeButtons();
    document.querySelectorAll(".etest-question-content").forEach((content) => {
      delete content.dataset.eeAiRequestPending;
    });
    initStorage();
  }

  EE.withLanguageReady(init);
})();
