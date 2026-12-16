const toggle = document.getElementById("DarkModeCheckbox");
const themeSelect = document.getElementById("ThemeSelect");
const openShortcutSettingsButton = document.getElementById("OpenShortcutSettingsButton");
const themeShortcutStatus = document.getElementById("ThemeShortcutStatus");
const cleanUiToggle = document.getElementById("CleanUiCheckbox");
const hideHelpTextToggle = document.getElementById("HideHelpTextCheckbox");
const hideEdupageHelpToggle = document.getElementById("HideEdupageHelpCheckbox");
const educationShortcutsToggle = document.getElementById("ee-education-shortcuts-toggle");
const extrasSidebarButtonToggle = document.getElementById("ee-extras-sidebar-button-toggle");
const hideEducationalGamesToggle = document.getElementById("HideEducationalGamesCheckbox");
const hideTestYourselfToggle = document.getElementById("HideTestYourselfCheckbox");
const hideInteractiveBlackboardsToggle = document.getElementById("HideInteractiveBlackboardsCheckbox");
const hidePhotosToggle = document.getElementById("HidePhotosCheckbox");
const hideRegistrationSurveysToggle = document.getElementById("HideRegistrationSurveysCheckbox");
const hideAllCleanupButton = document.getElementById("HideAllCleanupButton");
const showAllCleanupButton = document.getElementById("ShowAllCleanupButton");
const hidePageHeroesToggle = document.getElementById("HidePageHeroesCheckbox");
const hideGradesLegendToggle = document.getElementById("ee-hide-grades-legend-toggle");
const hidePersonalInfoToggle = document.getElementById("HidePersonalInfoCheckbox");
const anonymizerAliasInput = document.getElementById("ee-anonymizer-alias");
const anonymizerSettings = EE.bindAnonymizerSettings({
	toggle: hidePersonalInfoToggle, input: anonymizerAliasInput,
	options: document.getElementById("ee-anonymizer-options"),
	status: document.getElementById("ee-anonymizer-save-status"),
	notify: () => notifyEdupageTabs(),
});
const hideLikesToggle = document.getElementById("HideLikesCheckbox");
const timetableHighlightsToggle = document.getElementById("TimetableHighlightsCheckbox");
const gradeBadgesToggle = document.getElementById("GradeBadgesCheckbox");
const gradesAttendanceToggle = document.getElementById("GradesAttendanceCheckbox");
const gradesAttendanceDebugToggle = document.getElementById("GradesAttendanceDebugCheckbox");
const reportRedactToggle = document.getElementById("ReportRedactCheckbox");
const generateReportButton = document.getElementById("GenerateReportButton");
const copyReportButton = document.getElementById("CopyReportButton");
const downloadReportButton = document.getElementById("DownloadReportButton");
const openIssueButton = document.getElementById("OpenIssueButton");
const reportOutput = document.getElementById("ReportOutput");
const reportStatus = document.getElementById("ReportStatus");
const clearCachedSchoolDataButton = document.getElementById("ClearCachedSchoolDataButton");
const clearCachedSchoolDataStatus = document.getElementById("ClearCachedSchoolDataStatus");
const attendancePercentagesToggle = document.getElementById("AttendancePercentagesCheckbox");
const halfyearStartInput = document.getElementById("HalfyearStartDateInput");
const resetHalfyearStartButton = document.getElementById("ResetHalfyearStartDateButton");
const halfyearEndInput = document.getElementById("HalfyearEndDateInput");
const resetHalfyearEndButton = document.getElementById("ResetHalfyearEndDateButton");
const halfyearStartDefaultHint = document.getElementById("HalfyearStartDefaultHint");
const halfyearEndDefaultHint = document.getElementById("HalfyearEndDefaultHint");
const experimentalSettingsButton = document.getElementById("ExperimentalSettingsButton");
const customThemePanel = document.getElementById("CustomThemePanel");
const customThemeImport = document.getElementById("CustomThemeImport");
const exportCustomThemeButton = document.getElementById("ExportCustomThemeButton");
const importCustomThemeButton = document.getElementById("ImportCustomThemeButton");
const resetCustomThemeButton = document.getElementById("ResetCustomThemeButton");
const customThemeStatus = document.getElementById("CustomThemeStatus");
const timetableHighlightColorsRow = document.getElementById("TimetableHighlightColorsRow");
const rozvrhRoomChangeColorInput = document.getElementById("RozvrhRoomChangeColor");
const rozvrhSubstitutionColorInput = document.getElementById("RozvrhSubstitutionColor");
const rozvrhMovedColorInput = document.getElementById("RozvrhMovedColor");
const customRozvrhRoomChangeInput = document.getElementById("CustomRozvrhRoomChange");
const customRozvrhSubstitutionInput = document.getElementById("CustomRozvrhSubstitution");
const updateReminderToggle = document.getElementById("UpdateReminderCheckbox");
const analyticsToggle = document.getElementById("AnalyticsCheckbox");
const analyticsPermissionStatus = document.getElementById("AnalyticsPermissionStatus");
const checkUpdatesButton = document.getElementById("CheckUpdatesButton");
const openRepositoryButton = document.getElementById("OpenRepositoryButton");
const updateStatusText = document.getElementById("UpdateStatusText");
const experimentalContent = document.getElementById("ExperimentalContent");
const experimentalConfirmContinue = document.getElementById("ExperimentalConfirmContinue");
const experimentalShortcutSettingsButton = document.getElementById("ExperimentalShortcutSettingsButton");
const activityShieldShortcutStatus = document.getElementById("ActivityShieldShortcutStatus");
const resetActivityShieldButton = document.getElementById("ResetActivityShieldButton");
const reloadEdupageTabsButton = document.getElementById("ReloadEdupageTabsButton");
const experimentalSaveStatus = document.getElementById("ExperimentalSaveStatus");
const etestAutoThemeOffToggle = document.getElementById("EtestAutoThemeOffCheckbox");
const autoLoginToggle = document.getElementById("AutoLoginCheckbox");
const autoLoginPreferredAccountRow = document.getElementById("AutoLoginPreferredAccountRow");
const autoLoginPreferredAccountInput = document.getElementById("AutoLoginPreferredAccountInput");
const ucivoExportToggle = document.getElementById("UcivoExportCheckbox");
const gradesSortFilterToggle = document.getElementById("GradesSortFilterCheckbox");
const gradesExportToggle = document.getElementById("GradesExportCheckbox");
const gradesWeightsToggle = document.getElementById("ee-grades-weights-checkbox");
const timetableExportToggle = document.getElementById("TimetableExportCheckbox");
const timetableExportContent = document.getElementById("TimetableExportContent");
const etestInputLengthToggle = document.getElementById("EtestInputLengthCheckbox");
const etestCopyToggle = document.getElementById("EtestCopyCheckbox");
const etestResultsToggle = document.getElementById("EtestResultsCheckbox");
const etestAssignmentInfoToggle = document.getElementById("ee-etest-assignment-info-toggle");
const openEtestCopyShortcutSettingsButton = document.getElementById("OpenEtestCopyShortcutSettingsButton");
const etestQuestionButtonsRow = document.getElementById("EtestQuestionButtonsRow");
const etestQuestionButtonsToggle = document.getElementById("EtestQuestionButtonsCheckbox");
const etestWholeTestButtonRow = document.getElementById("EtestWholeTestButtonRow");
const etestWholeTestButtonToggle = document.getElementById("EtestWholeTestButtonCheckbox");
const etestIncludeAnswersRow = document.getElementById("EtestIncludeAnswersRow");
const etestIncludeAnswersToggle = document.getElementById("EtestIncludeAnswersCheckbox");
const etestIncludeImagesRow = document.getElementById("EtestIncludeImagesRow");
const etestIncludeImagesToggle = document.getElementById("EtestIncludeImagesCheckbox");
const etestImageExportRow = document.getElementById("EtestImageExportRow");
const etestImageExportInput = document.getElementById("EtestImageExportInput");
const etestImageExportButton = document.getElementById("EtestImageExportButton");
const aiQuestionHelperToggle = document.getElementById("AiQuestionHelperCheckbox");
const aiQuestionHelperSettings = document.getElementById("AiQuestionHelperSettings");
const aiAnswerModeSelect = document.getElementById("AiAnswerModeSelect");
const aiProviderSelect = document.getElementById("AiProviderSelect");
const aiEndpointRow = document.getElementById("AiEndpointRow");
const aiEndpointInput = document.getElementById("AiEndpointInput");
const aiModelSelectRow = document.getElementById("AiModelSelectRow");
const aiModelSelect = document.getElementById("AiModelSelect");
const aiModelInputRow = document.getElementById("AiModelInputRow");
const aiModelInputHeading = document.getElementById("AiModelInputHeading");
const aiModelInput = document.getElementById("AiModelInput");
const aiReasoningEffortRow = document.getElementById("AiReasoningEffortRow");
const aiReasoningEffortSelect = document.getElementById("AiReasoningEffortSelect");
const aiThinkingLevelRow = document.getElementById("AiThinkingLevelRow");
const aiThinkingLevelSelect = document.getElementById("AiThinkingLevelSelect");
const aiAccessTokenRow = document.getElementById("AiAccessTokenRow");
const aiAccessTokenInput = document.getElementById("AiAccessTokenInput");
const aiTestConnectionButton = document.getElementById("AiTestConnectionButton");
const aiConnectionStatus = document.getElementById("AiConnectionStatus");
const openAiShortcutSettingsButton = document.getElementById("OpenAiShortcutSettingsButton");
const aiShortcutStatus = document.getElementById("AiShortcutStatus");
const previewUpdateToastButton = document.getElementById("PreviewUpdateToastButton");
const startPageStyleInspectorButton = document.getElementById("StartPageStyleInspectorButton");
const pageStyleInspectorStatus = document.getElementById("PageStyleInspectorStatus");
const {
	darkModeEnabled: STORAGE_KEY,
	theme: THEME_KEY,
	customTheme: CUSTOM_THEME_KEY,
	cleanUiEnabled: CLEAN_UI_KEY,
	hideHelpTextEnabled: HIDE_HELP_TEXT_KEY,
	hidePageHeroesEnabled: HIDE_PAGE_HEROES_KEY,
	hideGradesLegendEnabled: HIDE_GRADES_LEGEND_KEY,
	hidePersonalInfoEnabled: HIDE_PERSONAL_INFO_KEY,
	anonymizerAlias: ANONYMIZER_ALIAS_KEY,
	hideLikesEnabled: HIDE_LIKES_KEY,
	hideEdupageHelpEnabled: HIDE_EDUPAGE_HELP_KEY,
	hideEducationalGamesEnabled: HIDE_EDUCATIONAL_GAMES_KEY,
	hideTestYourselfEnabled: HIDE_TEST_YOURSELF_KEY,
	hideInteractiveBlackboardsEnabled: HIDE_INTERACTIVE_BLACKBOARDS_KEY,
	hidePhotosEnabled: HIDE_PHOTOS_KEY,
	hideRegistrationSurveysEnabled: HIDE_REGISTRATION_SURVEYS_KEY,
	rozvrhRoomChangeColor: ROZVRH_ROOM_CHANGE_COLOR_KEY,
	rozvrhSubstitutionColor: ROZVRH_SUBSTITUTION_COLOR_KEY,
	rozvrhMovedColor: ROZVRH_MOVED_COLOR_KEY,
} = EE.THEME_STORAGE_KEYS;
const TIMETABLE_HIGHLIGHTS_KEY = "timetableHighlightsEnabled";
const EDUCATION_SHORTCUTS_KEY = "eeEducationShortcutsEnabled";
const EXTRAS_SIDEBAR_BUTTON_KEY = "eeExtrasSidebarButtonEnabled";
const DEFAULT_ROZVRH_ROOM_CHANGE_COLOR = "#1565c0";
const DEFAULT_ROZVRH_SUBSTITUTION_COLOR = "#e65100";
const DEFAULT_ROZVRH_MOVED_COLOR = "#8e24aa";
const GRADE_BADGES_KEY = "gradeBadgesEnabled";
const GRADES_ATTENDANCE_KEY = "gradesAttendanceStatsEnabled";
const GRADES_ATTENDANCE_DEBUG_KEY = "gradesAttendanceDebugEnabled";
const ATTENDANCE_PERCENTAGES_KEY = "attendancePercentagesEnabled";
const HALFYEAR_START_KEY = "eeHalfyearStartDate";
const HALFYEAR_END_KEY = "eeSecondHalfEndDate";
const GRADES_ATTENDANCE_CACHE_KEY = "eeGradesAttendanceStatsCache";
const TIMETABLE_SYNC_CACHE_KEY = "eeTimetableSyncCache";
const UPDATE_STATUS_KEY = "eeUpdateStatus";
const UPDATE_REMINDER_ENABLED_KEY = "eeUpdateReminderEnabled";
const ANALYTICS_ENABLED_KEY = "eeAnalyticsEnabled";
let analyticsPreference = false;
let analyticsPermissionSupported = false;
let analyticsPermissionGranted = true;
let analyticsPermissionAvailable = true;
let analyticsSettingsLoaded = false;
let analyticsPermissionLoaded = false;
const THEME_TOGGLE_COMMAND = "toggle-theme-mode";
const REPO_URL = "https://github.com/JustAlex0000/Edupage-Extras";
const ACTIVITY_SHIELD_COMMAND = "toggle-stay-active-mode";
const AI_SUGGEST_QUESTION_COMMAND = "suggest-test-question";
const ETEST_AUTO_THEME_OFF_KEY = "eeEtestAutoThemeOffEnabled";
const AUTOLOGIN_KEY = "eeAutoLoginEnabled";
const AUTOLOGIN_PREFERRED_ACCOUNT_KEY = "eeAutoLoginPreferredAccount";
const UCIVO_EXPORT_KEY = "eeUcivoExportEnabled";
const GRADES_SORT_FILTER_KEY = "eeGradesSortFilterEnabled";
const GRADES_EXPORT_KEY = "eeGradesExportEnabled";
const GRADES_WEIGHTS_KEY = "eeGradesWeightsEnabled";
const TIMETABLE_EXPORT_KEY = "eeTimetableExportEnabled";
const ETEST_INPUT_LENGTH_KEY = "eeEtestInputLengthEnabled";
const INPUT_LENGTH_MODE_KEY = "eeEtestInputLengthMode";
const ETEST_COPY_KEY = "eeEtestCopyEnabled";
const ETEST_RESULTS_KEY = "eeEtestResultsEnabled";
const ETEST_ASSIGNMENT_INFO_KEY = "eeEtestAssignmentInfoEnabled";
const ETEST_QUESTION_BUTTONS_KEY = "eeEtestQuestionButtonsEnabled";
const ETEST_WHOLE_TEST_BUTTON_KEY = "eeEtestWholeTestButtonEnabled";
const ETEST_INCLUDE_ANSWERS_KEY = "eeEtestIncludeAnswers";
const ETEST_INCLUDE_IMAGES_KEY = "eeEtestIncludeImages";
const AI_HELPER_ENABLED_KEY = "eeAiQuestionHelperEnabled";
const AI_ANSWER_MODE_KEY = "eeAiAnswerMode";
const AI_PROVIDER_KEY = "eeAiProvider";
const AI_ENDPOINT_KEY = "eeAiEndpoint";
const AI_MODEL_KEY = "eeAiModel";
const AI_ACCESS_TOKEN_KEY = "eeAiAccessToken";
const AI_REASONING_EFFORT_OPENAI_KEY = "eeAiReasoningEffortOpenai";
const AI_THINKING_LEVEL_GEMINI_KEY = "eeAiThinkingLevelGemini";
const AI_DEFAULT_ENDPOINTS = {
	ollama: "http://127.0.0.1:11434",
	lmstudio: "http://127.0.0.1:1234",
};
const AI_CLOUD_PROVIDERS = new Set(["nvidia", "openrouter", "gemini", "openai", "deepseek"]);

function getProviderApiKeyStorageKey(provider) {
	const suffix = provider.charAt(0).toUpperCase() + provider.slice(1);
	return `eeAiApiKey${suffix}`;
}

function getProviderModelStorageKey(provider) {
	const suffix = provider.charAt(0).toUpperCase() + provider.slice(1);
	return `eeAiModel${suffix}`;
}

function getProviderEndpointStorageKey(provider) {
	const suffix = provider.charAt(0).toUpperCase() + provider.slice(1);
	return `eeAiEndpoint${suffix}`;
}

const AI_MODEL_PRESETS = {
	deepseek: [
		{ id: "deepseek-flash", label: "DeepSeek V4.1 Flash" },
		{ id: "deepseek-v4-pro", label: "DeepSeek V4 Pro" },
	],
	openai: [
		{ id: "gpt-6-luna", label: "GPT-6 Luna" },
		{ id: "gpt-6.2-sol", label: "GPT-6.2 Sol" },
		{ id: "gpt-6.2-astra", label: "GPT-6.2 Astra" },
		{ id: "gpt-6.1-terra", label: "GPT-6.1 Terra" },
		{ id: "gpt-6.1-sol", label: "GPT-6.1 Sol" },
		{ id: "gpt-6-sol", label: "GPT-6 Sol" },
		{ id: "gpt-6-astra", label: "GPT-6 Astra" },
		{ id: "gpt-5.6-terra", label: "GPT-5.6 Terra" },
		{ id: "gpt-5.6-luna", label: "GPT-5.6 Luna" },
		{ id: "gpt-5.6-sol", label: "GPT-5.6 Sol" },
		{ id: "gpt-5.5", label: "GPT-5.5" },
	],
	gemini: [
		{ id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" },
		{ id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen" },
		{ id: "gemini-4-neon", label: "Gemini 4 Neon" },
		{ id: "gemini-4-carbon", label: "Gemini 4 Carbon" },
		{ id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
		{ id: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
		{ id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite" },
	],
	nvidia: [
		{ id: "nvidia/nemotron-3.5-super-vl-120b-a12b", label: "Nemotron 3.5 Super VL" },
	],
	openrouter: [
		{ id: "google/gemini-3.5-flash-lite", label: "Google Gemini 3.5 Flash-Lite" },
		{ id: "google/gemini-4-hydrogen", label: "Google Gemini 4 Hydrogen" },
		{ id: "deepseek/deepseek-v4-pro", label: "DeepSeek V4 Pro 0423" },
	],
};

const AI_DEFAULT_MODELS = {
	ollama: "qwen2.5:7b",
	lmstudio: "qwen2.5:7b",
};
const activityShieldSettings = [
	["ActivityShieldEnabled", "eeActivityShieldEnabled"],
	["ActivityVisibilityState", "eeActivityShieldVisibilityState"],
	["ActivityHidden", "eeActivityShieldHidden"],
	["ActivityVisibilityEvents", "eeActivityShieldVisibilityEvents"],
	["ActivityFocus", "eeActivityShieldFocus"],
	["ActivityBlur", "eeActivityShieldBlur"],
	["ActivityRedirect", "eeActivityShieldRedirect"],
	["ActivityMouseleave", "eeActivityShieldMouseleave"],
	["ActivityMouseout", "eeActivityShieldMouseout"],
	["ActivityPointercapture", "eeActivityShieldPointercapture"],
	["ActivityClipboard", "eeActivityShieldClipboard"],
	["ActivityAnimationFrame", "eeActivityShieldAnimationFrame"],
	["ActivityBlockEsc", "eeActivityShieldBlockEsc"],
	["ActivityRestoreFullscreen", "eeActivityShieldRestoreFullscreen"],
	["ActivityJquerySweep", "eeActivityShieldJquerySweep"],
	["ActivityFullscreenSpoof", "eeActivityShieldFullscreenSpoof"],
	["ActivityVisualIndicator", "eeActivityShieldVisualIndicator"],
	["ActivityLog", "eeActivityShieldLog"],
];
const activityShieldDefaults = {
	eeActivityShieldEnabled: false,
	eeActivityShieldVisibilityState: true,
	eeActivityShieldHidden: true,
	eeActivityShieldVisibilityEvents: true,
	eeActivityShieldFocus: true,
	eeActivityShieldBlur: true,
	eeActivityShieldRedirect: true,
	eeActivityShieldMouseleave: true,
	eeActivityShieldMouseout: true,
	eeActivityShieldPointercapture: true,
	eeActivityShieldClipboard: true,
	eeActivityShieldAnimationFrame: true,
	eeActivityShieldBlockEsc: true,
	eeActivityShieldRestoreFullscreen: false,
	eeActivityShieldJquerySweep: true,
	eeActivityShieldFullscreenSpoof: true,
	eeActivityShieldVisualIndicator: false,
	eeActivityShieldLog: false,
};
const activityShieldStorageKeys = Object.keys(activityShieldDefaults);
const activityShieldControlledSettings = activityShieldSettings.filter(([elementId]) => elementId !== "ActivityShieldEnabled");
const DEFAULT_CUSTOM_THEME = EE.DEFAULT_CUSTOM_THEME;
const customInputs = {
	bgBase: document.getElementById("CustomBgBase"),
	bgRaised: document.getElementById("CustomBgRaised"),
	bgElevated: document.getElementById("CustomBgElevated"),
	bgMuted: document.getElementById("CustomBgMuted"),
	border: document.getElementById("CustomBorder"),
	textMain: document.getElementById("CustomTextMain"),
	textMuted: document.getElementById("CustomTextMuted"),
	accent: document.getElementById("CustomAccent"),
	warning: document.getElementById("CustomWarning"),
	danger: document.getElementById("CustomDanger"),
	tableHeaderBg: document.getElementById("CustomTableHeaderBg"),
};

let customTheme = { ...DEFAULT_CUSTOM_THEME };
let rozvrhRoomChangeColor = DEFAULT_ROZVRH_ROOM_CHANGE_COLOR;
let rozvrhSubstitutionColor = DEFAULT_ROZVRH_SUBSTITUTION_COLOR;
let rozvrhMovedColor = DEFAULT_ROZVRH_MOVED_COLOR;

function t(key, substitutions) {
	return window.eeI18n.msg(key, substitutions);
}

function normalizeTheme(theme) {
	return EE.normalizeTheme(theme);
}

function normalizeColor(value, fallback) {
	return EE.normalizeColor(value, fallback);
}

function normalizeCustomTheme(theme) {
	return EE.normalizeCustomTheme(theme);
}

function customThemePayload(theme = customTheme) {
	return {
		type: "Edupage Extras custom theme",
		version: 1,
		colors: normalizeCustomTheme(theme),
	};
}

function customThemeExportText(theme = customTheme) {
	return JSON.stringify(customThemePayload(theme), null, 2);
}

function parseCustomThemeImport(text) {
	const parsed = JSON.parse(text);
	const source = parsed?.colors && typeof parsed.colors === "object" ? parsed.colors : parsed;
	if (!source || typeof source !== "object" || Array.isArray(source)) {
		throw new Error("Custom theme import must be a JSON object.");
	}
	if (!Object.keys(DEFAULT_CUSTOM_THEME).some((key) => Object.prototype.hasOwnProperty.call(source, key))) {
		throw new Error("Custom theme import does not contain theme color keys.");
	}
	return normalizeCustomTheme(source);
}

function setCustomThemeStatus(message, isError = false) {
	customThemeStatus.textContent = message;
	customThemeStatus.style.color = isError ? "var(--danger-color)" : "var(--accent-color)";
	window.clearTimeout(setCustomThemeStatus.timer);
	setCustomThemeStatus.timer = window.setTimeout(() => {
		customThemeStatus.textContent = "";
	}, 2600);
}

function applyCustomThemeVariables(theme) {
	const colors = normalizeCustomTheme(theme);
	const root = document.documentElement;
	root.style.setProperty("--custom-page-bg", colors.bgBase);
	root.style.setProperty("--custom-surface-bg", colors.bgRaised);
	root.style.setProperty("--custom-control-bg", colors.bgElevated);
	root.style.setProperty("--custom-border-color", colors.border);
	root.style.setProperty("--custom-text-main", colors.textMain);
	root.style.setProperty("--custom-text-muted", colors.textMuted);
	root.style.setProperty("--custom-accent-color", colors.accent);
	root.style.setProperty("--custom-danger-color", colors.danger);
}

function applySettingsTheme(theme, darkModeEnabled = false, colors = customTheme) {
	applyCustomThemeVariables(colors);
	document.documentElement.dataset.theme = darkModeEnabled ? normalizeTheme(theme) : "light";
}

function syncCustomThemeInputs(colors = customTheme) {
	const normalized = normalizeCustomTheme(colors);
	Object.entries(customInputs).forEach(([key, input]) => {
		if (input) {
			input.value = normalized[key];
		}
	});
}

function syncRozvrhColorInputs() {
	[rozvrhRoomChangeColorInput, customRozvrhRoomChangeInput].forEach((input) => {
		if (input) input.value = rozvrhRoomChangeColor;
	});
	[rozvrhSubstitutionColorInput, customRozvrhSubstitutionInput].forEach((input) => {
		if (input) input.value = rozvrhSubstitutionColor;
	});
	if (rozvrhMovedColorInput) rozvrhMovedColorInput.value = rozvrhMovedColor;
}

function updateDependentControls() {
	themeSelect.disabled = !toggle.checked;
	const customVisible = toggle.checked && themeSelect.value === "custom";
	customThemePanel.hidden = !customVisible;
	Object.values(customInputs).forEach((input) => {
		if (input) {
			input.disabled = !customVisible;
		}
	});
	customThemeImport.disabled = !customVisible;
	exportCustomThemeButton.disabled = !customVisible;
	importCustomThemeButton.disabled = !customVisible;
	resetCustomThemeButton.disabled = !customVisible;

	const rozvrhColorsEnabled = timetableHighlightsToggle.checked;
	if (timetableHighlightColorsRow) timetableHighlightColorsRow.hidden = !rozvrhColorsEnabled;
	if (rozvrhRoomChangeColorInput) rozvrhRoomChangeColorInput.disabled = !rozvrhColorsEnabled;
	if (rozvrhSubstitutionColorInput) rozvrhSubstitutionColorInput.disabled = !rozvrhColorsEnabled;
	if (rozvrhMovedColorInput) rozvrhMovedColorInput.disabled = !rozvrhColorsEnabled;
	if (customRozvrhRoomChangeInput) customRozvrhRoomChangeInput.disabled = !(rozvrhColorsEnabled && customVisible);
	if (customRozvrhSubstitutionInput) customRozvrhSubstitutionInput.disabled = !(rozvrhColorsEnabled && customVisible);

	const autoLoginEnabled = autoLoginToggle?.checked === true;
	if (autoLoginPreferredAccountRow) autoLoginPreferredAccountRow.hidden = !autoLoginEnabled;
	if (autoLoginPreferredAccountInput) autoLoginPreferredAccountInput.disabled = !autoLoginEnabled;

	const etestCopyEnabled = etestCopyToggle?.checked === true;
	if (etestQuestionButtonsRow) etestQuestionButtonsRow.hidden = !etestCopyEnabled;
	if (etestQuestionButtonsToggle) etestQuestionButtonsToggle.disabled = !etestCopyEnabled;
	if (etestWholeTestButtonRow) etestWholeTestButtonRow.hidden = !etestCopyEnabled;
	if (etestWholeTestButtonToggle) etestWholeTestButtonToggle.disabled = !etestCopyEnabled;
	if (etestIncludeAnswersRow) etestIncludeAnswersRow.hidden = !etestCopyEnabled;
	if (etestIncludeAnswersToggle) etestIncludeAnswersToggle.disabled = !etestCopyEnabled;
	if (etestIncludeImagesRow) etestIncludeImagesRow.hidden = !etestCopyEnabled;
	if (etestIncludeImagesToggle) etestIncludeImagesToggle.disabled = !etestCopyEnabled;
	if (etestImageExportRow) etestImageExportRow.hidden = !etestCopyEnabled;
	if (etestImageExportInput) etestImageExportInput.disabled = !etestCopyEnabled;
	if (etestImageExportButton) etestImageExportButton.disabled = !etestCopyEnabled;

	const aiEnabled = aiQuestionHelperToggle?.checked === true || document.getElementById("ee-ai-auto-enabled")?.checked === true;
	if (aiQuestionHelperSettings) aiQuestionHelperSettings.hidden = !aiEnabled;
	const aiAnswerMode = aiAnswerModeSelect?.value || "buttons";
	if (aiAnswerModeSelect) aiAnswerModeSelect.disabled = aiQuestionHelperToggle?.checked !== true;
	if (openAiShortcutSettingsButton) openAiShortcutSettingsButton.hidden = aiQuestionHelperToggle?.checked !== true || aiAnswerMode === "buttons";
	const aiProvider = aiProviderSelect?.value || "ollama";
	if (aiEndpointRow) aiEndpointRow.hidden = !aiEnabled || AI_CLOUD_PROVIDERS.has(aiProvider);
	if (aiAccessTokenRow) aiAccessTokenRow.hidden = !aiEnabled || aiProvider === "ollama";
	if (aiEndpointInput) aiEndpointInput.disabled = !aiEnabled || AI_CLOUD_PROVIDERS.has(aiProvider);
	if (aiAccessTokenInput) aiAccessTokenInput.disabled = !aiEnabled || aiProvider === "ollama";
	if (aiTestConnectionButton) aiTestConnectionButton.disabled = !aiEnabled;

	const hasPresets = Object.hasOwn(AI_MODEL_PRESETS, aiProvider);
	if (aiModelSelectRow) aiModelSelectRow.hidden = !aiEnabled || !hasPresets;
	if (aiModelSelect) aiModelSelect.disabled = !aiEnabled;
	const isCustom = !hasPresets || aiModelSelect?.value === "custom";
	if (aiModelInputRow) aiModelInputRow.hidden = !aiEnabled || (!isCustom && hasPresets);
	if (aiModelInput) aiModelInput.disabled = !aiEnabled;
	if (aiModelInputHeading) {
		aiModelInputHeading.textContent = hasPresets ? t("aiCustomModel") : t("aiModel");
	}

	if (aiReasoningEffortRow) aiReasoningEffortRow.hidden = !aiEnabled || aiProvider !== "openai";
	if (aiReasoningEffortSelect) aiReasoningEffortSelect.disabled = !aiEnabled || aiProvider !== "openai";

	if (aiThinkingLevelRow) aiThinkingLevelRow.hidden = !aiEnabled || aiProvider !== "gemini";
	if (aiThinkingLevelSelect) aiThinkingLevelSelect.disabled = !aiEnabled || aiProvider !== "gemini";
}

function updateTimetableExportVisibility() {
	if (timetableExportContent) timetableExportContent.hidden = timetableExportToggle?.checked !== true;
}

function notifyEdupageTabs() {
	const activityShieldEnabled = document.getElementById("ActivityShieldEnabled")?.checked === true;
	const etestAutoThemeOff = activityShieldEnabled && etestAutoThemeOffToggle?.checked === true;
	const message = EE.createThemeMessage({
		darkModeEnabled: toggle.checked,
		theme: themeSelect.value,
		customTheme,
		cleanUiEnabled: cleanUiToggle.checked,
		hideHelpTextEnabled: hideHelpTextToggle.checked,
		hidePageHeroesEnabled: hidePageHeroesToggle.checked,
		hideGradesLegendEnabled: hideGradesLegendToggle.checked,
		hidePersonalInfoEnabled: hidePersonalInfoToggle.checked,
		anonymizerAlias: anonymizerAliasInput.value,
		hideLikesEnabled: hideLikesToggle.checked,
		hideEdupageHelpEnabled: hideEdupageHelpToggle.checked,
		hideEducationalGamesEnabled: hideEducationalGamesToggle.checked,
		hideTestYourselfEnabled: hideTestYourselfToggle.checked,
		hideInteractiveBlackboardsEnabled: hideInteractiveBlackboardsToggle.checked,
		hidePhotosEnabled: hidePhotosToggle.checked,
		hideRegistrationSurveysEnabled: hideRegistrationSurveysToggle.checked,
		rozvrhRoomChangeColor,
		rozvrhSubstitutionColor,
		rozvrhMovedColor,
	}, { etestAutoThemeOff });

	chrome.tabs.query({ url: "https://*.edupage.org/*" }, (tabs) => {
		tabs.forEach((tab) => {
			if (tab.id) {
				chrome.tabs.sendMessage(tab.id, message, () => {
					void chrome.runtime.lastError;
				});
			}
		});
	});
}

function formatCheckedAt(timestamp) {
	if (!timestamp) return t("noUpdateCheck");
	return new Date(timestamp).toLocaleString([], {
		dateStyle: "medium",
		timeStyle: "short",
	});
}

function normalizeDateInput(value) {
	return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "")) ? value : "";
}

// Mirrors the defaults in scripts/grades-enhancer.js and scripts/background.js:
// the school year turns over Sept 1, the second halfyear defaults to Feb 1
// through Jun 30. Shown next to the date inputs so users see the actual fallback
// rather than the empty input's "dd/mm/yyyy" placeholder.
function computeDefaultHalfyearDates(now = new Date()) {
	const turnoverYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
	return {
		start: new Date(turnoverYear + 1, 1, 1),
		end: new Date(turnoverYear + 1, 5, 30),
	};
}

function formatDefaultHint(date) {
	return date.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "numeric" });
}

function renderDefaultHalfyearHints() {
	const defaults = computeDefaultHalfyearDates();
	if (halfyearStartDefaultHint) {
		halfyearStartDefaultHint.textContent = t("defaultDateHint", [formatDefaultHint(defaults.start)]);
	}
	if (halfyearEndDefaultHint) {
		halfyearEndDefaultHint.textContent = t("defaultDateHint", [formatDefaultHint(defaults.end)]);
	}
}

// Set for store installs (Firefox AMO / future Chrome Web Store) — the browser
// auto-updates the add-on, so the GitHub "pull & reload" flow doesn't apply.
let isStoreInstall = false;

function renderUpdateStatus(status) {
	if (isStoreInstall) {
		updateStatusText.dataset.state = "";
		updateStatusText.textContent = t("updatesAutoStore") ||
			"This install updates automatically through your browser's add-on store.";
		return;
	}
	// Same staleness check as menu.js: a cached status from before this version
	// was loaded would show the OLD version as "downloaded" — never trust it
	// blindly. Treat a version mismatch as "no check yet" and silently ask the
	// background to recheck so it self-heals with the correct numbers.
	const liveVersion = chrome.runtime.getManifest().version;
	if (status && status.localVersion !== liveVersion) {
		chrome.runtime.sendMessage({ type: "ee-check-update", notify: false }, (response) => {
			void chrome.runtime.lastError;
			if (response?.ok) {
				renderUpdateStatus(response.status);
			} else if (!chrome.runtime.lastError) {
				updateStatusText.dataset.state = "error";
				updateStatusText.textContent = response?.error || t("updateCheckFailed");
			}
		});
		status = null;
	}

	const reloadReminder = t("updateReloadReminder");
	updateStatusText.dataset.state = "";
	if (!status) {
		updateStatusText.textContent = t("checkingGithub");
		return;
	}

	if (status.error) {
		updateStatusText.dataset.state = "error";
		updateStatusText.textContent = t("updateErrorPrefix", [String(status.error)]);
		return;
	}

	if (status.updateAvailable) {
		updateStatusText.dataset.state = "available";
		updateStatusText.textContent = t("updateAvailableStatus", [
			String(status.localVersion),
			String(status.latestVersion),
			reloadReminder,
			formatCheckedAt(status.checkedAt),
		]);
		return;
	}

	updateStatusText.textContent = t("updateUpToDateStatus", [
		String(status.localVersion),
		String(status.latestVersion),
		formatCheckedAt(status.checkedAt),
	]);
}

function checkForUpdates() {
	checkUpdatesButton.disabled = true;
	updateStatusText.dataset.state = "";
	updateStatusText.textContent = t("checkingGithub");

	chrome.runtime.sendMessage({ type: "ee-check-update", notify: true }, (response) => {
		checkUpdatesButton.disabled = false;
		if (chrome.runtime.lastError) {
			updateStatusText.dataset.state = "error";
			updateStatusText.textContent = chrome.runtime.lastError.message;
			return;
		}
		if (!response?.ok) {
			updateStatusText.dataset.state = "error";
			updateStatusText.textContent = response?.error || t("updateCheckFailed");
			return;
		}
		renderUpdateStatus(response.status);
	});
}

let shortcutStatusRefreshTimer = null;

function renderShortcutStatus(retriesRemaining = 4) {
	if (!themeShortcutStatus) return;
	if (!chrome.commands?.getAll) {
		themeShortcutStatus.textContent = t("shortcutUnavailable");
		return;
	}

	chrome.commands.getAll((commands) => {
		if (chrome.runtime.lastError) {
			themeShortcutStatus.textContent = t("shortcutUnavailable");
			return;
		}
		const command = commands.find((entry) => entry.name === THEME_TOGGLE_COMMAND);
		const shortcut = command?.shortcut?.trim();
		themeShortcutStatus.textContent = shortcut
			? t("currentHotkey", [shortcut])
			: t("noHotkey");

		// Chrome can briefly return an empty shortcut list while an unpacked
		// extension is coming back from a reload. Retry the read instead of
		// showing a false "No hotkey assigned" state permanently.
		if (!shortcut && retriesRemaining > 0) {
			window.clearTimeout(shortcutStatusRefreshTimer);
			shortcutStatusRefreshTimer = window.setTimeout(() => {
				renderShortcutStatus(retriesRemaining - 1);
			}, 300);
		}
	});
}

chrome.storage.local.get(
	[
		STORAGE_KEY,
		THEME_KEY,
		CUSTOM_THEME_KEY,
		CLEAN_UI_KEY,
		EDUCATION_SHORTCUTS_KEY,
		EXTRAS_SIDEBAR_BUTTON_KEY,
		HIDE_HELP_TEXT_KEY,
		HIDE_PAGE_HEROES_KEY,
		HIDE_GRADES_LEGEND_KEY,
		HIDE_PERSONAL_INFO_KEY,
		ANONYMIZER_ALIAS_KEY,
		HIDE_LIKES_KEY,
		HIDE_EDUPAGE_HELP_KEY,
		HIDE_EDUCATIONAL_GAMES_KEY,
		HIDE_TEST_YOURSELF_KEY,
		HIDE_INTERACTIVE_BLACKBOARDS_KEY,
		HIDE_PHOTOS_KEY,
		HIDE_REGISTRATION_SURVEYS_KEY,
		TIMETABLE_HIGHLIGHTS_KEY,
		ROZVRH_ROOM_CHANGE_COLOR_KEY,
		ROZVRH_SUBSTITUTION_COLOR_KEY,
		ROZVRH_MOVED_COLOR_KEY,
		GRADE_BADGES_KEY,
		GRADES_ATTENDANCE_KEY,
		GRADES_ATTENDANCE_DEBUG_KEY,
		ATTENDANCE_PERCENTAGES_KEY,
		HALFYEAR_START_KEY,
		HALFYEAR_END_KEY,
		UPDATE_STATUS_KEY,
		UPDATE_REMINDER_ENABLED_KEY,
		ANALYTICS_ENABLED_KEY,
	],
	(result) => {
		const enabled = result[STORAGE_KEY] === true;
		const theme = normalizeTheme(result[THEME_KEY]);
		customTheme = normalizeCustomTheme(result[CUSTOM_THEME_KEY]);
		toggle.checked = enabled;
		themeSelect.value = theme;
		cleanUiToggle.checked = result[CLEAN_UI_KEY] === true;
		educationShortcutsToggle.checked = result[EDUCATION_SHORTCUTS_KEY] !== false;
		extrasSidebarButtonToggle.checked = result[EXTRAS_SIDEBAR_BUTTON_KEY] === true;
		hideHelpTextToggle.checked = result[HIDE_HELP_TEXT_KEY] === true;
		hidePageHeroesToggle.checked = result[HIDE_PAGE_HEROES_KEY] === true;
		hideGradesLegendToggle.checked = result[HIDE_GRADES_LEGEND_KEY] === true;
		hidePersonalInfoToggle.checked = result[HIDE_PERSONAL_INFO_KEY] === true;
		anonymizerSettings.load(result);
		hideLikesToggle.checked = result[HIDE_LIKES_KEY] === true;
		hideEdupageHelpToggle.checked = result[HIDE_EDUPAGE_HELP_KEY] === true;
		hideEducationalGamesToggle.checked = result[HIDE_EDUCATIONAL_GAMES_KEY] === true;
		hideTestYourselfToggle.checked = result[HIDE_TEST_YOURSELF_KEY] === true;
		hideInteractiveBlackboardsToggle.checked = result[HIDE_INTERACTIVE_BLACKBOARDS_KEY] === true;
		hidePhotosToggle.checked = result[HIDE_PHOTOS_KEY] === true;
		hideRegistrationSurveysToggle.checked = result[HIDE_REGISTRATION_SURVEYS_KEY] === true;
		timetableHighlightsToggle.checked = result[TIMETABLE_HIGHLIGHTS_KEY] !== false;
		rozvrhRoomChangeColor = normalizeColor(result[ROZVRH_ROOM_CHANGE_COLOR_KEY], DEFAULT_ROZVRH_ROOM_CHANGE_COLOR);
		rozvrhSubstitutionColor = normalizeColor(result[ROZVRH_SUBSTITUTION_COLOR_KEY], DEFAULT_ROZVRH_SUBSTITUTION_COLOR);
		rozvrhMovedColor = normalizeColor(result[ROZVRH_MOVED_COLOR_KEY], DEFAULT_ROZVRH_MOVED_COLOR);
		syncRozvrhColorInputs();
		gradeBadgesToggle.checked = result[GRADE_BADGES_KEY] === true;
		gradesAttendanceToggle.checked = result[GRADES_ATTENDANCE_KEY] !== false;
		gradesAttendanceDebugToggle.checked = result[GRADES_ATTENDANCE_DEBUG_KEY] === true;
		attendancePercentagesToggle.checked = result[ATTENDANCE_PERCENTAGES_KEY] !== false;
		halfyearStartInput.value = normalizeDateInput(result[HALFYEAR_START_KEY]);
		halfyearEndInput.value = normalizeDateInput(result[HALFYEAR_END_KEY]);
		updateReminderToggle.checked = result[UPDATE_REMINDER_ENABLED_KEY] !== false;
		analyticsPreference = readAnalyticsPreference(result[ANALYTICS_ENABLED_KEY]);
		analyticsSettingsLoaded = true;
		renderAnalyticsToggle();
		syncCustomThemeInputs(customTheme);
		customThemeImport.value = customThemeExportText(customTheme);
		applySettingsTheme(theme, enabled, customTheme);
		updateDependentControls();
		renderUpdateStatus(result[UPDATE_STATUS_KEY]);
	},
);

toggle.addEventListener("change", () => {
	const enabled = toggle.checked;
	chrome.storage.local.set({ [STORAGE_KEY]: enabled });
	applySettingsTheme(themeSelect.value, enabled, customTheme);
	updateDependentControls();
	notifyEdupageTabs();
});

themeSelect.addEventListener("change", () => {
	chrome.storage.local.set({ [THEME_KEY]: themeSelect.value });
	applySettingsTheme(themeSelect.value, toggle.checked, customTheme);
	updateDependentControls();
	notifyEdupageTabs();
});

Object.entries(customInputs).forEach(([key, input]) => {
	if (!input) return;
	input.addEventListener("input", () => {
		customTheme = normalizeCustomTheme({
			...customTheme,
			[key]: input.value,
		});
		applySettingsTheme(themeSelect.value, toggle.checked, customTheme);
		chrome.storage.local.set({ [CUSTOM_THEME_KEY]: customTheme });
		customThemeImport.value = customThemeExportText(customTheme);
		notifyEdupageTabs();
	});
});

exportCustomThemeButton.addEventListener("click", () => {
	const text = customThemeExportText(customTheme);
	customThemeImport.value = text;

	navigator.clipboard.writeText(text)
		.then(() => setCustomThemeStatus(t("customThemeCopied")))
		.catch(() => setCustomThemeStatus(t("customThemeReadyToCopy")));
});

importCustomThemeButton.addEventListener("click", () => {
	try {
		customTheme = parseCustomThemeImport(customThemeImport.value);
		themeSelect.value = "custom";
		syncCustomThemeInputs(customTheme);
		customThemeImport.value = customThemeExportText(customTheme);
		applySettingsTheme("custom", toggle.checked, customTheme);
		updateDependentControls();
		chrome.storage.local.set({
			[THEME_KEY]: "custom",
			[CUSTOM_THEME_KEY]: customTheme,
		});
		notifyEdupageTabs();
		setCustomThemeStatus(t("customThemeImported"));
	} catch (error) {
		setCustomThemeStatus(t("customThemeImportFailed"), true);
	}
});

resetCustomThemeButton.addEventListener("click", () => {
	customTheme = { ...DEFAULT_CUSTOM_THEME };
	syncCustomThemeInputs(customTheme);
	customThemeImport.value = customThemeExportText(customTheme);
	applySettingsTheme(themeSelect.value, toggle.checked, customTheme);
	chrome.storage.local.set({ [CUSTOM_THEME_KEY]: customTheme });
	notifyEdupageTabs();
	setCustomThemeStatus(t("customThemeReset"));
});

function bindThemeToggle(element, storageKey) {
	element.addEventListener("change", () => {
		chrome.storage.local.set({ [storageKey]: element.checked });
		notifyEdupageTabs();
	});
}

bindThemeToggle(cleanUiToggle, CLEAN_UI_KEY);
educationShortcutsToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [EDUCATION_SHORTCUTS_KEY]: educationShortcutsToggle.checked });
});
extrasSidebarButtonToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [EXTRAS_SIDEBAR_BUTTON_KEY]: extrasSidebarButtonToggle.checked });
});
bindThemeToggle(hideHelpTextToggle, HIDE_HELP_TEXT_KEY);
bindThemeToggle(hidePageHeroesToggle, HIDE_PAGE_HEROES_KEY);
bindThemeToggle(hideGradesLegendToggle, HIDE_GRADES_LEGEND_KEY);
bindThemeToggle(hideLikesToggle, HIDE_LIKES_KEY);
bindThemeToggle(hideEdupageHelpToggle, HIDE_EDUPAGE_HELP_KEY);
bindThemeToggle(hideEducationalGamesToggle, HIDE_EDUCATIONAL_GAMES_KEY);
bindThemeToggle(hideTestYourselfToggle, HIDE_TEST_YOURSELF_KEY);
bindThemeToggle(hideInteractiveBlackboardsToggle, HIDE_INTERACTIVE_BLACKBOARDS_KEY);
bindThemeToggle(hidePhotosToggle, HIDE_PHOTOS_KEY);
bindThemeToggle(hideRegistrationSurveysToggle, HIDE_REGISTRATION_SURVEYS_KEY);

const cleanupVisibilitySettings = [
	[hideHelpTextToggle, HIDE_HELP_TEXT_KEY],
	[hideEdupageHelpToggle, HIDE_EDUPAGE_HELP_KEY],
	[hidePageHeroesToggle, HIDE_PAGE_HEROES_KEY],
	[hideGradesLegendToggle, HIDE_GRADES_LEGEND_KEY],
	[hidePersonalInfoToggle, HIDE_PERSONAL_INFO_KEY],
	[hideLikesToggle, HIDE_LIKES_KEY],
	[hideEducationalGamesToggle, HIDE_EDUCATIONAL_GAMES_KEY],
	[hideTestYourselfToggle, HIDE_TEST_YOURSELF_KEY],
	[hideInteractiveBlackboardsToggle, HIDE_INTERACTIVE_BLACKBOARDS_KEY],
	[hidePhotosToggle, HIDE_PHOTOS_KEY],
	[hideRegistrationSurveysToggle, HIDE_REGISTRATION_SURVEYS_KEY],
];

function setAllCleanupHidden(hidden) {
	const updates = Object.fromEntries(cleanupVisibilitySettings.map(([, key]) => [key, hidden]));
	cleanupVisibilitySettings.forEach(([element]) => { element.checked = hidden; });
	anonymizerSettings.syncVisibility();
	updates[ANONYMIZER_ALIAS_KEY] = EE.normalizeAnonymizerAlias(anonymizerAliasInput.value);
	chrome.storage.local.set(updates);
	notifyEdupageTabs();
}

hideAllCleanupButton.addEventListener("click", () => setAllCleanupHidden(true));
showAllCleanupButton.addEventListener("click", () => setAllCleanupHidden(false));

timetableHighlightsToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [TIMETABLE_HIGHLIGHTS_KEY]: timetableHighlightsToggle.checked });
	updateDependentControls();
});

[rozvrhRoomChangeColorInput, customRozvrhRoomChangeInput].forEach((input) => {
	if (!input) return;
	input.addEventListener("input", () => {
		rozvrhRoomChangeColor = normalizeColor(input.value, DEFAULT_ROZVRH_ROOM_CHANGE_COLOR);
		syncRozvrhColorInputs();
		chrome.storage.local.set({ [ROZVRH_ROOM_CHANGE_COLOR_KEY]: rozvrhRoomChangeColor });
		notifyEdupageTabs();
	});
});

[rozvrhSubstitutionColorInput, customRozvrhSubstitutionInput].forEach((input) => {
	if (!input) return;
	input.addEventListener("input", () => {
		rozvrhSubstitutionColor = normalizeColor(input.value, DEFAULT_ROZVRH_SUBSTITUTION_COLOR);
		syncRozvrhColorInputs();
		chrome.storage.local.set({ [ROZVRH_SUBSTITUTION_COLOR_KEY]: rozvrhSubstitutionColor });
		notifyEdupageTabs();
	});
});

rozvrhMovedColorInput?.addEventListener("input", () => {
	rozvrhMovedColor = normalizeColor(rozvrhMovedColorInput.value, DEFAULT_ROZVRH_MOVED_COLOR);
	chrome.storage.local.set({ [ROZVRH_MOVED_COLOR_KEY]: rozvrhMovedColor });
	notifyEdupageTabs();
});

gradeBadgesToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [GRADE_BADGES_KEY]: gradeBadgesToggle.checked });
});

gradesAttendanceToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [GRADES_ATTENDANCE_KEY]: gradesAttendanceToggle.checked });
});

gradesAttendanceDebugToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [GRADES_ATTENDANCE_DEBUG_KEY]: gradesAttendanceDebugToggle.checked });
});

attendancePercentagesToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [ATTENDANCE_PERCENTAGES_KEY]: attendancePercentagesToggle.checked });
});

halfyearStartInput.addEventListener("change", () => {
	const value = normalizeDateInput(halfyearStartInput.value);
	if (value) {
		chrome.storage.local.set({ [HALFYEAR_START_KEY]: value }, () => {
			chrome.storage.local.remove(GRADES_ATTENDANCE_CACHE_KEY);
		});
		return;
	}
	chrome.storage.local.remove([HALFYEAR_START_KEY, GRADES_ATTENDANCE_CACHE_KEY]);
});

resetHalfyearStartButton.addEventListener("click", () => {
	halfyearStartInput.value = "";
	chrome.storage.local.remove([HALFYEAR_START_KEY, GRADES_ATTENDANCE_CACHE_KEY]);
});

halfyearEndInput.addEventListener("change", () => {
	const value = normalizeDateInput(halfyearEndInput.value);
	if (value) {
		chrome.storage.local.set({ [HALFYEAR_END_KEY]: value }, () => {
			chrome.storage.local.remove(GRADES_ATTENDANCE_CACHE_KEY);
		});
		return;
	}
	chrome.storage.local.remove([HALFYEAR_END_KEY, GRADES_ATTENDANCE_CACHE_KEY]);
});

resetHalfyearEndButton.addEventListener("click", () => {
	halfyearEndInput.value = "";
	chrome.storage.local.remove([HALFYEAR_END_KEY, GRADES_ATTENDANCE_CACHE_KEY]);
});

clearCachedSchoolDataButton?.addEventListener("click", () => {
	clearCachedSchoolDataButton.disabled = true;
	clearCachedSchoolDataStatus.textContent = "";
	clearCachedSchoolDataStatus.classList.remove("is-error");
	chrome.storage.local.remove([
		GRADES_ATTENDANCE_CACHE_KEY,
		TIMETABLE_SYNC_CACHE_KEY,
	], () => {
		const error = chrome.runtime.lastError;
		clearCachedSchoolDataButton.disabled = false;
		if (error) {
			clearCachedSchoolDataStatus.textContent = t("cachedSchoolDataClearFailed");
			clearCachedSchoolDataStatus.classList.add("is-error");
			return;
		}
		clearCachedSchoolDataStatus.textContent = t("cachedSchoolDataCleared");
	});
});

updateReminderToggle.addEventListener("change", () => {
	chrome.storage.local.set({ [UPDATE_REMINDER_ENABLED_KEY]: updateReminderToggle.checked });
});

function readAnalyticsPreference(value) {
	return value === true || (!window.eeI18n?.isFirefox && value === undefined);
}

function renderAnalyticsToggle() {
	analyticsToggle.checked = analyticsPreference && analyticsPermissionGranted;
	if (analyticsSettingsLoaded && analyticsPermissionLoaded) analyticsToggle.disabled = !analyticsPermissionAvailable;
}

async function initializeAnalyticsPermission() {
	if (window.eeI18n?.isFirefox) {
		try {
			if (!globalThis.browser?.permissions?.getAll || !globalThis.browser?.permissions?.request) throw new Error("Permission API unavailable");
			const permissions = await browser.permissions.getAll();
			analyticsPermissionSupported = Array.isArray(permissions.data_collection);
			if (!analyticsPermissionSupported) throw new Error("Data collection permission unavailable");
			analyticsPermissionGranted = permissions.data_collection.includes("technicalAndInteraction");
		} catch (_) {
			analyticsPermissionGranted = false;
			analyticsPermissionAvailable = false;
			analyticsPermissionStatus.textContent = t("analyticsPermissionUnavailable");
		}
	}
	analyticsPermissionLoaded = true;
	renderAnalyticsToggle();
}

analyticsToggle.addEventListener("change", () => {
	if (!analyticsToggle.checked) {
		analyticsPreference = false;
		analyticsPermissionStatus.textContent = "";
		chrome.storage.local.set({ [ANALYTICS_ENABLED_KEY]: false });
		return;
	}
	if (analyticsPermissionSupported && !analyticsPermissionGranted) {
		analyticsToggle.disabled = true;
		let request;
		try {
			request = browser.permissions.request({ data_collection: ["technicalAndInteraction"] });
		} catch (_) {
			request = Promise.resolve(false);
		}
		Promise.resolve(request).catch(() => false).then((granted) => {
			analyticsPermissionGranted = granted === true;
			analyticsPreference = analyticsPermissionGranted;
			analyticsPermissionStatus.textContent = granted ? "" : t("analyticsPermissionDenied");
			chrome.storage.local.set({ [ANALYTICS_ENABLED_KEY]: analyticsPreference });
			renderAnalyticsToggle();
			analyticsToggle.disabled = false;
		});
		return;
	}
	analyticsPreference = true;
	analyticsPermissionStatus.textContent = "";
	chrome.storage.local.set({ [ANALYTICS_ENABLED_KEY]: true });
});

if (window.eeI18n?.isFirefox && globalThis.browser?.permissions?.onRemoved) {
	browser.permissions.onRemoved.addListener((permissions) => {
		if (!permissions.data_collection?.includes("technicalAndInteraction")) return;
		analyticsPermissionGranted = false;
		analyticsPreference = false;
		analyticsPermissionStatus.textContent = t("analyticsPermissionDenied");
		chrome.storage.local.set({ [ANALYTICS_ENABLED_KEY]: false });
		renderAnalyticsToggle();
	});
}
if (window.eeI18n?.isFirefox && globalThis.browser?.permissions?.onAdded) {
	browser.permissions.onAdded.addListener((permissions) => {
		if (!permissions.data_collection?.includes("technicalAndInteraction")) return;
		analyticsPermissionGranted = true;
		analyticsPermissionStatus.textContent = "";
		renderAnalyticsToggle();
	});
}
initializeAnalyticsPermission();

checkUpdatesButton.addEventListener("click", checkForUpdates);

openRepositoryButton.addEventListener("click", () => {
	chrome.tabs.create({ url: REPO_URL });
});

// ---- Report a Problem ------------------------------------------------------

let latestReport = null;

function setReportButtonsEnabled(enabled) {
	copyReportButton.disabled = !enabled;
	downloadReportButton.disabled = !enabled;
	openIssueButton.disabled = !enabled;
}

function buildIssueBody(report) {
	const env = report?.extension || {};
	const sys = report?.environment || {};
	const frames = (report?.page?.pages || []).flatMap((page) => page?.frames || []);
	const uniq = (values) => values.filter((value, index, all) => all.indexOf(value) === index);
	const pageTypes = uniq(
		(report?.page?.summary?.pageTypes || []).concat(frames.flatMap((frame) => frame?.data?.pageType || [])),
	).filter((type) => type && type !== "unknown");
	const origins = uniq(frames.map((frame) => frame?.data?.frame?.origin).filter(Boolean));
	return [
		"### What went wrong",
		"<!-- Describe what you expected and what actually happened. -->",
		"",
		"### Steps to reproduce",
		"1. ",
		"",
		"### Environment",
		`- Extension version: ${env.version || "?"}`,
		`- UI language: ${env.uiLanguage || "?"}`,
		`- Affected page type(s): ${pageTypes.length ? pageTypes.join(", ") : "?"}`,
		`- Grade scale (detected): ${report?.page?.summary?.gradesScale || "n/a"}`,
		`- EduPage origin(s): ${origins.length ? origins.join(", ") : "?"}`,
		`- Browser: ${sys.userAgent || "?"}`,
		`- Personal data hidden: ${report?.redacted ? "yes" : "no"}`,
		"",
		"### Diagnostic report",
		"<!-- Attach the downloaded .json file, or paste its contents below. -->",
		"",
		"```json",
		"(attach or paste the report here)",
		"```",
	].join("\n");
}

generateReportButton.addEventListener("click", () => {
	generateReportButton.disabled = true;
	setReportButtonsEnabled(false);
	reportStatus.textContent = t("reportGenerating") || "Generating report…";
	chrome.runtime.sendMessage(
		{ type: "ee-collect-report", redact: reportRedactToggle.checked },
		(response) => {
			generateReportButton.disabled = false;
			if (chrome.runtime.lastError || !response?.ok) {
				reportStatus.textContent = (t("reportError") || "Could not generate report:") +
					" " + (response?.error || chrome.runtime.lastError?.message || "unknown error");
				return;
			}
			latestReport = response.report;
			reportOutput.value = JSON.stringify(latestReport, null, 2);
			reportOutput.hidden = false;
			setReportButtonsEnabled(true);
			const page = latestReport?.page;
			if (!page?.tabFound) {
				reportStatus.textContent = t("reportNoTab") ||
					"Report ready, but no EduPage tab was found — open the affected page in another tab and regenerate for page details.";
			} else if (page?.summary?.empty) {
				reportStatus.textContent = t("reportEmpty") ||
					"Report ready, but no recognizable EduPage content was captured — open the page that is actually broken (grades, timetable, attendance) and regenerate.";
			} else {
				reportStatus.textContent = t("reportReady") ||
					"Report ready. Review it, then copy, download, or open an issue.";
			}
		}
	);
});

copyReportButton.addEventListener("click", async () => {
	if (!reportOutput.value) return;
	try {
		await navigator.clipboard.writeText(reportOutput.value);
		reportStatus.textContent = t("reportCopied") || "Report copied to clipboard.";
	} catch (error) {
		reportOutput.select();
		reportStatus.textContent = t("reportCopyManual") || "Could not copy automatically — the report is selected, press Ctrl/Cmd+C.";
	}
});

downloadReportButton.addEventListener("click", () => {
	if (!reportOutput.value) return;
	const stamp = new Date().toISOString().replace(/[:.]/g, "-");
	const blob = new Blob([reportOutput.value], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `edupage-extras-report-${stamp}.json`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
	reportStatus.textContent = t("reportDownloaded") || "Report downloaded.";
});

const exportExcludedRangesInput = document.getElementById("ExportExcludedRangesInput");
const EXPORT_EXCLUDED_RANGES_KEY = "eeIcsExcludedDateRanges";

if (exportExcludedRangesInput) {
	chrome.storage.local.get([EXPORT_EXCLUDED_RANGES_KEY], (result) => {
		exportExcludedRangesInput.value = String(result[EXPORT_EXCLUDED_RANGES_KEY] || "");
	});
	exportExcludedRangesInput.addEventListener("change", () => {
		chrome.storage.local.set({ [EXPORT_EXCLUDED_RANGES_KEY]: exportExcludedRangesInput.value });
	});
}

const exportTimetableWeekButton = document.getElementById("ExportTimetableWeekButton");
const exportTimetableHalfyearButton = document.getElementById("ExportTimetableHalfyearButton");
const exportTimetableIncludeChangesCheckbox = document.getElementById("ExportTimetableIncludeChangesCheckbox");
const exportTimetableStatus = document.getElementById("ExportTimetableStatus");

function downloadIcsFile(ics, filename) {
	const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename || "edupage-timetable.ics";
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function requestTimetableExport(range) {
	if (!exportTimetableStatus) return;
	const buttons = [exportTimetableWeekButton, exportTimetableHalfyearButton];
	buttons.forEach((button) => { if (button) button.disabled = true; });
	const includeChanges = exportTimetableIncludeChangesCheckbox
		? exportTimetableIncludeChangesCheckbox.checked
		: true;
	exportTimetableStatus.textContent = t("exportTimetableWorking") || "Reading your timetable…";
	chrome.runtime.sendMessage({ type: "ee-export-timetable-ics", range, includeChanges }, (response) => {
		buttons.forEach((button) => { if (button) button.disabled = false; });
		if (chrome.runtime.lastError || !response || !response.ok) {
			const detail = response?.error || chrome.runtime.lastError?.message || "";
			exportTimetableStatus.textContent = `${t("exportTimetableError") || "Export failed:"} ${detail}`.trim();
			return;
		}
		downloadIcsFile(response.ics, response.filename);
		exportTimetableStatus.textContent = (t("exportTimetableDone") || "Exported {count} lessons.")
			.replace("{count}", String(response.count));
	});
}

if (exportTimetableWeekButton) {
	exportTimetableWeekButton.addEventListener("click", () => requestTimetableExport("week"));
}
if (exportTimetableHalfyearButton) {
	exportTimetableHalfyearButton.addEventListener("click", () => requestTimetableExport("halfyear"));
}

openIssueButton.addEventListener("click", () => {
	if (!latestReport) return;
	const version = latestReport?.extension?.version || "?";
	chrome.runtime.sendMessage({
		type: "ee-report-open-issue",
		title: `[Bug] (v${version}) `,
		body: buildIssueBody(latestReport),
	}, (response) => {
		if (chrome.runtime.lastError || !response?.ok) {
			reportStatus.textContent = (t("reportError") || "Could not open a GitHub issue:") +
				" " + (response?.error || chrome.runtime.lastError?.message || "unknown error");
			return;
		}
		reportStatus.textContent = t("reportIssueOpened") ||
			"Opened a new GitHub issue — attach the downloaded report or paste it in.";
	});
});

openShortcutSettingsButton.addEventListener("click", openBrowserShortcutSettings);

// Experimental stays outside the searchable, scrollable settings document.
// Its acknowledgement is tied to the installed extension version, so an
// update presents the warning again without adding another permission.
const experimentalConfirmDialog = document.getElementById("ExperimentalConfirmDialog");
const experimentalConfirmCancel = document.getElementById("ExperimentalConfirmCancel");
const EXPERIMENTAL_ACKNOWLEDGEMENT_KEY = "eeExperimentalAcknowledgedVersion";
const currentExtensionVersion = chrome.runtime.getManifest().version;
let experimentalAcknowledged = false;

function isExperimentalConfirmed() {
	return experimentalAcknowledged;
}

chrome.storage.local.get([EXPERIMENTAL_ACKNOWLEDGEMENT_KEY], (result) => {
	experimentalAcknowledged = result[EXPERIMENTAL_ACKNOWLEDGEMENT_KEY] === currentExtensionVersion;
});

function renderActivityShieldShortcutStatus() {
	if (!activityShieldShortcutStatus) return;
	if (!chrome.commands?.getAll) {
		activityShieldShortcutStatus.textContent = t("shortcutUnavailable");
		return;
	}
	chrome.commands.getAll((commands) => {
		const command = commands.find((entry) => entry.name === ACTIVITY_SHIELD_COMMAND);
		const shortcut = command?.shortcut?.trim();
		activityShieldShortcutStatus.textContent = shortcut
			? t("currentHotkey", [shortcut])
			: t("noHotkey");
	});
}

function renderAiShortcutStatus() {
	if (!aiShortcutStatus) return;
	if (!chrome.commands?.getAll) {
		aiShortcutStatus.textContent = t("shortcutUnavailable");
		return;
	}
	chrome.commands.getAll((commands) => {
		const command = commands.find((entry) => entry.name === AI_SUGGEST_QUESTION_COMMAND);
		const shortcut = command?.shortcut?.trim();
		aiShortcutStatus.textContent = shortcut ? t("currentHotkey", [shortcut]) : t("noHotkey");
	});
}

function setExperimentalStatus(message, isError = false) {
	if (!experimentalSaveStatus) return;
	experimentalSaveStatus.textContent = message;
	experimentalSaveStatus.style.color = isError ? "var(--danger-color)" : "var(--accent-color)";
	window.clearTimeout(setExperimentalStatus.timer);
	setExperimentalStatus.timer = window.setTimeout(() => {
		experimentalSaveStatus.textContent = "";
	}, 2200);
}

function setAiConnectionStatus(message, isError = false) {
	if (!aiConnectionStatus) return;
	aiConnectionStatus.textContent = message;
	aiConnectionStatus.style.color = isError ? "var(--danger-color)" : "var(--accent-color)";
}

function getActiveAiModel() {
	const provider = aiProviderSelect?.value || "ollama";
	const presets = AI_MODEL_PRESETS[provider];
	if (presets) {
		if (aiModelSelect?.value === "custom") {
			return aiModelInput?.value.trim() || "";
		}
		return aiModelSelect?.value || presets[0].id;
	}
	return aiModelInput?.value.trim() || "";
}

function currentAiSettings() {
	const provider = aiProviderSelect?.value || "ollama";
	const model = getActiveAiModel();
	const token = aiAccessTokenInput?.value.trim() || "";
	const endpoint = aiEndpointInput?.value.trim() || "";
	const reasoning = aiReasoningEffortSelect?.value || "default";
	const thinking = aiThinkingLevelSelect?.value || "default";

	return {
		[AI_HELPER_ENABLED_KEY]: aiQuestionHelperToggle?.checked === true,
		[AI_ANSWER_MODE_KEY]: aiAnswerModeSelect?.value || "buttons",
		[AI_PROVIDER_KEY]: provider,
		[AI_ENDPOINT_KEY]: endpoint,
		[AI_MODEL_KEY]: model,
		[AI_ACCESS_TOKEN_KEY]: token,
		[getProviderApiKeyStorageKey(provider)]: token,
		[getProviderModelStorageKey(provider)]: model,
		[getProviderEndpointStorageKey(provider)]: endpoint,
		[AI_REASONING_EFFORT_OPENAI_KEY]: reasoning,
		[AI_THINKING_LEVEL_GEMINI_KEY]: thinking,
	};
}

function saveAiSettings(callback) {
	chrome.storage.local.set(currentAiSettings(), callback);
}

function getAiPermissionPattern() {
	const provider = aiProviderSelect?.value || "ollama";
	if (provider === "deepseek") return "https://api.deepseek.com/*";
	if (provider === "openrouter") return "https://openrouter.ai/*";
	if (provider === "nvidia") return "https://integrate.api.nvidia.com/*";
	if (provider === "gemini") return "https://generativelanguage.googleapis.com/*";
	if (provider === "openai") return "https://api.openai.com/*";
	let endpoint;
	try {
		endpoint = new URL(aiEndpointInput?.value.trim() || AI_DEFAULT_ENDPOINTS[provider]);
	} catch (_) {
		throw new Error(t("aiInvalidEndpoint"));
	}
	if (endpoint.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(endpoint.hostname.toLowerCase())) {
		throw new Error(t("aiInvalidEndpoint"));
	}
	return `${endpoint.protocol}//${endpoint.hostname}/*`;
}

function requestAiHostPermission(pattern) {
	return new Promise((resolve, reject) => {
		if (!chrome.permissions?.request) {
			reject(new Error(t("aiPermissionUnavailable")));
			return;
		}
		chrome.permissions.request({ origins: [pattern] }, (granted) => {
			const error = chrome.runtime.lastError;
			if (error || !granted) {
				reject(new Error(t("aiPermissionDenied")));
				return;
			}
			resolve();
		});
	});
}

function updateActivityShieldDependentControls() {
	const enabled = document.getElementById("ActivityShieldEnabled")?.checked === true;
	activityShieldControlledSettings.forEach(([elementId]) => {
		const element = document.getElementById(elementId);
		if (element) element.disabled = !enabled;
	});
	const restore = document.getElementById("ActivityRestoreFullscreen");
	if (restore) restore.disabled = !enabled || document.getElementById("ActivityBlockEsc")?.checked !== true;
}

function renderActivityShieldSettings(result) {
	activityShieldSettings.forEach(([elementId, key]) => {
		const element = document.getElementById(elementId);
		if (element) element.checked = result[key];
	});
	updateActivityShieldDependentControls();
}

activityShieldSettings.forEach(([elementId, key]) => {
	const element = document.getElementById(elementId);
	if (!element) return;
	element.addEventListener("change", () => {
		chrome.storage.local.set({ [key]: element.checked }, () => {
			if (elementId === "ActivityBlockEsc") updateActivityShieldDependentControls();
			if (elementId === "ActivityShieldEnabled") {
				updateActivityShieldDependentControls();
				notifyEdupageTabs();
			}
			setExperimentalStatus(t("savedStatus"));
		});
	});
});

document.getElementById("ee-test-shields")?.addEventListener("click", () => {
	try {
		chrome.runtime.sendMessage({ type: "ee-analytics-feature", name: "stay_active_test_opened" }, () => {
			void chrome.runtime.lastError;
		});
	} catch (_) {}
});

if (resetActivityShieldButton) {
	resetActivityShieldButton.addEventListener("click", () => {
		chrome.storage.local.remove("eeActivityShieldPolicies", () => {
			chrome.storage.local.set(activityShieldDefaults, () => {
				renderActivityShieldSettings(activityShieldDefaults);
				setExperimentalStatus(t("resetStatus"));
			});
		});
	});
}

if (reloadEdupageTabsButton) {
	reloadEdupageTabsButton.addEventListener("click", () => {
		chrome.tabs.query({ url: ["https://*.edupage.org/*", "https://test.nop.wtf/*"] }, (tabs) => {
			tabs.forEach((tab) => {
				if (tab.id) chrome.tabs.reload(tab.id);
			});
			setExperimentalStatus(tabs.length ? t("tabsReloaded") : t("noTabsOpen"));
		});
	});
}

experimentalShortcutSettingsButton?.addEventListener("click", openBrowserShortcutSettings);

chrome.storage.local.get(activityShieldDefaults, renderActivityShieldSettings);
renderActivityShieldShortcutStatus();
window.addEventListener("focus", renderActivityShieldShortcutStatus);

chrome.storage.onChanged.addListener((changes, area) => {
	if (area !== "local") return;
	if (activityShieldStorageKeys.some((key) => changes[key])) {
		chrome.storage.local.get(activityShieldDefaults, renderActivityShieldSettings);
	}
});

if (etestAutoThemeOffToggle) {
	chrome.storage.local.get({ [ETEST_AUTO_THEME_OFF_KEY]: true }, (result) => {
		etestAutoThemeOffToggle.checked = result[ETEST_AUTO_THEME_OFF_KEY] !== false;
	});
	etestAutoThemeOffToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_AUTO_THEME_OFF_KEY]: etestAutoThemeOffToggle.checked });
		notifyEdupageTabs();
	});
}

if (autoLoginToggle) {
	chrome.storage.local.get([AUTOLOGIN_KEY], (result) => {
		autoLoginToggle.checked = result[AUTOLOGIN_KEY] === true;
		updateDependentControls();
	});
	autoLoginToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [AUTOLOGIN_KEY]: autoLoginToggle.checked });
		updateDependentControls();
	});
}

if (autoLoginPreferredAccountInput) {
	chrome.storage.local.get([AUTOLOGIN_PREFERRED_ACCOUNT_KEY], (result) => {
		autoLoginPreferredAccountInput.value = result[AUTOLOGIN_PREFERRED_ACCOUNT_KEY] || "";
	});
	autoLoginPreferredAccountInput.addEventListener("change", () => {
		chrome.storage.local.set({ [AUTOLOGIN_PREFERRED_ACCOUNT_KEY]: autoLoginPreferredAccountInput.value.trim() });
	});
}

if (ucivoExportToggle) {
	chrome.storage.local.get([UCIVO_EXPORT_KEY], (result) => {
		ucivoExportToggle.checked = result[UCIVO_EXPORT_KEY] === true;
	});
	ucivoExportToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [UCIVO_EXPORT_KEY]: ucivoExportToggle.checked });
	});
}

if (gradesSortFilterToggle) {
	chrome.storage.local.get([GRADES_SORT_FILTER_KEY], (result) => {
		gradesSortFilterToggle.checked = result[GRADES_SORT_FILTER_KEY] !== false;
	});
	gradesSortFilterToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [GRADES_SORT_FILTER_KEY]: gradesSortFilterToggle.checked });
	});
}

if (gradesExportToggle) {
	chrome.storage.local.get([GRADES_EXPORT_KEY], (result) => {
		gradesExportToggle.checked = result[GRADES_EXPORT_KEY] === true;
	});
	gradesExportToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [GRADES_EXPORT_KEY]: gradesExportToggle.checked });
	});
}

if (gradesWeightsToggle) {
	chrome.storage.local.get([GRADES_WEIGHTS_KEY], (result) => {
		gradesWeightsToggle.checked = result[GRADES_WEIGHTS_KEY] === true;
	});
	gradesWeightsToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [GRADES_WEIGHTS_KEY]: gradesWeightsToggle.checked });
	});
}

if (timetableExportToggle) {
	chrome.storage.local.get([TIMETABLE_EXPORT_KEY], (result) => {
		timetableExportToggle.checked = result[TIMETABLE_EXPORT_KEY] === true;
		updateTimetableExportVisibility();
	});
	timetableExportToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [TIMETABLE_EXPORT_KEY]: timetableExportToggle.checked });
		updateTimetableExportVisibility();
	});
}

if (etestResultsToggle) {
	chrome.storage.local.get([ETEST_RESULTS_KEY], (result) => {
		etestResultsToggle.checked = result[ETEST_RESULTS_KEY] === true;
	});
	etestResultsToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_RESULTS_KEY]: etestResultsToggle.checked });
	});
}

if (etestAssignmentInfoToggle) {
	chrome.storage.local.get([ETEST_ASSIGNMENT_INFO_KEY], (result) => {
		etestAssignmentInfoToggle.checked = result[ETEST_ASSIGNMENT_INFO_KEY] === true;
	});
	etestAssignmentInfoToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_ASSIGNMENT_INFO_KEY]: etestAssignmentInfoToggle.checked });
	});
}

const hintOpacity = document.getElementById("EtestHintOpacity");
if (hintOpacity) {
	const output = document.getElementById("EtestHintOpacityValue");
	function displayOpacity() {
		output.value = hintOpacity.value + "%";
		hintOpacity.setAttribute("aria-valuetext", output.value);
	}
	chrome.storage.local.get("eeEtestHintOpacity", ({ eeEtestHintOpacity }) => {
		hintOpacity.value = Number.isFinite(eeEtestHintOpacity) ? eeEtestHintOpacity : 35;
		displayOpacity();
	});
	hintOpacity.addEventListener("input", displayOpacity);
	hintOpacity.addEventListener("change", () => {
		chrome.storage.local.set({ eeEtestHintOpacity: hintOpacity.valueAsNumber });
	});
}

if (etestInputLengthToggle) {
	const mode = document.getElementById("EtestInputLengthModeSelect");
	chrome.storage.local.get([ETEST_INPUT_LENGTH_KEY, INPUT_LENGTH_MODE_KEY], (result) => {
		etestInputLengthToggle.checked = result[ETEST_INPUT_LENGTH_KEY] === true;
		mode.value = result[INPUT_LENGTH_MODE_KEY] === "placeholder" ? "placeholder" : "tooltip";
		mode.disabled = !etestInputLengthToggle.checked;
	});
	mode.addEventListener("change", () => {
		chrome.storage.local.set({ [INPUT_LENGTH_MODE_KEY]: mode.value });
	});
	etestInputLengthToggle.addEventListener("change", () => {
		mode.disabled = !etestInputLengthToggle.checked;
		chrome.storage.local.set({ [ETEST_INPUT_LENGTH_KEY]: etestInputLengthToggle.checked });
	});
}

if (etestCopyToggle) {
	chrome.storage.local.get([
		ETEST_COPY_KEY,
		ETEST_QUESTION_BUTTONS_KEY,
		ETEST_WHOLE_TEST_BUTTON_KEY,
		ETEST_INCLUDE_ANSWERS_KEY,
		ETEST_INCLUDE_IMAGES_KEY,
	], (result) => {
		etestCopyToggle.checked = result[ETEST_COPY_KEY] === true;
		if (etestQuestionButtonsToggle) {
			etestQuestionButtonsToggle.checked = result[ETEST_QUESTION_BUTTONS_KEY] !== false;
		}
		if (etestWholeTestButtonToggle) {
			etestWholeTestButtonToggle.checked = result[ETEST_WHOLE_TEST_BUTTON_KEY] !== false;
		}
		if (etestIncludeAnswersToggle) etestIncludeAnswersToggle.checked = result[ETEST_INCLUDE_ANSWERS_KEY] !== false;
		if (etestIncludeImagesToggle) etestIncludeImagesToggle.checked = result[ETEST_INCLUDE_IMAGES_KEY] !== false;
		updateDependentControls();
	});
	etestCopyToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_COPY_KEY]: etestCopyToggle.checked });
		updateDependentControls();
	});
}

openEtestCopyShortcutSettingsButton?.addEventListener("click", () => {
	openBrowserShortcutSettings();
});

if (etestQuestionButtonsToggle) {
	etestQuestionButtonsToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_QUESTION_BUTTONS_KEY]: etestQuestionButtonsToggle.checked });
	});
}

if (etestWholeTestButtonToggle) {
	etestWholeTestButtonToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_WHOLE_TEST_BUTTON_KEY]: etestWholeTestButtonToggle.checked });
	});
}

if (etestIncludeAnswersToggle) {
	etestIncludeAnswersToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_INCLUDE_ANSWERS_KEY]: etestIncludeAnswersToggle.checked });
	});
}

if (etestIncludeImagesToggle) {
	etestIncludeImagesToggle.addEventListener("change", () => {
		chrome.storage.local.set({ [ETEST_INCLUDE_IMAGES_KEY]: etestIncludeImagesToggle.checked });
	});
}

const ALL_AI_STORAGE_KEYS = [
	AI_HELPER_ENABLED_KEY,
	AI_ANSWER_MODE_KEY,
	AI_PROVIDER_KEY,
	AI_ENDPOINT_KEY,
	AI_MODEL_KEY,
	AI_ACCESS_TOKEN_KEY,
	AI_REASONING_EFFORT_OPENAI_KEY,
	AI_THINKING_LEVEL_GEMINI_KEY,
	...Array.from(AI_CLOUD_PROVIDERS).flatMap((p) => [getProviderApiKeyStorageKey(p), getProviderModelStorageKey(p), getProviderEndpointStorageKey(p)]),
	...["ollama", "lmstudio"].flatMap((p) => [getProviderApiKeyStorageKey(p), getProviderModelStorageKey(p), getProviderEndpointStorageKey(p)]),
];

function renderAiModelOptions(provider, selectedModel) {
	if (!aiModelSelect) return;
	const presets = AI_MODEL_PRESETS[provider];
	if (!presets) {
		aiModelSelect.innerHTML = "";
		if (aiModelInput) aiModelInput.value = selectedModel || "";
		return;
	}
	aiModelSelect.innerHTML = "";
	presets.forEach(({ id, label }) => {
		const option = document.createElement("option");
		option.value = id;
		option.textContent = label;
		aiModelSelect.appendChild(option);
	});
	const customOption = document.createElement("option");
	customOption.value = "custom";
	customOption.textContent = t("aiCustomModel") || "Custom…";
	aiModelSelect.appendChild(customOption);

	const isPreset = presets.some((p) => p.id === selectedModel);
	if (isPreset) {
		aiModelSelect.value = selectedModel;
		if (aiModelInput) aiModelInput.value = "";
	} else if (selectedModel) {
		aiModelSelect.value = "custom";
		if (aiModelInput) aiModelInput.value = selectedModel;
	} else {
		aiModelSelect.value = presets[0].id;
		if (aiModelInput) aiModelInput.value = "";
	}
}

function applyProviderToUi(provider, stored) {
	if (aiProviderSelect) aiProviderSelect.value = provider;
	const apiKeyKey = getProviderApiKeyStorageKey(provider);
	const modelKey = getProviderModelStorageKey(provider);
	const endpointKey = getProviderEndpointStorageKey(provider);

	const apiKey = stored[apiKeyKey] ?? (stored[AI_PROVIDER_KEY] === provider ? stored[AI_ACCESS_TOKEN_KEY] : "") ?? "";
	if (aiAccessTokenInput) aiAccessTokenInput.value = apiKey;

	const legacyModel = stored[AI_PROVIDER_KEY] === provider ? stored[AI_MODEL_KEY] : undefined;
	const model = stored[modelKey] ?? legacyModel ?? AI_DEFAULT_MODELS[provider];
	renderAiModelOptions(provider, model);

	const endpoint = stored[endpointKey] ?? (stored[AI_PROVIDER_KEY] === provider ? stored[AI_ENDPOINT_KEY] : "") ?? AI_DEFAULT_ENDPOINTS[provider] ?? "";
	if (aiEndpointInput) aiEndpointInput.value = endpoint;

	if (aiReasoningEffortSelect) {
		aiReasoningEffortSelect.value = stored[AI_REASONING_EFFORT_OPENAI_KEY] || "default";
	}
	if (aiThinkingLevelSelect) {
		aiThinkingLevelSelect.value = stored[AI_THINKING_LEVEL_GEMINI_KEY] || "default";
	}
}

if (aiQuestionHelperToggle) {
	chrome.storage.local.get(ALL_AI_STORAGE_KEYS, (result) => {
		const provider = ["ollama", "lmstudio", "nvidia", "openrouter", "gemini", "openai", "deepseek"].includes(result[AI_PROVIDER_KEY])
			? result[AI_PROVIDER_KEY]
			: "ollama";
		aiQuestionHelperToggle.checked = result[AI_HELPER_ENABLED_KEY] === true;
		if (aiAnswerModeSelect) {
			aiAnswerModeSelect.value = ["buttons", "hotkeys", "both"].includes(result[AI_ANSWER_MODE_KEY])
				? result[AI_ANSWER_MODE_KEY]
				: "buttons";
		}
		applyProviderToUi(provider, result);
		updateDependentControls();
	});
	aiQuestionHelperToggle.addEventListener("change", () => {
		saveAiSettings();
		setAiConnectionStatus("");
		updateDependentControls();
	});
}

aiAnswerModeSelect?.addEventListener("change", () => {
	saveAiSettings();
	updateDependentControls();
});

aiProviderSelect?.addEventListener("change", () => {
	const provider = aiProviderSelect.value;
	chrome.storage.local.get(ALL_AI_STORAGE_KEYS, (stored) => {
		applyProviderToUi(provider, stored);
		saveAiSettings();
		setAiConnectionStatus("");
		updateDependentControls();
	});
});

aiModelSelect?.addEventListener("change", () => {
	if (aiModelSelect.value === "custom") {
		if (aiModelInput) {
			aiModelInput.value = "";
			aiModelInput.focus();
		}
	} else if (aiModelInput) {
		aiModelInput.value = "";
	}
	saveAiSettings();
	setAiConnectionStatus("");
	updateDependentControls();
});

aiReasoningEffortSelect?.addEventListener("change", () => {
	saveAiSettings();
	setAiConnectionStatus("");
});

aiThinkingLevelSelect?.addEventListener("change", () => {
	saveAiSettings();
	setAiConnectionStatus("");
});

[aiEndpointInput, aiModelInput, aiAccessTokenInput].forEach((input) => {
	input?.addEventListener("change", () => {
		saveAiSettings();
		setAiConnectionStatus("");
	});
});

aiTestConnectionButton?.addEventListener("click", async () => {
	setAiConnectionStatus(t("aiConnectionTesting"));
	aiTestConnectionButton.disabled = true;
	try {
		const pattern = getAiPermissionPattern();
		await requestAiHostPermission(pattern);
		await new Promise((resolve) => saveAiSettings(resolve));
		const response = await chrome.runtime.sendMessage({ type: "ee-ai-test-connection" });
		if (!response?.ok) throw new Error(response?.error || t("aiConnectionFailed"));
		setAiConnectionStatus(t("aiConnectionSucceeded"));
	} catch (error) {
		setAiConnectionStatus(error?.message || t("aiConnectionFailed"), true);
	} finally {
		aiTestConnectionButton.disabled = aiQuestionHelperToggle?.checked !== true;
	}
});

function openBrowserShortcutSettings() {
	if (window.eeI18n?.isFirefox) {
		const dialog = document.getElementById("ee-shortcut-help");
		document.getElementById("ee-shortcut-copy-status").textContent = "";
		if (!dialog.open) dialog.showModal();
		return;
	}
	chrome.tabs.create({ url: "chrome://extensions/shortcuts" }, () => {
		if (chrome.runtime.lastError) setExperimentalStatus(t("shortcutSettingsFailed"), true);
	});
}

openAiShortcutSettingsButton?.addEventListener("click", openBrowserShortcutSettings);
document.getElementById("ee-shortcut-close")?.addEventListener("click", () => document.getElementById("ee-shortcut-help").close());
document.getElementById("ee-shortcut-copy")?.addEventListener("click", async () => {
	const status = document.getElementById("ee-shortcut-copy-status");
	const input = document.getElementById("ee-shortcut-address");
	try {
		try { await navigator.clipboard.writeText(input.value); }
		catch (_) { input.select(); if (!document.execCommand("copy")) throw new Error(); }
		status.textContent = t("shortcutAddressCopied");
	} catch (_) { status.textContent = t("shortcutAddressCopyFailed"); }
});

if (window.eeI18n?.isFirefox) {
	for (const button of document.querySelectorAll('[data-i18n="openShortcutSettings"]')) {
		button.dataset.i18n = "shortcutFirefoxHelpButton";
		button.textContent = t("shortcutFirefoxHelpButton");
	}
}

if (previewUpdateToastButton) {
	previewUpdateToastButton.addEventListener("click", () => {
		chrome.tabs.query({ url: "https://*.edupage.org/*" }, (tabs) => {
			if (reportStatus) {
				reportStatus.textContent = tabs.length
					? t("previewUpdateToastSent", [String(tabs.length)])
					: t("noTabsOpen");
			}
			tabs.forEach((tab) => {
				if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "ee-preview-update-toast" });
			});
		});
	});
}

if (startPageStyleInspectorButton) {
	startPageStyleInspectorButton.addEventListener("click", () => {
		startPageStyleInspectorButton.disabled = true;
		chrome.tabs.query({ url: "https://*.edupage.org/*" }, (tabs) => {
			const tab = (tabs || []).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];
			if (!tab?.id) {
				if (pageStyleInspectorStatus) pageStyleInspectorStatus.textContent = t("pageStyleInspectorNoTab");
				startPageStyleInspectorButton.disabled = false;
				return;
			}
			chrome.tabs.sendMessage(tab.id, { type: "ee-toggle-page-style-inspector", enabled: true }, (response) => {
				if (pageStyleInspectorStatus) {
					pageStyleInspectorStatus.textContent = chrome.runtime.lastError || !response?.ok
						? t("pageStyleInspectorUnavailable")
						: t("pageStyleInspectorStarted");
				}
				startPageStyleInspectorButton.disabled = false;
			});
		});
	});
}

renderShortcutStatus();
renderAiShortcutStatus();
renderDefaultHalfyearHints();
window.addEventListener("focus", () => {
	renderShortcutStatus();
	renderAiShortcutStatus();
});
window.addEventListener("pageshow", () => {
	renderShortcutStatus();
	renderAiShortcutStatus();
});
document.addEventListener("visibilitychange", () => {
	if (!document.hidden) {
		renderShortcutStatus();
		renderAiShortcutStatus();
	}
});

chrome.storage.onChanged.addListener((changes, area) => {
	if (area !== "local") return;
	if (changes[UPDATE_STATUS_KEY]) {
		renderUpdateStatus(changes[UPDATE_STATUS_KEY].newValue);
	}
	if (changes[ANALYTICS_ENABLED_KEY]) {
		analyticsPreference = readAnalyticsPreference(changes[ANALYTICS_ENABLED_KEY].newValue);
		renderAnalyticsToggle();
	}
});

// Update Reminders only apply to unpacked/developer installs. On store installs
// (Firefox AMO, future Chrome Web Store) the browser auto-updates the add-on, so
// hide the GitHub-only controls and show an "updates automatically" note instead.
// management.getSelf() works without the "management" permission.
if (chrome.management && typeof chrome.management.getSelf === "function") {
	chrome.management.getSelf((info) => {
		if (chrome.runtime.lastError || !info || info.installType === "development") return;
		isStoreInstall = true;
		updateReminderToggle?.closest(".setting-row")?.setAttribute("hidden", "");
		if (checkUpdatesButton) checkUpdatesButton.hidden = true;
		renderUpdateStatus(null);
	});
}

const cleanupSection = document.getElementById("panel-cleanup");
const debugSection = document.getElementById("panel-debug");
if (cleanupSection && debugSection) debugSection.before(cleanupSection);

const settingsNavItems = Array.from(document.querySelectorAll(".settings-nav-item"));
const standardNavItems = settingsNavItems.filter((item) => item.dataset.target !== "experimental");
const standardSettingsContent = document.getElementById("StandardSettingsContent");
const standardSettingsSections = Array.from(document.querySelectorAll(".settings-standard-section"));
const experimentalSection = document.getElementById("panel-experimental");
const settingsSearch = document.getElementById("SettingsSearch");
const settingsSearchInput = document.getElementById("SettingsSearchInput");
const settingsSearchEmpty = document.getElementById("SettingsSearchEmpty");
const reduceSettingsMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let settingsScrollFrame = 0;

function normalizeSettingsSearch(value) {
	return String(value || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLocaleLowerCase()
		.trim();
}

function setActiveSettingsNav(target) {
	const currentItem = settingsNavItems.find((item) => item.getAttribute("aria-current") === "true");
	if (currentItem?.dataset.target === target) return;
	let activeItem = null;
	settingsNavItems.forEach((item) => {
		if (item.dataset.target === target) {
			item.setAttribute("aria-current", "true");
			activeItem = item;
		}
		else item.removeAttribute("aria-current");
	});
	if (activeItem && window.innerWidth <= 900) {
		const nav = activeItem.closest(".settings-nav");
		const left = activeItem.offsetLeft - ((nav?.clientWidth || 0) - activeItem.offsetWidth) / 2;
		nav?.scrollTo({ left: Math.max(0, left), behavior: reduceSettingsMotion?.matches ? "auto" : "smooth" });
	}
}

function clearSettingsSearch() {
	if (!settingsSearchInput) return;
	settingsSearchInput.value = "";
	applySettingsSearch();
}

function applySettingsSearch() {
	if (!settingsSearchInput) return;
	const query = normalizeSettingsSearch(settingsSearchInput.value);
	let visibleSections = 0;

	standardSettingsSections.forEach((section) => {
		const sectionName = normalizeSettingsSearch(section.querySelector("h2")?.textContent);
		const sectionMatches = Boolean(query && sectionName.includes(query));
		let visibleRows = 0;

		section.querySelectorAll(".setting-row").forEach((row) => {
			const unavailable = Boolean(row.closest("[hidden]"));
			const matches = !query || sectionMatches || (!unavailable && normalizeSettingsSearch(row.textContent).includes(query));
			row.classList.toggle("is-search-hidden", Boolean(query && !matches));
			if (!unavailable && matches) visibleRows += 1;
		});

		section.querySelectorAll(".setting-card").forEach((card) => {
			const availableRows = Array.from(card.querySelectorAll(".setting-row")).filter((row) => !row.closest("[hidden]"));
			const hasMatch = availableRows.some((row) => !row.classList.contains("is-search-hidden"));
			card.classList.toggle("is-search-hidden", Boolean(query && availableRows.length && !hasMatch));
		});

		const hasVisibleRows = !query || visibleRows > 0;
		section.classList.toggle("is-search-hidden", !hasVisibleRows);
		if (hasVisibleRows) visibleSections += 1;
	});

	if (settingsSearchEmpty) settingsSearchEmpty.hidden = !query || visibleSections > 0;
	if (query) {
		const firstVisibleSection = standardSettingsSections.find((section) => !section.classList.contains("is-search-hidden"));
		if (firstVisibleSection) setActiveSettingsNav(firstVisibleSection.id.replace("panel-", ""));
	} else {
		scheduleActiveSettingsUpdate();
	}
}

function showStandardSettings(target, { scroll = true } = {}) {
	if (standardSettingsContent) standardSettingsContent.hidden = false;
	if (experimentalSection) experimentalSection.hidden = true;
	if (settingsSearch) settingsSearch.hidden = false;
	clearSettingsSearch();
	const panel = document.getElementById(`panel-${target}`);
	if (!panel || !standardSettingsSections.includes(panel)) return;
	setActiveSettingsNav(target);
	if (scroll) {
		window.requestAnimationFrame(() => {
			panel.scrollIntoView({ behavior: reduceSettingsMotion?.matches ? "auto" : "smooth", block: "start" });
		});
	}
}

function showExperimentalSettings() {
	if (standardSettingsContent) standardSettingsContent.hidden = true;
	if (settingsSearchEmpty) settingsSearchEmpty.hidden = true;
	if (settingsSearch) settingsSearch.hidden = true;
	if (experimentalContent) experimentalContent.hidden = false;
	if (experimentalSection) experimentalSection.hidden = false;
	setActiveSettingsNav("experimental");
	window.scrollTo({ top: 0, behavior: "auto" });
}

function updateActiveSettingsSection() {
	settingsScrollFrame = 0;
	if (standardSettingsContent?.hidden) return;
	const offset = window.innerWidth <= 900 ? 148 : 84;
	let activeSection = standardSettingsSections.find((section) => !section.classList.contains("is-search-hidden"));
	standardSettingsSections.forEach((section) => {
		if (!section.classList.contains("is-search-hidden") && section.getBoundingClientRect().top <= offset) {
			activeSection = section;
		}
	});
	if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
		activeSection = standardSettingsSections.filter((section) => !section.classList.contains("is-search-hidden")).at(-1) || activeSection;
	}
	if (activeSection) setActiveSettingsNav(activeSection.id.replace("panel-", ""));
}

function scheduleActiveSettingsUpdate() {
	if (!settingsScrollFrame) settingsScrollFrame = window.requestAnimationFrame(updateActiveSettingsSection);
}

standardNavItems.forEach((item) => {
	item.addEventListener("click", () => showStandardSettings(item.dataset.target));
});

experimentalSettingsButton?.addEventListener("click", () => {
	if (isExperimentalConfirmed()) showExperimentalSettings();
	else experimentalConfirmDialog?.showModal();
});

experimentalConfirmCancel?.addEventListener("click", () => experimentalConfirmDialog.close());

experimentalConfirmDialog?.addEventListener("click", (event) => {
	if (event.target === experimentalConfirmDialog) experimentalConfirmDialog.close();
});

experimentalConfirmContinue?.addEventListener("click", () => {
	experimentalAcknowledged = true;
	chrome.storage.local.set({ [EXPERIMENTAL_ACKNOWLEDGEMENT_KEY]: currentExtensionVersion });
	experimentalConfirmDialog.close();
	showExperimentalSettings();
});

settingsSearchInput?.addEventListener("input", applySettingsSearch);
window.addEventListener("scroll", scheduleActiveSettingsUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveSettingsUpdate);

document.querySelector(".settings-nav")?.addEventListener("keydown", (event) => {
	if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
	const currentIndex = settingsNavItems.indexOf(document.activeElement);
	if (currentIndex < 0) return;
	event.preventDefault();
	let nextIndex = currentIndex;
	if (["ArrowDown", "ArrowRight"].includes(event.key)) nextIndex = (currentIndex + 1) % settingsNavItems.length;
	else if (["ArrowUp", "ArrowLeft"].includes(event.key)) nextIndex = (currentIndex - 1 + settingsNavItems.length) % settingsNavItems.length;
	else if (event.key === "Home") nextIndex = 0;
	else if (event.key === "End") nextIndex = settingsNavItems.length - 1;
	settingsNavItems[nextIndex].focus();
});

const settingsVisibilityObserver = new MutationObserver(() => {
	if (settingsSearchInput?.value) applySettingsSearch();
});
if (standardSettingsContent) {
	settingsVisibilityObserver.observe(standardSettingsContent, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
}

setActiveSettingsNav("appearance");

EE.i18n?.subscribe(() => {
	renderDefaultHalfyearHints();
	renderShortcutStatus();
	renderActivityShieldShortcutStatus();
	renderAiShortcutStatus();
	chrome.storage.local.get([UPDATE_STATUS_KEY], values => renderUpdateStatus(values[UPDATE_STATUS_KEY]));
	applySettingsSearch();
});

window.addEventListener("ee-ai-feature-change", updateDependentControls);
document.getElementById("ee-ai-auto-shortcuts")?.addEventListener("click", openBrowserShortcutSettings);
