function getLaunchParams() {
  if (window.location.search) {
    return new URLSearchParams(window.location.search);
  }

  if (window.location.hash) {
    const hash = window.location.hash.startsWith("#?")
      ? window.location.hash.slice(2)
      : window.location.hash.slice(1);

    return new URLSearchParams(hash);
  }

  return new URLSearchParams();
}

const params = getLaunchParams();
const i18n = window.visualEditorI18n || {
  t(key, vars = {}) {
    return `${key}`.replace(/\{(\w+)\}/g, (_match, name) => (
      Object.prototype.hasOwnProperty.call(vars, name) ? `${vars[name]}` : `{${name}}`
    ));
  },
  getLocale() {
    return "en";
  },
  setLocale() {},
  applyTranslations() {},
};
const t = (key, vars = {}) => i18n.t(key, vars);
const tt = (value) => i18n.translateText ? i18n.translateText(value) : value;
const projectPath = params.get("project") || "";
const bridgeUrl = params.get("bridge") || "";
const bridgeToken = params.get("token") || "";
const hasBridge = Boolean(bridgeUrl && bridgeToken);
const launchMainSectionId = params.get("section") || "projectOverviewSection";
const launchGuiSectionId = params.get("guiSection") || "";
const storageKey = projectPath
  ? `renpy-visual-editor:${projectPath}`
  : "renpy-visual-editor:default";
const guiSectionStorageKey = projectPath
  ? `renpy-visual-editor:gui-section:${projectPath}`
  : "renpy-visual-editor:gui-section:default";
const guiNavNoteDismissedKey = projectPath
  ? `renpy-visual-editor:gui-nav-note-dismissed:${projectPath}`
  : "renpy-visual-editor:gui-nav-note-dismissed:default";

const guiProjectPathEl = document.getElementById("guiProjectPath");
const guiStatusTextEl = document.getElementById("guiStatusText");
const guiSyncPillsEl = document.getElementById("guiSyncPills");
const guiLocaleSelect = document.getElementById("guiLocaleSelect");
const guiBackButton = document.getElementById("guiBackButton");
const guiSaveButton = document.getElementById("guiSaveButton");
const guiNavNoteEl = document.getElementById("guiNavNote");
const guiNavNoteDismissButton = document.getElementById("guiNavNoteDismissButton");
const guiNavButtonEls = Array.from(document.querySelectorAll(".gui-nav-button"));
const guiSectionEls = Array.from(document.querySelectorAll(".gui-section"));
const stylesNavCountEl = document.getElementById("stylesNavCount");
const screensNavCountEl = document.getElementById("screensNavCount");
const extrasNavCountEl = document.getElementById("extrasNavCount");
const configNavCountEl = document.getElementById("configNavCount");
const pythonUiNavCountEl = document.getElementById("pythonUiNavCount");
const cursorsNavCountEl = document.getElementById("cursorsNavCount");
const shadersNavCountEl = document.getElementById("shadersNavCount");
const diagnosticsNavCountEl = document.getElementById("diagnosticsNavCount");

const guiSectionLabelById = {
  guiStudioSection: "gui.nav.studio",
  stylesSection: "gui.nav.styles",
  screensSection: "gui.nav.screens",
  extrasSection: "gui.nav.extras",
  configSection: "gui.nav.config",
  pythonUiSection: "gui.nav.python",
  cursorsSection: "gui.nav.cursors",
  shadersSection: "gui.nav.shaders",
  diagnosticsSection: "gui.nav.diagnostics",
};

const mainSectionLabelById = {
  projectOverviewSection: "section.main.project",
  labelGraphsSection: "section.main.label_graphs",
  imagesSection: "section.main.images",
  live2dSection: "section.main.live2d",
  audioSection: "section.main.audio",
  charactersSection: "section.main.characters",
  variablesSection: "section.main.variables",
  definitionsSection: "section.main.definitions",
  visualProjectSection: "section.main.settings",
};

const guiStyleEmptyEl = document.getElementById("guiStyleEmpty");
const guiStyleListEl = document.getElementById("guiStyleList");
const newGuiStyleButton = document.getElementById("newGuiStyleButton");
const guiStyleEmptyStateEl = document.getElementById("guiStyleEmptyState");
const guiStyleFormEl = document.getElementById("guiStyleForm");
const guiStyleNameInput = document.getElementById("guiStyleNameInput");
const guiStyleParentInput = document.getElementById("guiStyleParentInput");
const guiStyleVariantInput = document.getElementById("guiStyleVariantInput");
const guiStyleCategoryInput = document.getElementById("guiStyleCategoryInput");
const guiStylePropertiesExpressionInput = document.getElementById("guiStylePropertiesExpressionInput");
const guiStylePrefixSummaryEl = document.getElementById("guiStylePrefixSummary");
const guiStylePrefixTabsEl = document.getElementById("guiStylePrefixTabs");
const guiStylePropertySummaryEl = document.getElementById("guiStylePropertySummary");
const guiStyleCodePreviewEl = document.getElementById("guiStyleCodePreview");
const guiDeleteStyleButton = document.getElementById("guiDeleteStyleButton");

const guiStylePanelContentEls = {
  position: document.getElementById("guiStylePanelPosition"),
  text: document.getElementById("guiStylePanelText"),
  window: document.getElementById("guiStylePanelWindow"),
  button: document.getElementById("guiStylePanelButton"),
  bar: document.getElementById("guiStylePanelBar"),
  box: document.getElementById("guiStylePanelBox"),
  grid: document.getElementById("guiStylePanelGrid"),
  margin: document.getElementById("guiStylePanelMargin"),
};

const guiScreenEmptyEl = document.getElementById("guiScreenEmpty");
const guiScreenListEl = document.getElementById("guiScreenList");
const newGuiScreenButton = document.getElementById("newGuiScreenButton");
const guiScreenTemplateInput = document.getElementById("guiScreenTemplateInput");
const createGuiScreenFromTemplateButton = document.getElementById("createGuiScreenFromTemplateButton");
const guiScreenEmptyStateEl = document.getElementById("guiScreenEmptyState");
const guiScreenEditorEl = document.getElementById("guiScreenEditor");
const guiScreenNameInput = document.getElementById("guiScreenNameInput");
const guiScreenParametersInput = document.getElementById("guiScreenParametersInput");
const guiScreenTagInput = document.getElementById("guiScreenTagInput");
const guiScreenModalInput = document.getElementById("guiScreenModalInput");
const guiScreenZorderInput = document.getElementById("guiScreenZorderInput");
const guiScreenVariantInput = document.getElementById("guiScreenVariantInput");
const guiScreenHeadStatementsInput = document.getElementById("guiScreenHeadStatementsInput");
const guiScreenNotesInput = document.getElementById("guiScreenNotesInput");
const guiScreenSpecialInfoEl = document.getElementById("guiScreenSpecialInfo");
const guiDeleteScreenButton = document.getElementById("guiDeleteScreenButton");
const guiNewScreenNodeTypeInput = document.getElementById("guiNewScreenNodeTypeInput");
const guiAddRootNodeButton = document.getElementById("guiAddRootNodeButton");
const guiAddNodeAsChildButton = document.getElementById("guiAddNodeAsChildButton");
const guiScreenNodeTreeEl = document.getElementById("guiScreenNodeTree");
const guiScreenNodeEmptyStateEl = document.getElementById("guiScreenNodeEmptyState");
const guiScreenNodeFormEl = document.getElementById("guiScreenNodeForm");
const guiScreenNodeTypeInput = document.getElementById("guiScreenNodeTypeInput");
const guiScreenNodeTitleInput = document.getElementById("guiScreenNodeTitleInput");
const guiScreenNodeStyleInput = document.getElementById("guiScreenNodeStyleInput");
const guiScreenNodeIdInput = document.getElementById("guiScreenNodeIdInput");
const guiScreenNodePropertiesInput = document.getElementById("guiScreenNodePropertiesInput");
const guiNodeTextField = document.getElementById("guiNodeTextField");
const guiNodeTextInput = document.getElementById("guiNodeTextInput");
const guiNodeDisplayableField = document.getElementById("guiNodeDisplayableField");
const guiNodeDisplayableInput = document.getElementById("guiNodeDisplayableInput");
const guiNodeHoverDisplayableField = document.getElementById("guiNodeHoverDisplayableField");
const guiNodeHoverDisplayableInput = document.getElementById("guiNodeHoverDisplayableInput");
const guiNodeActionFields = document.getElementById("guiNodeActionFields");
const guiNodeActionKindInput = document.getElementById("guiNodeActionKindInput");
const guiNodeActionArgsInput = document.getElementById("guiNodeActionArgsInput");
const guiNodeActionRawInput = document.getElementById("guiNodeActionRawInput");
const guiNodeValueFields = document.getElementById("guiNodeValueFields");
const guiNodeValuePanelTitle = document.getElementById("guiNodeValuePanelTitle");
const guiNodeValuePanelDescription = document.getElementById("guiNodeValuePanelDescription");
const guiNodeValueKindInput = document.getElementById("guiNodeValueKindInput");
const guiNodeValueArgsInput = document.getElementById("guiNodeValueArgsInput");
const guiNodeValueRawInput = document.getElementById("guiNodeValueRawInput");
const guiNodeInputFields = document.getElementById("guiNodeInputFields");
const guiNodeInputDefaultTextInput = document.getElementById("guiNodeInputDefaultTextInput");
const guiNodeInputAllowInput = document.getElementById("guiNodeInputAllowInput");
const guiNodeInputExcludeInput = document.getElementById("guiNodeInputExcludeInput");
const guiNodeInputLengthInput = document.getElementById("guiNodeInputLengthInput");
const guiNodeInputPixelWidthInput = document.getElementById("guiNodeInputPixelWidthInput");
const guiNodeInputMaskInput = document.getElementById("guiNodeInputMaskInput");
const guiNodeInputCopyPasteInput = document.getElementById("guiNodeInputCopyPasteInput");
const guiNodeConditionField = document.getElementById("guiNodeConditionField");
const guiNodeConditionInput = document.getElementById("guiNodeConditionInput");
const guiNodeVariableField = document.getElementById("guiNodeVariableField");
const guiNodeVariableInput = document.getElementById("guiNodeVariableInput");
const guiNodeIterableField = document.getElementById("guiNodeIterableField");
const guiNodeIterableInput = document.getElementById("guiNodeIterableInput");
const guiNodeTargetScreenField = document.getElementById("guiNodeTargetScreenField");
const guiNodeTargetScreenInput = document.getElementById("guiNodeTargetScreenInput");
const guiNodeTargetArgsField = document.getElementById("guiNodeTargetArgsField");
const guiNodeTargetArgsInput = document.getElementById("guiNodeTargetArgsInput");
const guiNodeEventField = document.getElementById("guiNodeEventField");
const guiNodeEventInput = document.getElementById("guiNodeEventInput");
const guiNodeDelayField = document.getElementById("guiNodeDelayField");
const guiNodeDelayInput = document.getElementById("guiNodeDelayInput");
const guiNodeRepeatsField = document.getElementById("guiNodeRepeatsField");
const guiNodeRepeatsInput = document.getElementById("guiNodeRepeatsInput");
const guiNodeKeyField = document.getElementById("guiNodeKeyField");
const guiNodeKeyInput = document.getElementById("guiNodeKeyInput");
const guiNodeDefaultNameField = document.getElementById("guiNodeDefaultNameField");
const guiNodeDefaultNameInput = document.getElementById("guiNodeDefaultNameInput");
const guiNodeDefaultValueField = document.getElementById("guiNodeDefaultValueField");
const guiNodeDefaultValueInput = document.getElementById("guiNodeDefaultValueInput");
const guiNodeTransformField = document.getElementById("guiNodeTransformField");
const guiNodeTransformInput = document.getElementById("guiNodeTransformInput");
const guiNodeGridFields = document.getElementById("guiNodeGridFields");
const guiNodeGridColumnsInput = document.getElementById("guiNodeGridColumnsInput");
const guiNodeGridRowsInput = document.getElementById("guiNodeGridRowsInput");
const guiNodeSidePositionsField = document.getElementById("guiNodeSidePositionsField");
const guiNodeSidePositionsInput = document.getElementById("guiNodeSidePositionsInput");
const guiNodeChildrenHint = document.getElementById("guiNodeChildrenHint");
const guiAddChildNodeButton = document.getElementById("guiAddChildNodeButton");
const guiMoveNodeUpButton = document.getElementById("guiMoveNodeUpButton");
const guiMoveNodeDownButton = document.getElementById("guiMoveNodeDownButton");
const guiDeleteNodeButton = document.getElementById("guiDeleteNodeButton");
const guiScreenPreviewEl = document.getElementById("guiScreenPreview");
const guiScreenCodePreviewEl = document.getElementById("guiScreenCodePreview");
const guiScreenDiagnosticsEl = document.getElementById("guiScreenDiagnostics");

const guiReplayFormEl = document.getElementById("guiReplayForm");
const guiReplayScreenNameInput = document.getElementById("guiReplayScreenNameInput");
const guiReplayMenuLabelInput = document.getElementById("guiReplayMenuLabelInput");
const guiReplayTitleInput = document.getElementById("guiReplayTitleInput");
const guiReplayReturnActionInput = document.getElementById("guiReplayReturnActionInput");
const guiReplayTagMenuInput = document.getElementById("guiReplayTagMenuInput");
const guiReplayEmptyTextInput = document.getElementById("guiReplayEmptyTextInput");
const guiReplayLabelListEl = document.getElementById("guiReplayLabelList");
const guiReplayCodePreviewEl = document.getElementById("guiReplayCodePreview");

const guiMusicRoomEmptyEl = document.getElementById("guiMusicRoomEmpty");
const guiMusicRoomListEl = document.getElementById("guiMusicRoomList");
const newGuiMusicRoomButton = document.getElementById("newGuiMusicRoomButton");
const guiMusicRoomEmptyStateEl = document.getElementById("guiMusicRoomEmptyState");
const guiMusicRoomFormEl = document.getElementById("guiMusicRoomForm");
const guiMusicRoomNameInput = document.getElementById("guiMusicRoomNameInput");
const guiMusicRoomInstanceInput = document.getElementById("guiMusicRoomInstanceInput");
const guiMusicRoomScreenInput = document.getElementById("guiMusicRoomScreenInput");
const guiMusicRoomMenuLabelInput = document.getElementById("guiMusicRoomMenuLabelInput");
const guiMusicRoomChannelInput = document.getElementById("guiMusicRoomChannelInput");
const guiMusicRoomFadeoutInput = document.getElementById("guiMusicRoomFadeoutInput");
const guiMusicRoomFadeinInput = document.getElementById("guiMusicRoomFadeinInput");
const guiMusicRoomRestoreActionInput = document.getElementById("guiMusicRoomRestoreActionInput");
const guiMusicRoomLoopInput = document.getElementById("guiMusicRoomLoopInput");
const guiMusicRoomSingleTrackInput = document.getElementById("guiMusicRoomSingleTrackInput");
const guiMusicRoomShuffleInput = document.getElementById("guiMusicRoomShuffleInput");
const guiMusicRoomShowVolumeInput = document.getElementById("guiMusicRoomShowVolumeInput");
const guiMusicRoomAutoPlayInput = document.getElementById("guiMusicRoomAutoPlayInput");
const guiMusicRoomTrackListEl = document.getElementById("guiMusicRoomTrackList");
const guiMusicRoomAddTrackButton = document.getElementById("guiMusicRoomAddTrackButton");
const guiDeleteMusicRoomButton = document.getElementById("guiDeleteMusicRoomButton");
const guiMusicRoomCodePreviewEl = document.getElementById("guiMusicRoomCodePreview");

const guiGalleryEmptyEl = document.getElementById("guiGalleryEmpty");
const guiGalleryListEl = document.getElementById("guiGalleryList");
const newGuiGalleryButton = document.getElementById("newGuiGalleryButton");
const guiGalleryEmptyStateEl = document.getElementById("guiGalleryEmptyState");
const guiGalleryFormEl = document.getElementById("guiGalleryForm");
const guiGalleryNameInput = document.getElementById("guiGalleryNameInput");
const guiGalleryInstanceInput = document.getElementById("guiGalleryInstanceInput");
const guiGalleryScreenInput = document.getElementById("guiGalleryScreenInput");
const guiGalleryMenuLabelInput = document.getElementById("guiGalleryMenuLabelInput");
const guiGalleryBackgroundInput = document.getElementById("guiGalleryBackgroundInput");
const guiGalleryColumnsInput = document.getElementById("guiGalleryColumnsInput");
const guiGalleryTransitionInput = document.getElementById("guiGalleryTransitionInput");
const guiGallerySlideshowDelayInput = document.getElementById("guiGallerySlideshowDelayInput");
const guiGalleryTagMenuInput = document.getElementById("guiGalleryTagMenuInput");
const guiGalleryNavigationInput = document.getElementById("guiGalleryNavigationInput");
const guiGallerySpanButtonsInput = document.getElementById("guiGallerySpanButtonsInput");
const guiGalleryUnlockedAdvanceInput = document.getElementById("guiGalleryUnlockedAdvanceInput");
const guiGalleryLockedButtonInput = document.getElementById("guiGalleryLockedButtonInput");
const guiGalleryHoverBorderInput = document.getElementById("guiGalleryHoverBorderInput");
const guiGalleryIdleBorderInput = document.getElementById("guiGalleryIdleBorderInput");
const guiGalleryButtonListEl = document.getElementById("guiGalleryButtonList");
const guiGalleryAddButtonButton = document.getElementById("guiGalleryAddButtonButton");
const guiDeleteGalleryButton = document.getElementById("guiDeleteGalleryButton");
const guiGalleryCodePreviewEl = document.getElementById("guiGalleryCodePreview");

const guiConfigEmptyEl = document.getElementById("guiConfigEmpty");
const guiConfigEntryListEl = document.getElementById("guiConfigEntryList");
const guiConfigCreateMenuEl = document.getElementById("guiConfigCreateMenu");
const newConfigEntryButton = document.getElementById("newConfigEntryButton");
const newGuiVariableEntryButton = document.getElementById("newGuiVariableEntryButton");
const newGuiPreferenceEntryButton = document.getElementById("newGuiPreferenceEntryButton");
const newPreferenceEntryButton = document.getElementById("newPreferenceEntryButton");
const newStoreEntryButton = document.getElementById("newStoreEntryButton");
const guiConfigEmptyStateEl = document.getElementById("guiConfigEmptyState");
const guiConfigFormEl = document.getElementById("guiConfigForm");
const guiConfigScopeInput = document.getElementById("guiConfigScopeInput");
const guiConfigNameLabelEl = document.getElementById("guiConfigNameLabel");
const guiConfigNameInput = document.getElementById("guiConfigNameInput");
const guiConfigStorePathLabelEl = document.getElementById("guiConfigStorePathLabel");
const guiConfigStorePathInput = document.getElementById("guiConfigStorePathInput");
const guiConfigScopeInfoEl = document.getElementById("guiConfigScopeInfo");
const guiConfigValueLabelEl = document.getElementById("guiConfigValueLabel");
const guiConfigValueInput = document.getElementById("guiConfigValueInput");
const guiConfigDescriptionInput = document.getElementById("guiConfigDescriptionInput");
const guiDeleteConfigButton = document.getElementById("guiDeleteConfigButton");
const guiConfigCodePreviewEl = document.getElementById("guiConfigCodePreview");

function bindCreateDropdown(menuEl) {
  if (!menuEl) {
    return;
  }

  menuEl.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("button")) {
      return;
    }

    requestAnimationFrame(() => {
      menuEl.open = false;
    });
  });

  document.addEventListener("click", (event) => {
    if (!menuEl.open || menuEl.contains(event.target)) {
      return;
    }

    menuEl.open = false;
  });
}

bindCreateDropdown(guiConfigCreateMenuEl);

const guiPythonUiEmptyEl = document.getElementById("guiPythonUiEmpty");
const guiPythonUiListEl = document.getElementById("guiPythonUiList");
const guiPythonUiCreateMenuEl = document.getElementById("guiPythonUiCreateMenu");
const newGuiPythonActionButton = document.getElementById("newGuiPythonActionButton");
const newGuiPythonBarButton = document.getElementById("newGuiPythonBarButton");
const newGuiPythonInputButton = document.getElementById("newGuiPythonInputButton");
const newGuiPythonDisplayableButton = document.getElementById("newGuiPythonDisplayableButton");
const newGuiPythonStatementButton = document.getElementById("newGuiPythonStatementButton");
const newGuiPythonRestartButton = document.getElementById("newGuiPythonRestartButton");
const newGuiPythonDefineScreenButton = document.getElementById("newGuiPythonDefineScreenButton");
bindCreateDropdown(guiPythonUiCreateMenuEl);
const guiPythonUiEmptyStateEl = document.getElementById("guiPythonUiEmptyState");
const guiPythonUiFormEl = document.getElementById("guiPythonUiForm");
const guiPythonUiKindInput = document.getElementById("guiPythonUiKindInput");
const guiPythonUiNameLabelEl = document.getElementById("guiPythonUiNameLabel");
const guiPythonUiNameInput = document.getElementById("guiPythonUiNameInput");
const guiPythonUiParametersLabelEl = document.getElementById("guiPythonUiParametersLabel");
const guiPythonUiParametersInput = document.getElementById("guiPythonUiParametersInput");
const guiPythonUiUsageInput = document.getElementById("guiPythonUiUsageInput");
const guiPythonUiKindInfoEl = document.getElementById("guiPythonUiKindInfo");
const guiPythonUiActionFieldsEl = document.getElementById("guiPythonUiActionFields");
const guiPythonUiActionCallBodyInput = document.getElementById("guiPythonUiActionCallBodyInput");
const guiPythonUiActionSensitiveInput = document.getElementById("guiPythonUiActionSensitiveInput");
const guiPythonUiActionSelectedInput = document.getElementById("guiPythonUiActionSelectedInput");
const guiPythonUiActionTooltipInput = document.getElementById("guiPythonUiActionTooltipInput");
const guiPythonUiActionAltInput = document.getElementById("guiPythonUiActionAltInput");
const guiPythonUiActionPeriodicBodyInput = document.getElementById("guiPythonUiActionPeriodicBodyInput");
const guiPythonUiBarFieldsEl = document.getElementById("guiPythonUiBarFields");
const guiPythonUiBarAdjustmentInput = document.getElementById("guiPythonUiBarAdjustmentInput");
const guiPythonUiBarStyleInput = document.getElementById("guiPythonUiBarStyleInput");
const guiPythonUiBarTooltipInput = document.getElementById("guiPythonUiBarTooltipInput");
const guiPythonUiBarAltInput = document.getElementById("guiPythonUiBarAltInput");
const guiPythonUiBarReplacesBodyInput = document.getElementById("guiPythonUiBarReplacesBodyInput");
const guiPythonUiBarPeriodicBodyInput = document.getElementById("guiPythonUiBarPeriodicBodyInput");
const guiPythonUiInputFieldsEl = document.getElementById("guiPythonUiInputFields");
const guiPythonUiInputDefaultInput = document.getElementById("guiPythonUiInputDefaultInput");
const guiPythonUiInputEditableInput = document.getElementById("guiPythonUiInputEditableInput");
const guiPythonUiInputReturnableInput = document.getElementById("guiPythonUiInputReturnableInput");
const guiPythonUiInputGetTextInput = document.getElementById("guiPythonUiInputGetTextInput");
const guiPythonUiInputSetTextBodyInput = document.getElementById("guiPythonUiInputSetTextBodyInput");
const guiPythonUiInputEnterBodyInput = document.getElementById("guiPythonUiInputEnterBodyInput");
const guiPythonUiDisplayableFieldsEl = document.getElementById("guiPythonUiDisplayableFields");
const guiPythonUiDisplayableInitBodyInput = document.getElementById("guiPythonUiDisplayableInitBodyInput");
const guiPythonUiDisplayableRenderBodyInput = document.getElementById("guiPythonUiDisplayableRenderBodyInput");
const guiPythonUiDisplayableEventBodyInput = document.getElementById("guiPythonUiDisplayableEventBodyInput");
const guiPythonUiDisplayablePerInteractBodyInput = document.getElementById("guiPythonUiDisplayablePerInteractBodyInput");
const guiPythonUiDisplayableVisitBodyInput = document.getElementById("guiPythonUiDisplayableVisitBodyInput");
const guiPythonUiDisplayablePlaceBodyInput = document.getElementById("guiPythonUiDisplayablePlaceBodyInput");
const guiPythonUiStatementFieldsEl = document.getElementById("guiPythonUiStatementFields");
const guiPythonUiStatementBlockInput = document.getElementById("guiPythonUiStatementBlockInput");
const guiPythonUiStatementInitInput = document.getElementById("guiPythonUiStatementInitInput");
const guiPythonUiStatementTranslatableInput = document.getElementById("guiPythonUiStatementTranslatableInput");
const guiPythonUiStatementPredictAllInput = document.getElementById("guiPythonUiStatementPredictAllInput");
const guiPythonUiStatementInitPriorityInput = document.getElementById("guiPythonUiStatementInitPriorityInput");
const guiPythonUiStatementParseBodyInput = document.getElementById("guiPythonUiStatementParseBodyInput");
const guiPythonUiStatementExecuteBodyInput = document.getElementById("guiPythonUiStatementExecuteBodyInput");
const guiPythonUiStatementLintBodyInput = document.getElementById("guiPythonUiStatementLintBodyInput");
const guiPythonUiStatementPredictBodyInput = document.getElementById("guiPythonUiStatementPredictBodyInput");
const guiPythonUiStatementNextBodyInput = document.getElementById("guiPythonUiStatementNextBodyInput");
const guiPythonUiStatementExecuteInitBodyInput = document.getElementById("guiPythonUiStatementExecuteInitBodyInput");
const guiPythonUiStatementLabelInput = document.getElementById("guiPythonUiStatementLabelInput");
const guiPythonUiStatementWarpInput = document.getElementById("guiPythonUiStatementWarpInput");
const guiPythonUiStatementPostLabelInput = document.getElementById("guiPythonUiStatementPostLabelInput");
const guiPythonUiStatementPostExecuteBodyInput = document.getElementById("guiPythonUiStatementPostExecuteBodyInput");
const guiPythonUiStatementTranslationStringsBodyInput = document.getElementById("guiPythonUiStatementTranslationStringsBodyInput");
const guiPythonUiStatementExecuteDefaultBodyInput = document.getElementById("guiPythonUiStatementExecuteDefaultBodyInput");
const guiPythonUiRestartFieldsEl = document.getElementById("guiPythonUiRestartFields");
const guiPythonUiRestartTargetInput = document.getElementById("guiPythonUiRestartTargetInput");
const guiPythonUiRestartValueInput = document.getElementById("guiPythonUiRestartValueInput");
const guiPythonUiRestartBodyInput = document.getElementById("guiPythonUiRestartBodyInput");
const guiPythonUiDefineScreenFieldsEl = document.getElementById("guiPythonUiDefineScreenFields");
const guiPythonUiDefineScreenNameInput = document.getElementById("guiPythonUiDefineScreenNameInput");
const guiPythonUiDefineModalInput = document.getElementById("guiPythonUiDefineModalInput");
const guiPythonUiDefineZorderInput = document.getElementById("guiPythonUiDefineZorderInput");
const guiPythonUiDefineTagInput = document.getElementById("guiPythonUiDefineTagInput");
const guiPythonUiDefineVariantInput = document.getElementById("guiPythonUiDefineVariantInput");
const guiPythonUiDefineBodyInput = document.getElementById("guiPythonUiDefineBodyInput");
const guiPythonUiNotesInput = document.getElementById("guiPythonUiNotesInput");
const guiDeletePythonUiButton = document.getElementById("guiDeletePythonUiButton");
const guiPythonUiUsageListEl = document.getElementById("guiPythonUiUsageList");
const guiPythonUiCodePreviewEl = document.getElementById("guiPythonUiCodePreview");

const guiCursorEmptyEl = document.getElementById("guiCursorEmpty");
const guiCursorListEl = document.getElementById("guiCursorList");
const guiCursorCreateMenuEl = document.getElementById("guiCursorCreateMenu");
const newHardwareCursorButton = document.getElementById("newHardwareCursorButton");
const newDisplayableCursorButton = document.getElementById("newDisplayableCursorButton");
const newCursorUsageButton = document.getElementById("newCursorUsageButton");
bindCreateDropdown(guiCursorCreateMenuEl);
const guiCursorEmptyStateEl = document.getElementById("guiCursorEmptyState");
const guiCursorFormEl = document.getElementById("guiCursorForm");
const guiCursorKindInput = document.getElementById("guiCursorKindInput");
const guiCursorNameInput = document.getElementById("guiCursorNameInput");
const guiCursorStyleTargetField = document.getElementById("guiCursorStyleTargetField");
const guiCursorStyleTargetInput = document.getElementById("guiCursorStyleTargetInput");
const guiCursorTargetCursorField = document.getElementById("guiCursorTargetCursorField");
const guiCursorTargetCursorInput = document.getElementById("guiCursorTargetCursorInput");
const guiCursorImageInput = document.getElementById("guiCursorImageInput");
const guiCursorHotspotXInput = document.getElementById("guiCursorHotspotXInput");
const guiCursorHotspotYInput = document.getElementById("guiCursorHotspotYInput");
const guiCursorFramesField = document.getElementById("guiCursorFramesField");
const guiCursorFramesInput = document.getElementById("guiCursorFramesInput");
const guiCursorNoteInput = document.getElementById("guiCursorNoteInput");
const guiDeleteCursorButton = document.getElementById("guiDeleteCursorButton");
const guiCursorReferenceListEl = document.getElementById("guiCursorReferenceList");
const guiCursorCodePreviewEl = document.getElementById("guiCursorCodePreview");

const guiShaderEmptyEl = document.getElementById("guiShaderEmpty");
const guiShaderListEl = document.getElementById("guiShaderList");
const newGuiShaderButton = document.getElementById("newGuiShaderButton");
const guiShaderEmptyStateEl = document.getElementById("guiShaderEmptyState");
const guiShaderFormEl = document.getElementById("guiShaderForm");
const guiShaderModeInput = document.getElementById("guiShaderModeInput");
const guiShaderNameInput = document.getElementById("guiShaderNameInput");
const guiShaderShaderSpecInput = document.getElementById("guiShaderShaderSpecInput");
const guiShaderTargetNameInput = document.getElementById("guiShaderTargetNameInput");
const guiShaderCallbackKeyInput = document.getElementById("guiShaderCallbackKeyInput");
const guiShaderCallbackFunctionInput = document.getElementById("guiShaderCallbackFunctionInput");
const guiShaderCustomShadersInput = document.getElementById("guiShaderCustomShadersInput");
const guiShaderIncludeDefaultInput = document.getElementById("guiShaderIncludeDefaultInput");
const guiShaderRedrawInput = document.getElementById("guiShaderRedrawInput");
const guiDeleteShaderButton = document.getElementById("guiDeleteShaderButton");
const guiShaderUsageListEl = document.getElementById("guiShaderUsageList");
const guiShaderCodePreviewEl = document.getElementById("guiShaderCodePreview");

const guiDiagnosticsOverviewEl = document.getElementById("guiDiagnosticsOverview");
const guiDiagnosticsListEl = document.getElementById("guiDiagnosticsList");
const guiDiagnosticsCodePreviewEl = document.getElementById("guiDiagnosticsCodePreview");

const defaultGuiState = {
  styles: [],
  screens: [],
  config: [],
  guiVariables: [],
  guiPreferences: [],
  preferences: [],
  store: [],
  pythonUiHelpers: [],
  cursors: [],
  textShaders: [],
  replayMenu: {
    screenName: "replay_gallery",
    menuLabel: "Memories",
    title: "Replay Gallery",
    returnAction: "Return()",
    tagMenu: true,
    emptyText: "No replay scenes are enabled yet.",
  },
  musicRooms: [],
  galleries: [],
};

const stylePrefixMeta = [
  { id: "base", label: "Base", labelKey: "gui.styles-prefix.base.label", codePrefix: "", summaryKey: "gui.styles-prefix.base.summary" },
  { id: "idle", label: "Idle", labelKey: "gui.styles-prefix.idle.label", codePrefix: "idle_", summaryKey: "gui.styles-prefix.idle.summary" },
  { id: "hover", label: "Hover", labelKey: "gui.styles-prefix.hover.label", codePrefix: "hover_", summaryKey: "gui.styles-prefix.hover.summary" },
  { id: "selected", label: "Selected", labelKey: "gui.styles-prefix.selected.label", codePrefix: "selected_", summaryKey: "gui.styles-prefix.selected.summary" },
  { id: "insensitive", label: "Insensitive", labelKey: "gui.styles-prefix.insensitive.label", codePrefix: "insensitive_", summaryKey: "gui.styles-prefix.insensitive.summary" },
  { id: "selected_idle", label: "Selected Idle", labelKey: "gui.styles-prefix.selected_idle.label", codePrefix: "selected_idle_", summaryKey: "gui.styles-prefix.selected_idle.summary" },
  { id: "selected_hover", label: "Selected Hover", labelKey: "gui.styles-prefix.selected_hover.label", codePrefix: "selected_hover_", summaryKey: "gui.styles-prefix.selected_hover.summary" },
  { id: "selected_insensitive", label: "Selected Disabled", labelKey: "gui.styles-prefix.selected_insensitive.label", codePrefix: "selected_insensitive_", summaryKey: "gui.styles-prefix.selected_insensitive.summary" },
];

const styleCategoryMeta = {
  text: { label: "Text", labelKey: "gui.styles-category.text", spotlightPanelId: "text" },
  window: { label: "Window", labelKey: "gui.styles-category.window", spotlightPanelId: "window" },
  button: { label: "Button", labelKey: "gui.styles-category.button", spotlightPanelId: "button" },
  bar: { label: "Bar", labelKey: "gui.styles-category.bar", spotlightPanelId: "bar" },
  box: { label: "Box", labelKey: "gui.styles-category.box", spotlightPanelId: "box" },
  grid: { label: "Grid", labelKey: "gui.styles-category.grid", spotlightPanelId: "grid" },
  margin: { label: "Margin", labelKey: "gui.styles-category.margin", spotlightPanelId: "margin" },
};

const stylePropertyGroups = {
  position: [
    { key: "xpos", label: "xpos", type: "position", placeholder: "e.g. 0.5, 320, absolute(24)", help: "Position value along the X axis." },
    { key: "ypos", label: "ypos", type: "position", placeholder: "e.g. 0.5, 180, absolute(12)", help: "Position value along the Y axis." },
    { key: "xalign", label: "xalign", type: "float", placeholder: "e.g. 0.0 to 1.0", help: "Sets xpos and xanchor together as a relative float." },
    { key: "yalign", label: "yalign", type: "float", placeholder: "e.g. 0.0 to 1.0", help: "Sets ypos and yanchor together as a relative float." },
    { key: "xfill", label: "xfill", type: "bool", help: "Whether the displayable fills horizontal space." },
    { key: "yfill", label: "yfill", type: "bool", help: "Whether the displayable fills vertical space." },
    { key: "xminimum", label: "xminimum", type: "int", placeholder: "e.g. 320", help: "Minimum width in pixels." },
    { key: "yminimum", label: "yminimum", type: "int", placeholder: "e.g. 96", help: "Minimum height in pixels." },
  ],
  text: [
    { key: "color", label: "color", type: "color", placeholder: "#ffffff", help: "Primary text color." },
    { key: "font", label: "font", type: "string", placeholder: "e.g. gui/fonts/display.ttf", help: "Font file or font name." },
    { key: "size", label: "size", type: "int", placeholder: "e.g. 36", help: "Text size in pixels." },
    { key: "outlines", label: "outlines", type: "tuple", placeholder: 'e.g. [(1, "#000000", 0, 0)]', help: "List of outline tuples." },
    { key: "line_spacing", label: "line_spacing", type: "int", placeholder: "e.g. 8", help: "Additional spacing between lines." },
    { key: "layout", label: "layout", type: "string", placeholder: 'e.g. "tex" or "subtitle"', help: "Text layout strategy." },
    { key: "slow_cps", label: "slow_cps", type: "int", placeholder: "e.g. 32", help: "Characters per second for slow text." },
    { key: "textshader", label: "textshader", type: "string", placeholder: 'e.g. "wave:10"', help: "Apply a text shader by default for this style." },
  ],
  window: [
    { key: "background", label: "background", type: "displayable", placeholder: 'e.g. "#1f2430" or Frame("gui/frame.png", 16, 16)', help: "Window background displayable." },
    { key: "foreground", label: "foreground", type: "displayable", placeholder: 'e.g. Frame("gui/overlay.png", 16, 16)', help: "Foreground displayable drawn above children." },
    { key: "padding", label: "padding", type: "tuple", placeholder: "e.g. (24, 18) or (24, 18, 24, 18)", help: "Inner padding tuple for the window." },
    { key: "xfill", label: "xfill", type: "bool", help: "Whether the window stretches horizontally." },
    { key: "yfill", label: "yfill", type: "bool", help: "Whether the window stretches vertically." },
    { key: "size_group", label: "size_group", type: "string", placeholder: "e.g. choice_buttons", help: "Keep windows with the same group at matching size." },
  ],
  button: [
    { key: "background", label: "background", type: "displayable", placeholder: 'e.g. "#243142" or "gui/button_idle.png"', help: "Background displayable for button states." },
    { key: "child", label: "child", type: "displayable", placeholder: 'e.g. Text("Start", style="menu_button_text")', help: "Explicit child displayable that replaces button content." },
    { key: "hover_sound", label: "hover_sound", type: "string", placeholder: "e.g. audio/ui/hover.ogg", help: "Audio path when the button is hovered." },
    { key: "activate_sound", label: "activate_sound", type: "string", placeholder: "e.g. audio/ui/click.ogg", help: "Audio path when the button is activated." },
    { key: "focus_mask", label: "focus_mask", type: "displayable", placeholder: 'e.g. True or "gui/button_mask.png"', help: "Focus mask used for irregular interactive areas." },
    { key: "keyboard_focus", label: "keyboard_focus", type: "bool", help: "Whether the button can receive keyboard focus." },
    { key: "mouse", label: "mouse", type: "string", placeholder: "e.g. menu", help: "Mouse cursor style used when focused." },
  ],
  bar: [
    { key: "bar_vertical", label: "bar_vertical", type: "bool", help: "Switch the bar to a vertical orientation." },
    { key: "bar_invert", label: "bar_invert", type: "bool", help: "Invert the fill direction." },
    { key: "left_gutter", label: "left_gutter", type: "int", placeholder: "e.g. 8", help: "Left gutter in pixels." },
    { key: "right_gutter", label: "right_gutter", type: "int", placeholder: "e.g. 8", help: "Right gutter in pixels." },
    { key: "base_bar", label: "base_bar", type: "displayable", placeholder: 'e.g. "#1a1d24" or "gui/bar_base.png"', help: "Base bar displayable." },
    { key: "thumb", label: "thumb", type: "displayable", placeholder: 'e.g. "gui/bar_thumb.png"', help: "Thumb displayable shown on draggable bars." },
    { key: "thumb_offset", label: "thumb_offset", type: "tuple", placeholder: "e.g. 6 or (6, 0)", help: "Thumb offset from the bar track." },
  ],
  box: [
    { key: "spacing", label: "spacing", type: "int", placeholder: "e.g. 16", help: "Default spacing between children." },
    { key: "first_spacing", label: "first_spacing", type: "int", placeholder: "e.g. 24", help: "Override spacing between the first and second child." },
    { key: "box_wrap", label: "box_wrap", type: "bool", help: "Wrap children across rows or columns." },
    { key: "box_wrap_spacing", label: "box_wrap_spacing", type: "int", placeholder: "e.g. 12", help: "Spacing between wrapped rows or columns." },
    { key: "box_reverse", label: "box_reverse", type: "bool", help: "Reverse the child order." },
    { key: "box_align", label: "box_align", type: "float", placeholder: "e.g. 0.5", help: "Align children within the extra space." },
    { key: "box_justify", label: "box_justify", type: "string", placeholder: 'e.g. "all", "first", or True', help: "Distribute children across available space." },
  ],
  grid: [
    { key: "spacing", label: "spacing", type: "int", placeholder: "e.g. 18", help: "Default spacing between grid cells." },
    { key: "xspacing", label: "xspacing", type: "int", placeholder: "e.g. 24", help: "Horizontal grid spacing." },
    { key: "yspacing", label: "yspacing", type: "int", placeholder: "e.g. 12", help: "Vertical grid spacing." },
  ],
  margin: [
    { key: "margin", label: "margin", type: "tuple", placeholder: "e.g. (16, 12) or (16, 12, 16, 12)", help: "Outer margin tuple." },
    { key: "xmargin", label: "xmargin", type: "int", placeholder: "e.g. 24", help: "Horizontal margin." },
    { key: "ymargin", label: "ymargin", type: "int", placeholder: "e.g. 18", help: "Vertical margin." },
    { key: "left_margin", label: "left_margin", type: "int", placeholder: "e.g. 12", help: "Left margin in pixels." },
    { key: "right_margin", label: "right_margin", type: "int", placeholder: "e.g. 12", help: "Right margin in pixels." },
    { key: "top_margin", label: "top_margin", type: "int", placeholder: "e.g. 10", help: "Top margin in pixels." },
    { key: "bottom_margin", label: "bottom_margin", type: "int", placeholder: "e.g. 10", help: "Bottom margin in pixels." },
  ],
};

const stylePropertyRegistry = Object.values(stylePropertyGroups).reduce((registry, properties) => {
  properties.forEach((property) => {
    registry[property.key] = property;
  });
  return registry;
}, {});

const stylePropertyOrder = Object.values(stylePropertyGroups)
  .flat()
  .reduce((order, property, index) => {
    order[property.key] = index;
    return order;
  }, {});

const screenNodeMeta = {
  text: { label: "Text", supportsChildren: false, fields: { text: true } },
  label: { label: "Label", supportsChildren: false, fields: { text: true } },
  textbutton: { label: "TextButton", supportsChildren: false, fields: { text: true, action: true } },
  button: { label: "Button", supportsChildren: true, fields: { text: true, action: true } },
  imagebutton: { label: "ImageButton", supportsChildren: false, fields: { displayable: true, hoverDisplayable: true, action: true } },
  frame: { label: "Frame", supportsChildren: true, fields: {} },
  window: { label: "Window", supportsChildren: true, fields: {} },
  vbox: { label: "VBox", supportsChildren: true, fields: {} },
  hbox: { label: "HBox", supportsChildren: true, fields: {} },
  fixed: { label: "Fixed", supportsChildren: true, fields: {} },
  grid: { label: "Grid", supportsChildren: true, fields: { grid: true } },
  null: { label: "Null", supportsChildren: false, fields: {} },
  bar: { label: "Bar", supportsChildren: false, fields: { value: true } },
  vbar: { label: "VBar", supportsChildren: false, fields: { value: true } },
  input: { label: "Input", supportsChildren: false, fields: { value: true, inputSettings: true } },
  viewport: { label: "Viewport", supportsChildren: true, fields: {} },
  vpgrid: { label: "VPGrid", supportsChildren: true, fields: { grid: true } },
  side: { label: "Side", supportsChildren: true, fields: { side: true } },
  add: { label: "Add", supportsChildren: false, fields: { displayable: true } },
  if: { label: "If", supportsChildren: true, fields: { condition: true } },
  showif: { label: "ShowIf", supportsChildren: true, fields: { condition: true } },
  for: { label: "For", supportsChildren: true, fields: { variable: true, iterable: true } },
  use: { label: "Use", supportsChildren: true, fields: { targetScreen: true, targetArgs: true } },
  default: { label: "Default", supportsChildren: false, fields: { defaultPair: true } },
  on: { label: "On", supportsChildren: true, fields: { event: true } },
  timer: { label: "Timer", supportsChildren: false, fields: { delay: true, repeats: true, action: true } },
  key: { label: "Key", supportsChildren: false, fields: { key: true, action: true } },
  transform: { label: "Transform", supportsChildren: true, fields: { transform: true } },
  transclude: { label: "Transclude", supportsChildren: false, fields: {} },
  raw: { label: "Raw", supportsChildren: true, fields: { text: true } },
};

const screenNodeTypeOrder = [
  "text",
  "label",
  "textbutton",
  "button",
  "imagebutton",
  "frame",
  "window",
  "vbox",
  "hbox",
  "fixed",
  "grid",
  "null",
  "bar",
  "vbar",
  "input",
  "viewport",
  "vpgrid",
  "side",
  "add",
  "if",
  "showif",
  "for",
  "use",
  "default",
  "on",
  "timer",
  "key",
  "transform",
  "transclude",
  "raw",
];

const screenActionMeta = [
  { id: "none", label: "No Action", placeholder: "" },
  { id: "raw", label: "Raw Expression", placeholder: '[SetVariable("page", 2), Return()]' },
  { id: "AchievementSync", label: "achievement.Sync()", placeholder: "" },
  { id: "ShowMenu", label: "ShowMenu(screen)", placeholder: '"preferences"' },
  { id: "Return", label: "Return(value)", placeholder: "" },
  { id: "Jump", label: "Jump(label)", placeholder: '"start"' },
  { id: "Call", label: "Call(label)", placeholder: '"inventory"' },
  { id: "Start", label: "Start()", placeholder: "" },
  { id: "Quit", label: "Quit(confirm=False)", placeholder: "confirm=False" },
  { id: "SetVariable", label: "SetVariable(name, value)", placeholder: '"flag", True' },
  { id: "ToggleVariable", label: "ToggleVariable(name)", placeholder: '"show_advanced"' },
  { id: "Preference", label: "Preference(name, value)", placeholder: '"display", "fullscreen"' },
  { id: "gui.SetPreference", label: "gui.SetPreference(name, value)", placeholder: '"size", 24' },
  { id: "gui.TogglePreference", label: "gui.TogglePreference(name, a, b)", placeholder: '"font", "OpenDyslexic-Regular.otf", "DejaVuSans.ttf"' },
  { id: "GuiRebuild", label: "Function(gui.rebuild)", placeholder: "" },
  { id: "FileAction", label: "FileAction(slot)", placeholder: "1" },
  { id: "FileSave", label: "FileSave(slot)", placeholder: "slot" },
  { id: "FileLoad", label: "FileLoad(slot)", placeholder: "slot" },
  { id: "FileDelete", label: "FileDelete(slot)", placeholder: "slot, confirm=True" },
  { id: "FilePage", label: "FilePage(page)", placeholder: '"auto" or 3' },
  { id: "FilePageNext", label: "FilePageNext(...)", placeholder: "" },
  { id: "FilePagePrevious", label: "FilePagePrevious(...)", placeholder: "" },
  { id: "QuickSave", label: "QuickSave(...)", placeholder: "" },
  { id: "QuickLoad", label: "QuickLoad(...)", placeholder: "" },
  { id: "Play", label: "Play(channel, file)", placeholder: '"music", "audio/bgm.ogg"' },
  { id: "Stop", label: "Stop(channel)", placeholder: '"music"' },
  { id: "Function", label: "Function(callable, ...)", placeholder: 'renpy.notify, "Saved"' },
];

const screenValueMeta = [
  { id: "none", label: "No Value", placeholder: "" },
  { id: "raw", label: "Raw Expression", placeholder: 'Preference("music volume")' },
  { id: "Preference", label: "Preference(name)", placeholder: '"text speed"' },
  { id: "VariableValue", label: "VariableValue(name)", placeholder: '"player_name"' },
  { id: "ScreenVariableValue", label: "ScreenVariableValue(name)", placeholder: '"current_page"' },
  { id: "LocalVariableValue", label: "LocalVariableValue(name)", placeholder: '"selected_item"' },
  { id: "FieldValue", label: "FieldValue(obj, field)", placeholder: 'persistent.settings, "seen"' },
];

const screenInputValueMeta = [
  { id: "none", label: "No InputValue", placeholder: "" },
  { id: "raw", label: "Raw Expression", placeholder: 'VariableInputValue("player_name", default=True, returnable=False)' },
  { id: "VariableInputValue", label: "VariableInputValue(variable)", placeholder: '"player_name", default=True, returnable=False' },
  { id: "ScreenVariableInputValue", label: "ScreenVariableInputValue(variable)", placeholder: '"current_page", default=True, returnable=False' },
  { id: "LocalVariableInputValue", label: "LocalVariableInputValue(variable)", placeholder: '"nickname", default=True, returnable=False' },
  { id: "FieldInputValue", label: "FieldInputValue(object, field)", placeholder: 'persistent.player, "nickname", default=True, returnable=False' },
  { id: "DictInputValue", label: "DictInputValue(dict, key)", placeholder: 'persistent.profile, "nickname", default=True, returnable=False' },
  { id: "FilePageNameInputValue", label: "FilePageNameInputValue(...)", placeholder: 'pattern="Page {}", auto="Automatic saves", quick="Quick saves", page=None, default=False' },
];

const knownScreenValueKinds = new Set(
  [...screenValueMeta, ...screenInputValueMeta].map((item) => item.id),
);

function getValueMetaForNodeType(nodeType) {
  return nodeType === "input" ? screenInputValueMeta : screenValueMeta;
}

const specialScreenTemplateMeta = [
  { id: "say", label: "say", description: "Dialogue window with side image, speaker, and body text." },
  { id: "choice", label: "choice", description: "A menu/choice list with vertically stacked buttons." },
  { id: "input", label: "input", description: "Special renpy.input() screen with prompt + input id field." },
  { id: "nvl", label: "nvl", description: "NVL text stack with a loose window layout." },
  { id: "notify", label: "notify", description: "Temporary notification popup." },
  { id: "skip_indicator", label: "skip_indicator", description: "Compact skipping status notice." },
  { id: "ctc", label: "ctc", description: "Click-to-continue marker." },
  { id: "main_menu", label: "main_menu", description: "Main menu shell with the usual buttons." },
  { id: "navigation", label: "navigation", description: "Reusable navigation list for menu screens." },
  { id: "save", label: "save", description: "Save screen with a slot grid." },
  { id: "load", label: "load", description: "Load screen with a slot grid." },
  { id: "preferences", label: "preferences", description: "Preference screen with display and volume controls." },
  { id: "confirm", label: "confirm", description: "Confirmation dialog with yes/no buttons." },
];

const pythonUiKindMeta = {
  action: {
    label: "Action Class",
    nameLabel: "Class Name",
    namePlaceholder: "e.g. ToggleCodexAction",
    parametersLabel: "Constructor Args",
    parametersPlaceholder: "e.g. flag_name, enabled_value=True",
    info: "Create a reusable Action subclass for buttons, selected states, sensitivity checks, and tooltips. Use the generated class from a screen node's Raw Action expression.",
  },
  barvalue: {
    label: "BarValue Class",
    nameLabel: "Class Name",
    namePlaceholder: "e.g. VolumeBarValue",
    parametersLabel: "Constructor Args",
    parametersPlaceholder: "e.g. channel=\"music\"",
    info: "Create a reusable BarValue subclass for bars, sliders, and other value-driven widgets. Use the generated class from a bar or vbar node's Raw Value expression.",
  },
  inputvalue: {
    label: "InputValue Class",
    nameLabel: "Class Name",
    namePlaceholder: "e.g. PlayerNameInputValue",
    parametersLabel: "Constructor Args",
    parametersPlaceholder: "e.g. field_name=\"player_name\"",
    info: "Create a reusable InputValue subclass for input widgets. The generated class still inherits Enable / Disable / Toggle from InputValue.",
  },
  displayable: {
    label: "Displayable Class",
    nameLabel: "Class Name",
    namePlaceholder: "e.g. PulsingPortraitDisplayable",
    parametersLabel: "Constructor Args",
    parametersPlaceholder: "e.g. child=None, **kwargs",
    info: "Create a reusable renpy.Displayable subclass with low-level render(), event(), and redraw hooks. Use it from add / show expression when screen language nodes are not enough.",
  },
  statement: {
    label: "Custom Statement",
    nameLabel: "Helper Prefix",
    namePlaceholder: "e.g. codex_statement",
    parametersLabel: "Statement Keyword",
    parametersPlaceholder: "e.g. codexsay",
    info: "Create a python early renpy.register_statement() template with parser, execute, lint, predict, and optional block hooks. Use this for creator-defined script syntax rather than normal screen nodes.",
  },
  restart_helper: {
    label: "restart_interaction Helper",
    nameLabel: "Function Name",
    namePlaceholder: "e.g. set_overlay_mode",
    parametersLabel: "Function Args",
    parametersPlaceholder: "e.g. value",
    info: "Build a helper that updates a variable and immediately calls renpy.restart_interaction(). This is useful when Python-side screen state needs an immediate refresh.",
  },
  define_screen: {
    label: "define_screen Helper",
    nameLabel: "Builder Function Name",
    namePlaceholder: "e.g. build_python_overlay",
    parametersLabel: "Function Args",
    parametersPlaceholder: "e.g. message=\"Hello\"",
    info: "Build a Python-defined screen function and register it through renpy.define_screen(). This is intentionally low-level and best reserved for advanced screen behavior.",
  },
};

const autoManagedScreenNames = new Set(specialScreenTemplateMeta.map((template) => template.id));

function isAutoManagedScreenName(screenName) {
  return autoManagedScreenNames.has(`${screenName || ""}`.trim());
}

let uniqueIdCounter = 0;

function createId(prefix) {
  uniqueIdCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uniqueIdCounter}`;
}

function buildTemplateNode(type, patch = {}, children = []) {
  return normalizeGuiScreenNode({ type, ...patch, children }, 0);
}

function buildTemplateScreen(definition) {
  return normalizeGuiScreen(definition, 0);
}

function createFileSlotButtonTemplate(actionKind) {
  return buildTemplateNode("button", { title: "Slot Button", actionKind, actionArgs: "slot", style: "file_slot_button" }, [
    buildTemplateNode("add", {
      title: "Slot Screenshot",
      displayable: 'FileScreenshot(slot, empty=Null(width=320, height=180))',
      style: "file_slot_screenshot",
    }),
    buildTemplateNode("vbox", { title: "Slot Copy", style: "file_slot_copy" }, [
      buildTemplateNode("text", {
        title: "Slot Name",
        text: 'FileSaveName(slot, empty=_("Empty Slot"))',
        style: "file_slot_name",
      }),
      buildTemplateNode("text", {
        title: "Slot Meta",
        text: '_("Saved") if FileLoadable(slot) else _("Empty")',
        style: "file_slot_meta",
      }),
    ]),
  ]);
}

function createFilePageControlsTemplate() {
  return buildTemplateNode("hbox", { title: "Page Controls", style: "file_page_controls" }, [
    buildTemplateNode("textbutton", {
      title: "Previous Page",
      text: '_("<")',
      actionKind: "FilePagePrevious",
      style: "file_page_button",
    }),
    buildTemplateNode("if", { title: "Auto Page Toggle", condition: "config.has_autosave" }, [
      buildTemplateNode("textbutton", {
        title: "Auto Page",
        text: '_("A")',
        actionKind: "FilePage",
        actionArgs: '"auto"',
        style: "file_page_button",
      }),
    ]),
    buildTemplateNode("if", { title: "Quick Page Toggle", condition: "config.has_quicksave" }, [
      buildTemplateNode("textbutton", {
        title: "Quick Page",
        text: '_("Q")',
        actionKind: "FilePage",
        actionArgs: '"quick"',
        style: "file_page_button",
      }),
    ]),
    buildTemplateNode("for", { title: "Numbered Pages", variableName: "page", iterableExpression: "range(1, 6)" }, [
      buildTemplateNode("textbutton", {
        title: "Page Button",
        text: "str(page)",
        actionKind: "FilePage",
        actionArgs: "page",
        style: "file_page_button",
      }),
    ]),
    buildTemplateNode("textbutton", {
      title: "Next Page",
      text: '_(">")',
      actionKind: "FilePageNext",
      style: "file_page_button",
    }),
  ]);
}

function createFileScreenTemplate({
  name,
  titleText,
  notes,
  slotActionKind,
  footerActionKind,
  footerLabel,
}) {
  return buildTemplateScreen({
    id: createId("screen"),
    name,
    tag: "menu",
    modal: true,
    zorder: "100",
    notes,
    nodes: [
      buildTemplateNode("default", {
        title: "Page Name InputValue",
        defaultName: "page_name_value",
        defaultValue: 'FilePageNameInputValue(pattern=_("Page {}"), auto=_("Automatic saves"), quick=_("Quick saves"))',
      }),
      buildTemplateNode("vbox", { title: `${name === "save" ? "Save" : "Load"} Layout`, style: "file_screen_vbox" }, [
        buildTemplateNode("text", { title: "Screen Title", text: titleText, style: "file_screen_title" }),
        buildTemplateNode("text", {
          title: "Screen Subtitle",
          text: name === "save"
            ? '_("Choose a slot to save your progress.")'
            : '_("Choose a slot to load your progress.")',
          style: "file_screen_subtitle",
        }),
        createFilePageControlsTemplate(),
        buildTemplateNode("input", {
          title: "Page Name Input",
          style: "file_page_name_input",
          valueKind: "raw",
          valueRaw: "page_name_value",
          inputLength: "24",
        }),
        buildTemplateNode("grid", { title: "File Slots", gridColumns: "2", gridRows: "3", style: "file_slot_grid" }, [
          buildTemplateNode("for", { title: "Slot Loop", variableName: "slot", iterableExpression: "range(1, 7)" }, [
            createFileSlotButtonTemplate(slotActionKind),
          ]),
        ]),
        buildTemplateNode("if", { title: "Quick Action Toggle", condition: "config.has_quicksave" }, [
          buildTemplateNode("textbutton", {
            title: "Quick Action",
            text: footerLabel,
            actionKind: footerActionKind,
            style: "file_quick_action_button",
          }),
        ]),
      ]),
    ],
  });
}

function createScreenTemplate(templateId) {
  switch (templateId) {
    case "say":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "say",
        tag: "say",
        modal: false,
        notes: "Speaker/namebox plus dialogue body and SideImage() support.",
        nodes: [
          buildTemplateNode("window", { title: "Dialogue Window", style: "say_window" }, [
            buildTemplateNode("hbox", { title: "Dialogue Row", style: "say_hbox" }, [
              buildTemplateNode("add", { title: "Side Image", displayable: "SideImage()", style: "say_side_image" }),
              buildTemplateNode("vbox", { title: "Dialogue Stack", style: "say_vbox" }, [
                buildTemplateNode("text", { title: "Who", text: "who", style: "say_label" }),
                buildTemplateNode("text", { title: "What", text: "what", style: "say_dialogue" }),
              ]),
            ]),
          ]),
        ],
      });
    case "choice":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "choice",
        notes: "A simple choice list for the choice screen.",
        nodes: [
          buildTemplateNode("window", { title: "Choice Window", style: "choice_window" }, [
            buildTemplateNode("vbox", { title: "Choices", style: "choice_vbox" }, [
              buildTemplateNode("text", { title: "Prompt", text: "_(\"Choose:\")", style: "choice_prompt" }),
              buildTemplateNode("textbutton", { title: "Choice A", text: "_(\"Choice A\")", style: "choice_button", actionKind: "Return", actionArgs: '"choice_a"' }),
              buildTemplateNode("textbutton", { title: "Choice B", text: "_(\"Choice B\")", style: "choice_button", actionKind: "Return", actionArgs: '"choice_b"' }),
            ]),
          ]),
        ],
      });
    case "input":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "input",
        parameters: "prompt",
        notes: "Special screen used by renpy.input(). Keep one input node with id \"input\".",
        nodes: [
          buildTemplateNode("window", { title: "Input Window", style: "input_window" }, [
            buildTemplateNode("vbox", { title: "Input Layout", style: "input_vbox" }, [
              buildTemplateNode("text", { title: "Prompt", text: "prompt", style: "input_prompt" }),
              buildTemplateNode("input", { title: "Input Field", style: "input_field", nodeId: "input" }),
            ]),
          ]),
        ],
      });
    case "nvl":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "nvl",
        tag: "nvl",
        notes: "NVL mode stack.",
        nodes: [
          buildTemplateNode("window", { title: "NVL Window", style: "nvl_window" }, [
            buildTemplateNode("vbox", { title: "NVL Stack", style: "nvl_vbox" }, [
              buildTemplateNode("text", { title: "Entry 1", text: "entry.who", style: "nvl_label" }),
              buildTemplateNode("text", { title: "Entry 1 Body", text: "entry.what", style: "nvl_dialogue" }),
            ]),
          ]),
        ],
      });
    case "notify":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "notify",
        notes: "Floating notification popup.",
        nodes: [
          buildTemplateNode("frame", { title: "Notify Frame", style: "notify_frame" }, [
            buildTemplateNode("text", { title: "Notify Text", text: "message", style: "notify_text" }),
          ]),
        ],
      });
    case "skip_indicator":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "skip_indicator",
        notes: "Small skip notice.",
        nodes: [
          buildTemplateNode("frame", { title: "Skip Frame", style: "skip_indicator_frame" }, [
            buildTemplateNode("text", { title: "Skip Text", text: "_(\"Skipping\")", style: "skip_indicator_text" }),
          ]),
        ],
      });
    case "ctc":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "ctc",
        notes: "Click-to-continue marker.",
        nodes: [
          buildTemplateNode("add", { title: "CTC Image", displayable: '"gui/ctc.png"', style: "ctc_displayable" }),
        ],
      });
    case "navigation":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "navigation",
        tag: "menu",
        modal: false,
        notes: "Reusable menu navigation list.",
        nodes: [
          buildTemplateNode("vbox", { title: "Navigation Buttons", style: "navigation_vbox" }, [
            buildTemplateNode("textbutton", { title: "History", text: "_(\"History\")", actionKind: "ShowMenu", actionArgs: '"history"', style: "navigation_button" }),
            buildTemplateNode("textbutton", { title: "Save", text: "_(\"Save\")", actionKind: "ShowMenu", actionArgs: '"save"', style: "navigation_button" }),
            buildTemplateNode("textbutton", { title: "Load", text: "_(\"Load\")", actionKind: "ShowMenu", actionArgs: '"load"', style: "navigation_button" }),
            buildTemplateNode("textbutton", { title: "Preferences", text: "_(\"Preferences\")", actionKind: "ShowMenu", actionArgs: '"preferences"', style: "navigation_button" }),
          ]),
        ],
      });
    case "main_menu":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "main_menu",
        tag: "menu",
        modal: true,
        zorder: "100",
        notes: "Main menu shell.",
        nodes: [
          buildTemplateNode("frame", { title: "Main Menu Frame", style: "main_menu_frame" }, [
            buildTemplateNode("vbox", { title: "Main Menu Buttons", style: "main_menu_vbox" }, [
              buildTemplateNode("text", { title: "Game Title", text: "_(\"Game Title\")", style: "main_menu_title" }),
              buildTemplateNode("textbutton", { title: "Start", text: "_(\"Start\")", actionKind: "Start", style: "main_menu_button" }),
              buildTemplateNode("textbutton", { title: "Load", text: "_(\"Load Game\")", actionKind: "ShowMenu", actionArgs: '"load"', style: "main_menu_button" }),
              buildTemplateNode("textbutton", { title: "Preferences", text: "_(\"Preferences\")", actionKind: "ShowMenu", actionArgs: '"preferences"', style: "main_menu_button" }),
              buildTemplateNode("textbutton", { title: "Quit", text: "_(\"Quit\")", actionKind: "Quit", actionArgs: "confirm=False", style: "main_menu_button" }),
            ]),
          ]),
        ],
      });
    case "save":
      return createFileScreenTemplate({
        name: "save",
        titleText: '_("Save Game")',
        notes: "Save screen with page controls, slot previews, and quick-save support.",
        slotActionKind: "FileSave",
        footerActionKind: "QuickSave",
        footerLabel: '_("Quick Save")',
      });
    case "load":
      return createFileScreenTemplate({
        name: "load",
        titleText: '_("Load Game")',
        notes: "Load screen with page controls, slot previews, and quick-load support.",
        slotActionKind: "FileLoad",
        footerActionKind: "QuickLoad",
        footerLabel: '_("Quick Load")',
      });
    case "preferences":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "preferences",
        tag: "menu",
        modal: true,
        zorder: "100",
        notes: "Preference screen with Preference actions and GUI preference controls.",
        nodes: [
          buildTemplateNode("vbox", { title: "Preferences Layout", style: "preferences_vbox" }, [
            buildTemplateNode("text", { title: "Preferences Title", text: "_(\"Preferences\")", style: "preferences_title" }),
            buildTemplateNode("hbox", { title: "Display Mode", style: "preferences_row" }, [
              buildTemplateNode("textbutton", { title: "Window", text: "_(\"Window\")", actionKind: "Preference", actionArgs: '"display", "window"', style: "preferences_button" }),
              buildTemplateNode("textbutton", { title: "Fullscreen", text: "_(\"Fullscreen\")", actionKind: "Preference", actionArgs: '"display", "fullscreen"', style: "preferences_button" }),
            ]),
            buildTemplateNode("vbox", { title: "GUI Font Options", style: "preferences_group" }, [
              buildTemplateNode("text", { title: "GUI Font Label", text: '_("GUI Font")', style: "preferences_group_label" }),
              buildTemplateNode("textbutton", {
                title: "OpenDyslexic Toggle",
                text: '_("OpenDyslexic")',
                actionKind: "gui.TogglePreference",
                actionArgs: '"font", "OpenDyslexic-Regular.otf", "DejaVuSans.ttf"',
                style: "preferences_button",
              }),
            ]),
            buildTemplateNode("vbox", { title: "GUI Text Size", style: "preferences_group" }, [
              buildTemplateNode("text", { title: "GUI Size Label", text: '_("GUI Text Size")', style: "preferences_group_label" }),
              buildTemplateNode("hbox", { title: "Size Buttons", style: "preferences_row" }, [
                buildTemplateNode("textbutton", { title: "Small", text: '_("Small")', actionKind: "gui.SetPreference", actionArgs: '"size", 20', style: "preferences_button" }),
                buildTemplateNode("textbutton", { title: "Medium", text: '_("Medium")', actionKind: "gui.SetPreference", actionArgs: '"size", 22', style: "preferences_button" }),
                buildTemplateNode("textbutton", { title: "Large", text: '_("Big")', actionKind: "gui.SetPreference", actionArgs: '"size", 24', style: "preferences_button" }),
              ]),
            ]),
            buildTemplateNode("bar", { title: "Text Speed", style: "preferences_bar", valueKind: "Preference", valueArgs: '"text speed"' }),
            buildTemplateNode("bar", { title: "Music Volume", style: "preferences_bar", valueKind: "Preference", valueArgs: '"music volume"' }),
            buildTemplateNode("bar", { title: "Sound Volume", style: "preferences_bar", valueKind: "Preference", valueArgs: '"sound volume"' }),
            buildTemplateNode("bar", { title: "Voice Volume", style: "preferences_bar", valueKind: "Preference", valueArgs: '"voice volume"' }),
          ]),
        ],
      });
    case "confirm":
      return buildTemplateScreen({
        id: createId("screen"),
        name: "confirm",
        tag: "menu",
        modal: true,
        notes: "Confirmation dialog screen.",
        nodes: [
          buildTemplateNode("frame", { title: "Confirm Frame", style: "confirm_frame" }, [
            buildTemplateNode("vbox", { title: "Confirm Layout", style: "confirm_vbox" }, [
              buildTemplateNode("text", { title: "Confirm Prompt", text: "message", style: "confirm_prompt" }),
              buildTemplateNode("hbox", { title: "Confirm Actions", style: "confirm_hbox" }, [
                buildTemplateNode("textbutton", { title: "Yes", text: "_(\"Yes\")", actionKind: "Return", actionArgs: "True", style: "confirm_button" }),
                buildTemplateNode("textbutton", { title: "No", text: "_(\"No\")", actionKind: "Return", actionArgs: "False", style: "confirm_button" }),
              ]),
            ]),
          ]),
        ],
      });
    default:
      return buildTemplateScreen({
        id: createId("screen"),
        name: templateId || "screen_template",
        notes: "Generic screen template.",
        nodes: [
          buildTemplateNode("vbox", { title: "Root VBox", style: "screen_root_vbox" }, [
            buildTemplateNode("text", { title: "Heading", text: "_(\"Heading\")", style: "screen_heading" }),
          ]),
        ],
      });
  }
}

let projectState = ensureProjectState(loadProjectState());
let activeSectionId = "guiStudioSection";
let guiHealthState = {
  loading: false,
  data: null,
  error: "",
  lastUpdatedAt: 0,
};
let guiHealthRefreshTimer = null;
let guiProjectSyncMeta = {
  level: hasBridge ? "warn" : "bad",
  key: hasBridge ? "sync.project_json.initial_wait_gui" : "sync.bridge.disconnected",
  vars: {},
};
let activeStyleId = projectState.gui.styles[0]?.id ?? null;
let activeStylePrefixId = "base";
let activeScreenId = projectState.gui.screens[0]?.id ?? null;
let activeScreenNodeId = getFirstNodeId(projectState.gui.screens[0]?.nodes ?? []);
let activeConfigEntryKey = getAllConfigEntries(projectState.gui)[0]?.key ?? null;
let activePythonUiId = projectState.gui.pythonUiHelpers[0]?.id ?? null;
let activeCursorId = projectState.gui.cursors[0]?.id ?? null;
let activeShaderId = projectState.gui.textShaders[0]?.id ?? null;
let activeMusicRoomId = projectState.gui.musicRooms[0]?.id ?? null;
let activeGalleryId = projectState.gui.galleries[0]?.id ?? null;

function loadProjectState() {
  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return { gui: structuredClone(defaultGuiState) };
    }

    return JSON.parse(raw);
  } catch (error) {
    console.error(error);
    return { gui: structuredClone(defaultGuiState) };
  }
}

function getBridgeEndpoint(path) {
  const baseUrl = bridgeUrl.endsWith("/") ? bridgeUrl : `${bridgeUrl}/`;
  const url = new URL(path, baseUrl);
  url.searchParams.set("token", bridgeToken);
  return url.toString();
}

async function callBridge(path, payload = null) {
  if (!hasBridge) {
    throw new Error("Launcher bridge is not connected.");
  }

  const options = payload
    ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
    : { method: "GET" };
  const response = await fetch(getBridgeEndpoint(path), options);
  const text = await response.text();
  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Launcher bridge returned invalid JSON: ${error.message}`);
    }
  }

  if (!response.ok || data.ok === false) {
    throw new Error(data.error || `Launcher bridge request failed with HTTP ${response.status}.`);
  }

  return data;
}

function getStoredGuiSectionId() {
  const raw = window.localStorage.getItem(guiSectionStorageKey) || "";
  if (["quickThemeSection", "visualCanvasSection", "screenBuilderSection"].includes(raw)) {
    return "guiStudioSection";
  }
  return guiSectionLabelById[raw] ? raw : "";
}

function getGuiSectionLabel(sectionId) {
  const key = guiSectionLabelById[sectionId];
  return key ? t(key) : t("gui.heading");
}

function getMainSectionLabel(sectionId) {
  const key = mainSectionLabelById[sectionId];
  return key ? t(key) : t("index.visual_project.heading");
}

function storeGuiSectionId(sectionId) {
  if (guiSectionLabelById[sectionId]) {
    window.localStorage.setItem(guiSectionStorageKey, sectionId);
  }
}

function isGuiNavNoteDismissed() {
  return window.localStorage.getItem(guiNavNoteDismissedKey) === "true";
}

function syncGuiNavNoteVisibility() {
  if (!guiNavNoteEl) {
    return;
  }

  guiNavNoteEl.classList.toggle("hidden", isGuiNavNoteDismissed());
}

function renderLocaleOptions(selectEl) {
  if (!selectEl) {
    return;
  }

  const locales = [
    { value: "en", label: t("ui.language.english") },
    { value: "zh-CN", label: t("ui.language.zhCN") },
    { value: "zh-TW", label: t("ui.language.zhTW") },
    { value: "ja", label: t("ui.language.ja") },
  ];

  selectEl.innerHTML = locales.map((locale) => (
    `<option value="${escapeHtml(locale.value)}">${escapeHtml(locale.label)}</option>`
  )).join("");
}

function syncLocaleControl() {
  if (guiLocaleSelect) {
    renderLocaleOptions(guiLocaleSelect);
    guiLocaleSelect.value = i18n.getLocale();
  }
}

function applyCurrentLocale() {
  i18n.applyTranslations(document);
  syncLocaleControl();
}

function formatTimestamp(timestamp) {
  if (!timestamp) {
    return t("common.not_written_yet");
  }

  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch (error) {
    return new Date(timestamp).toLocaleString();
  }
}

function setGuiProjectSyncMeta(level, key, vars = {}) {
  guiProjectSyncMeta = { level, key, vars };
}

function getGuiProjectSyncText() {
  if (guiProjectSyncMeta.key) {
    return t(guiProjectSyncMeta.key, guiProjectSyncMeta.vars || {});
  }

  return "";
}

async function refreshGuiHealth() {
  if (!hasBridge) {
    guiHealthState = {
      loading: false,
      data: null,
      error: "",
      lastUpdatedAt: Date.now(),
    };
    renderTopbar();
    return;
  }

  guiHealthState.loading = true;
  renderTopbar();

  try {
    const response = await callBridge("health", { state: projectState });
    guiHealthState = {
      loading: false,
      data: response.health || null,
      error: "",
      lastUpdatedAt: Date.now(),
    };
  } catch (error) {
    console.error(error);
    guiHealthState = {
      loading: false,
      data: guiHealthState.data,
      error: error.message,
      lastUpdatedAt: Date.now(),
    };
  }

  renderTopbar();
}

function queueGuiHealthRefresh({ immediate = false } = {}) {
  window.clearTimeout(guiHealthRefreshTimer);

  if (immediate) {
    void refreshGuiHealth();
    return;
  }

  guiHealthRefreshTimer = window.setTimeout(() => {
    void refreshGuiHealth();
  }, 500);
}

let bridgeSaveTimer = null;

function queueBridgeProjectSave() {
  if (!hasBridge) {
    return;
  }

  window.clearTimeout(bridgeSaveTimer);
  setGuiProjectSyncMeta("warn", "sync.gui.manual_save");
  bridgeSaveTimer = window.setTimeout(async () => {
    try {
      await callBridge("state", { state: projectState });
      setGuiProjectSyncMeta("good", "sync.gui.good");
      queueGuiHealthRefresh();
    } catch (error) {
      console.error(error);
      setGuiProjectSyncMeta("bad", "sync.project_json.failed", { message: error.message });
      setStatus(t("sync.project_json.failed", { message: error.message }));
    }
  }, 350);
}

function resetActiveSelectionsFromProject() {
  activeStyleId = projectState.gui.styles[0]?.id ?? null;
  activeStylePrefixId = "base";
  activeScreenId = projectState.gui.screens[0]?.id ?? null;
  activeScreenNodeId = getFirstNodeId(projectState.gui.screens[0]?.nodes ?? []);
  activeConfigEntryKey = getAllConfigEntries(projectState.gui)[0]?.key ?? null;
  activePythonUiId = projectState.gui.pythonUiHelpers[0]?.id ?? null;
  activeCursorId = projectState.gui.cursors[0]?.id ?? null;
  activeShaderId = projectState.gui.textShaders[0]?.id ?? null;
  activeMusicRoomId = projectState.gui.musicRooms[0]?.id ?? null;
  activeGalleryId = projectState.gui.galleries[0]?.id ?? null;
}

async function hydrateProjectStateFromBridge() {
  if (!hasBridge) {
    queueGuiHealthRefresh({ immediate: true });
    return;
  }

  try {
    const response = await callBridge("state");

    if (response.exists && response.state) {
      projectState = ensureProjectState(response.state);
      window.localStorage.setItem(storageKey, JSON.stringify(projectState, null, 2));
      resetActiveSelectionsFromProject();
      render();
      setGuiProjectSyncMeta("good", "sync.project_json.loaded");
      setStatus(t("gui.status.loaded"));
    } else if (response.importedState) {
      projectState = ensureProjectState(response.importedState);
      window.localStorage.setItem(storageKey, JSON.stringify(projectState, null, 2));
      resetActiveSelectionsFromProject();
      render();
      await callBridge("state", { state: projectState });
      setGuiProjectSyncMeta("good", "sync.project_json.imported");

      const importSources = Array.isArray(response.importSummary?.sourcePaths) && response.importSummary.sourcePaths.length
        ? response.importSummary.sourcePaths
        : [`${response.importSummary?.sourcePath || "game/options.rpy"}`.trim()].filter(Boolean);
      const importedCounts = [
        response.importSummary?.styleCount || 0,
        response.importSummary?.screenCount || 0,
        response.importSummary?.configCount || 0,
        response.importSummary?.guiVariableCount || 0,
        response.importSummary?.guiPreferenceCount || 0,
        response.importSummary?.preferenceCount || 0,
        response.importSummary?.storeCount || 0,
        response.importSummary?.definitionCount || 0,
      ];
      const importedTotal = importedCounts.reduce((sum, count) => sum + count, 0);
      setStatus(t("gui.status.imported", {
        sources: importSources.join(" + "),
        suffix: importedTotal
          ? t("gui.status.imported_count_suffix", { count: importedTotal })
          : t("gui.status.imported_suffix"),
      }));
    } else {
      await callBridge("state", { state: projectState });
      setGuiProjectSyncMeta("good", "sync.project_json.created");
      setStatus(t("gui.status.created"));
    }
  } catch (error) {
    console.error(error);
    setGuiProjectSyncMeta("bad", "gui.status.bridge_unavailable", { message: error.message });
    setStatus(t("gui.status.bridge_unavailable", { message: error.message }));
  } finally {
    queueGuiHealthRefresh({ immediate: true });
  }
}

function ensureProjectState(rawState) {
  const normalizedState = rawState && typeof rawState === "object" && !Array.isArray(rawState)
    ? { ...rawState }
    : {};

  normalizedState.gui = normalizeGuiState(normalizedState.gui);
  return normalizedState;
}

function normalizeGuiState(rawGui) {
  if (!rawGui || typeof rawGui !== "object" || Array.isArray(rawGui)) {
    return structuredClone(defaultGuiState);
  }

  return {
    styles: Array.isArray(rawGui.styles)
      ? rawGui.styles.map((style, index) => normalizeGuiStyle(style, index))
      : [],
    screens: Array.isArray(rawGui.screens)
      ? rawGui.screens.map((screen, index) => normalizeGuiScreen(screen, index))
      : [],
    config: Array.isArray(rawGui.config)
      ? rawGui.config.map((entry, index) => normalizeGuiConfigEntry(entry, index, "config"))
      : [],
    guiVariables: Array.isArray(rawGui.guiVariables)
      ? rawGui.guiVariables.map((entry, index) => normalizeGuiConfigEntry(entry, index, "guiVariables"))
      : [],
    guiPreferences: Array.isArray(rawGui.guiPreferences)
      ? rawGui.guiPreferences.map((entry, index) => normalizeGuiConfigEntry(entry, index, "guiPreferences"))
      : [],
    preferences: Array.isArray(rawGui.preferences)
      ? rawGui.preferences.map((entry, index) => normalizeGuiConfigEntry(entry, index, "preferences"))
      : [],
    store: Array.isArray(rawGui.store)
      ? rawGui.store.map((entry, index) => normalizeGuiConfigEntry(entry, index, "store"))
      : [],
    pythonUiHelpers: Array.isArray(rawGui.pythonUiHelpers)
      ? rawGui.pythonUiHelpers.map((entry, index) => normalizeGuiPythonUiEntry(entry, index))
      : [],
    cursors: Array.isArray(rawGui.cursors)
      ? rawGui.cursors.map((entry, index) => normalizeGuiCursorEntry(entry, index))
      : [],
    textShaders: Array.isArray(rawGui.textShaders)
      ? rawGui.textShaders.map((entry, index) => normalizeGuiShaderEntry(entry, index))
      : [],
    replayMenu: normalizeGuiReplayMenu(rawGui.replayMenu),
    musicRooms: Array.isArray(rawGui.musicRooms)
      ? rawGui.musicRooms.map((entry, index) => normalizeGuiMusicRoom(entry, index))
      : [],
    galleries: Array.isArray(rawGui.galleries)
      ? rawGui.galleries.map((entry, index) => normalizeGuiGallery(entry, index))
      : [],
    visualMeta: rawGui.visualMeta && typeof rawGui.visualMeta === "object" && !Array.isArray(rawGui.visualMeta)
      ? rawGui.visualMeta
      : {},
  };
}

function normalizeGuiStyle(style, index) {
  return {
    id: style?.id || `gui_style_${index + 1}`,
    name: `${style?.name || ""}`.trim() || `gui_style_${index + 1}`,
    parent: `${style?.parent || ""}`.trim(),
    variant: `${style?.variant || ""}`.trim(),
    category: Object.prototype.hasOwnProperty.call(styleCategoryMeta, style?.category) ? style.category : "text",
    propertiesExpression: `${style?.propertiesExpression || ""}`.trim(),
    properties: Array.isArray(style?.properties)
      ? style.properties
        .map((property, propertyIndex) => normalizeGuiStyleProperty(property, propertyIndex))
        .filter((property) => property.key)
      : [],
  };
}

function normalizeGuiStyleProperty(property, index) {
  const definition = stylePropertyRegistry[property?.key] || {};
  const validPrefixIds = new Set(stylePrefixMeta.map((prefix) => prefix.id));
  const supportedTypes = new Set(["color", "bool", "int", "float", "position", "tuple", "displayable", "string"]);
  const type = supportedTypes.has(property?.type) ? property.type : (definition.type || "string");
  let value = "";

  if (type === "bool") {
    if (property?.value === true || property?.value === "true" || property?.value === "True") {
      value = "true";
    } else if (property?.value === false || property?.value === "false" || property?.value === "False") {
      value = "false";
    }
  } else {
    value = `${property?.value ?? ""}`.trim();
  }

  return {
    id: property?.id || `gui_style_property_${Date.now()}_${index}`,
    key: `${property?.key || ""}`.trim(),
    prefix: validPrefixIds.has(property?.prefix) ? property.prefix : "base",
    type,
    value,
  };
}

function normalizeGuiScreen(screen, index) {
  return {
    id: screen?.id || `gui_screen_${index + 1}`,
    name: `${screen?.name || ""}`.trim() || `screen_${index + 1}`,
    parameters: `${screen?.parameters || ""}`.trim(),
    tag: `${screen?.tag || ""}`.trim(),
    modal: screen?.modal === true || screen?.modal === "true",
    zorder: `${screen?.zorder ?? ""}`.trim(),
    variant: `${screen?.variant || ""}`.trim(),
    headStatements: `${screen?.headStatements || ""}`.trim(),
    notes: `${screen?.notes || ""}`.trim(),
    nodes: Array.isArray(screen?.nodes)
      ? screen.nodes.map((node, nodeIndex) => normalizeGuiScreenNode(node, nodeIndex))
      : [],
  };
}

function normalizeGuiScreenNode(node, index) {
  const validType = Object.prototype.hasOwnProperty.call(screenNodeMeta, node?.type) ? node.type : "text";
  const normalizedChildren = Array.isArray(node?.children)
    ? node.children.map((child, childIndex) => normalizeGuiScreenNode(child, childIndex))
    : [];

  return {
    id: node?.id || createId("screen_node"),
    type: validType,
    title: `${node?.title || ""}`.trim() || `${screenNodeMeta[validType].label} ${index + 1}`,
    style: `${node?.style || ""}`.trim(),
    nodeId: `${node?.nodeId || node?.idProperty || ""}`.trim(),
    propertiesExpression: `${node?.propertiesExpression || ""}`.trim(),
    text: `${node?.text || ""}`.trim(),
    displayable: `${node?.displayable || ""}`.trim(),
    hoverDisplayable: `${node?.hoverDisplayable || ""}`.trim(),
    actionKind: screenActionMeta.some((item) => item.id === node?.actionKind) ? node.actionKind : "none",
    actionArgs: `${node?.actionArgs || ""}`.trim(),
    actionRaw: `${node?.actionRaw || ""}`.trim(),
    valueKind: knownScreenValueKinds.has(node?.valueKind) ? node.valueKind : "none",
    valueArgs: `${node?.valueArgs || ""}`.trim(),
    valueRaw: `${node?.valueRaw || ""}`.trim(),
    inputDefaultText: `${node?.inputDefaultText ?? ""}`,
    inputAllow: `${node?.inputAllow ?? ""}`,
    inputExclude: `${node?.inputExclude ?? ""}`,
    inputLength: `${node?.inputLength ?? ""}`.trim(),
    inputPixelWidth: `${node?.inputPixelWidth ?? ""}`.trim(),
    inputMask: `${node?.inputMask ?? ""}`,
    inputCopyPaste: node?.inputCopyPaste !== false && node?.inputCopyPaste !== "false",
    condition: `${node?.condition || ""}`.trim(),
    variableName: `${node?.variableName || ""}`.trim(),
    iterableExpression: `${node?.iterableExpression || ""}`.trim(),
    targetScreen: `${node?.targetScreen || ""}`.trim(),
    targetArguments: `${node?.targetArguments || ""}`.trim(),
    eventName: `${node?.eventName || ""}`.trim(),
    delay: `${node?.delay || ""}`.trim(),
    repeats: node?.repeats === true || node?.repeats === "true",
    keyName: `${node?.keyName || ""}`.trim(),
    defaultName: `${node?.defaultName || ""}`.trim(),
    defaultValue: `${node?.defaultValue || ""}`.trim(),
    transformName: `${node?.transformName || ""}`.trim(),
    gridColumns: `${node?.gridColumns || ""}`.trim(),
    gridRows: `${node?.gridRows || ""}`.trim(),
    sidePositions: `${node?.sidePositions || ""}`.trim(),
    children: normalizedChildren,
  };
}

function normalizeGuiConfigEntry(entry, index, scope) {
  return {
    id: entry?.id || `${scope}_entry_${index + 1}`,
    scope,
    name: `${entry?.name || ""}`.trim() || `${scope}_entry_${index + 1}`,
    storePath: `${entry?.storePath || ""}`.trim(),
    value: `${entry?.value || ""}`.trim(),
    description: `${entry?.description || ""}`.trim(),
  };
}

function normalizeGuiPythonUiEntry(entry, index) {
  const validKind = Object.prototype.hasOwnProperty.call(pythonUiKindMeta, entry?.kind) ? entry.kind : "action";
  const validStatementBlockModes = new Set(["false", "true", "possible", "script", "script-possible", "atl", "atl-possible"]);
  const statementBlockValue = `${entry?.statementBlock || ""}`.trim().toLowerCase();
  const fallbackNameByKind = {
    action: `CustomAction${index + 1}`,
    barvalue: `CustomBarValue${index + 1}`,
    inputvalue: `CustomInputValue${index + 1}`,
    displayable: `CustomDisplayable${index + 1}`,
    statement: `custom_statement_${index + 1}`,
    restart_helper: `refresh_screen_${index + 1}`,
    define_screen: `build_python_screen_${index + 1}`,
  };

  return {
    id: entry?.id || createId("python_ui"),
    kind: validKind,
    name: `${entry?.name || ""}`.trim() || fallbackNameByKind[validKind],
    parameters: `${entry?.parameters || ""}`.trim(),
    usage: `${entry?.usage || ""}`.trim(),
    notes: `${entry?.notes || ""}`.trim(),
    actionCallBody: `${entry?.actionCallBody || ""}`.trim(),
    actionSensitive: `${entry?.actionSensitive || ""}`.trim(),
    actionSelected: `${entry?.actionSelected || ""}`.trim(),
    actionTooltip: `${entry?.actionTooltip || ""}`.trim(),
    actionAlt: `${entry?.actionAlt || ""}`.trim(),
    actionPeriodicBody: `${entry?.actionPeriodicBody || ""}`.trim(),
    barAdjustment: `${entry?.barAdjustment || ""}`.trim(),
    barStyle: `${entry?.barStyle || ""}`.trim(),
    barTooltip: `${entry?.barTooltip || ""}`.trim(),
    barAlt: `${entry?.barAlt || ""}`.trim(),
    barReplacesBody: `${entry?.barReplacesBody || ""}`.trim(),
    barPeriodicBody: `${entry?.barPeriodicBody || ""}`.trim(),
    inputDefault: entry?.inputDefault === false || entry?.inputDefault === "false" ? "false" : "true",
    inputEditable: entry?.inputEditable === false || entry?.inputEditable === "false" ? "false" : "true",
    inputReturnable: entry?.inputReturnable === true || entry?.inputReturnable === "true" ? "true" : "false",
    inputGetText: `${entry?.inputGetText || ""}`.trim(),
    inputSetTextBody: `${entry?.inputSetTextBody || ""}`.trim(),
    inputEnterBody: `${entry?.inputEnterBody || ""}`.trim(),
    displayableInitBody: `${entry?.displayableInitBody || ""}`.trim(),
    displayableRenderBody: `${entry?.displayableRenderBody || ""}`.trim(),
    displayableEventBody: `${entry?.displayableEventBody || ""}`.trim(),
    displayablePerInteractBody: `${entry?.displayablePerInteractBody || ""}`.trim(),
    displayableVisitBody: `${entry?.displayableVisitBody || ""}`.trim(),
    displayablePlaceBody: `${entry?.displayablePlaceBody || ""}`.trim(),
    statementBlock: validStatementBlockModes.has(statementBlockValue) ? statementBlockValue : "false",
    statementInit: entry?.statementInit === true || entry?.statementInit === "true" ? "true" : "false",
    statementTranslatable: entry?.statementTranslatable === true || entry?.statementTranslatable === "true" ? "true" : "false",
    statementPredictAll: entry?.statementPredictAll === false || entry?.statementPredictAll === "false" ? "false" : "true",
    statementInitPriority: `${entry?.statementInitPriority ?? ""}`.trim(),
    statementParseBody: `${entry?.statementParseBody || ""}`.trim(),
    statementExecuteBody: `${entry?.statementExecuteBody || ""}`.trim(),
    statementLintBody: `${entry?.statementLintBody || ""}`.trim(),
    statementPredictBody: `${entry?.statementPredictBody || ""}`.trim(),
    statementNextBody: `${entry?.statementNextBody || ""}`.trim(),
    statementExecuteInitBody: `${entry?.statementExecuteInitBody || ""}`.trim(),
    statementLabel: `${entry?.statementLabel || ""}`.trim(),
    statementWarp: `${entry?.statementWarp || ""}`.trim(),
    statementPostLabel: `${entry?.statementPostLabel || ""}`.trim(),
    statementPostExecuteBody: `${entry?.statementPostExecuteBody || ""}`.trim(),
    statementTranslationStringsBody: `${entry?.statementTranslationStringsBody || ""}`.trim(),
    statementExecuteDefaultBody: `${entry?.statementExecuteDefaultBody || ""}`.trim(),
    restartTarget: `${entry?.restartTarget || ""}`.trim(),
    restartValue: `${entry?.restartValue || ""}`.trim(),
    restartBody: `${entry?.restartBody || ""}`.trim(),
    defineScreenName: `${entry?.defineScreenName || ""}`.trim() || (validKind === "define_screen" ? `python_screen_${index + 1}` : ""),
    defineModal: entry?.defineModal === true || entry?.defineModal === "true" ? "true" : "false",
    defineZorder: `${entry?.defineZorder ?? ""}`.trim(),
    defineTag: `${entry?.defineTag || ""}`.trim(),
    defineVariant: `${entry?.defineVariant || ""}`.trim(),
    defineBody: `${entry?.defineBody || ""}`.trim(),
  };
}

function normalizeGuiCursorEntry(entry, index) {
  const validKind = ["hardware", "displayable", "usage"].includes(entry?.kind) ? entry.kind : "hardware";
  return {
    id: entry?.id || `cursor_entry_${index + 1}`,
    kind: validKind,
    name: `${entry?.name || ""}`.trim() || `${validKind}_cursor_${index + 1}`,
    styleTarget: `${entry?.styleTarget || ""}`.trim(),
    targetCursor: `${entry?.targetCursor || ""}`.trim(),
    image: `${entry?.image || ""}`.trim(),
    hotspotX: `${entry?.hotspotX ?? ""}`.trim(),
    hotspotY: `${entry?.hotspotY ?? ""}`.trim(),
    framesExpression: `${entry?.framesExpression || ""}`.trim(),
    note: `${entry?.note || ""}`.trim(),
  };
}

function normalizeGuiShaderEntry(entry, index) {
  const validMode = ["default", "style", "callback", "custom"].includes(entry?.mode) ? entry.mode : "default";
  return {
    id: entry?.id || `textshader_entry_${index + 1}`,
    mode: validMode,
    name: `${entry?.name || ""}`.trim() || `${validMode}_shader_${index + 1}`,
    shaderSpec: `${entry?.shaderSpec || ""}`.trim(),
    targetName: `${entry?.targetName || ""}`.trim(),
    callbackKey: `${entry?.callbackKey || ""}`.trim(),
    callbackFunction: `${entry?.callbackFunction || ""}`.trim(),
    customShaders: `${entry?.customShaders || ""}`.trim(),
    includeDefault: entry?.includeDefault !== false && entry?.includeDefault !== "false",
    redraw: `${entry?.redraw || ""}`.trim(),
  };
}

function normalizeGuiReplayMenu(entry) {
  const defaults = defaultGuiState.replayMenu;
  return {
    screenName: `${entry?.screenName || ""}`.trim() || defaults.screenName,
    menuLabel: `${entry?.menuLabel || ""}`.trim() || defaults.menuLabel,
    title: `${entry?.title || ""}`.trim() || defaults.title,
    returnAction: `${entry?.returnAction || ""}`.trim() || defaults.returnAction,
    tagMenu: entry?.tagMenu !== false && entry?.tagMenu !== "false",
    emptyText: `${entry?.emptyText || ""}`.trim() || defaults.emptyText,
  };
}

function normalizeGuiMusicRoomTrack(entry, index) {
  return {
    id: entry?.id || createId("music_room_track"),
    title: `${entry?.title || ""}`.trim() || `Track ${index + 1}`,
    audioDefinitionId: `${entry?.audioDefinitionId || ""}`.trim(),
    filename: `${entry?.filename || ""}`.trim(),
    alwaysUnlocked: entry?.alwaysUnlocked === true || entry?.alwaysUnlocked === "true",
    actionExpression: `${entry?.actionExpression || ""}`.trim(),
  };
}

function normalizeGuiMusicRoom(entry, index) {
  const nextIndex = index + 1;
  const instanceName = `${entry?.instanceName || ""}`.trim() || `music_room_${nextIndex}`;
  const rawTracks = Array.isArray(entry?.tracks) ? entry.tracks : [];
  const singleTrack = entry?.singleTrack === true || entry?.singleTrack === "true";
  const shuffle = singleTrack
    ? false
    : (entry?.shuffle === true || entry?.shuffle === "true");

  return {
    id: entry?.id || createId("music_room"),
    name: `${entry?.name || ""}`.trim() || `Music Room ${nextIndex}`,
    instanceName,
    screenName: `${entry?.screenName || ""}`.trim() || `${instanceName}_screen`,
    menuLabel: `${entry?.menuLabel || ""}`.trim() || `Music Room ${nextIndex}`,
    channel: `${entry?.channel || ""}`.trim() || "music",
    fadeout: `${entry?.fadeout ?? ""}`.trim(),
    fadein: `${entry?.fadein ?? ""}`.trim(),
    stopAction: `${entry?.stopAction || entry?.restoreAction || ""}`.trim(),
    loop: entry?.loop !== false && entry?.loop !== "false",
    singleTrack,
    shuffle,
    showVolumeSlider: entry?.showVolumeSlider === true || entry?.showVolumeSlider === "true",
    autoPlay: entry?.autoPlay === true || entry?.autoPlay === "true",
    tracks: rawTracks.map((track, trackIndex) => normalizeGuiMusicRoomTrack(track, trackIndex)),
  };
}

function normalizeGuiGalleryButton(entry, index) {
  return {
    id: entry?.id || createId("gallery_button"),
    name: `${entry?.name || ""}`.trim() || `gallery_button_${index + 1}`,
    unlockedThumb: `${entry?.unlockedThumb || ""}`.trim(),
    lockedThumb: `${entry?.lockedThumb || ""}`.trim(),
    autoUnlock: entry?.autoUnlock !== false && entry?.autoUnlock !== "false",
    conditions: `${entry?.conditions || ""}`,
    imageLines: `${entry?.imageLines || ""}`,
    transformExpression: `${entry?.transformExpression || entry?.transform || ""}`.trim(),
    hoverBorder: `${entry?.hoverBorder || ""}`.trim(),
    idleBorder: `${entry?.idleBorder || ""}`.trim(),
  };
}

function normalizeGuiGallery(entry, index) {
  const nextIndex = index + 1;
  const instanceName = `${entry?.instanceName || ""}`.trim() || `gallery_${nextIndex}`;
  const rawButtons = Array.isArray(entry?.buttons) ? entry.buttons : [];

  return {
    id: entry?.id || createId("gallery"),
    name: `${entry?.name || ""}`.trim() || `Gallery ${nextIndex}`,
    instanceName,
    screenName: `${entry?.screenName || ""}`.trim() || `${instanceName}_screen`,
    menuLabel: `${entry?.menuLabel || ""}`.trim() || `Gallery ${nextIndex}`,
    background: `${entry?.background || ""}`.trim(),
    columns: `${entry?.columns || ""}`.trim() || "3",
    transition: `${entry?.transition || ""}`.trim(),
    slideshowDelay: `${entry?.slideshowDelay || ""}`.trim(),
    tagMenu: entry?.tagMenu === true || entry?.tagMenu === "true",
    navigation: entry?.navigation === true || entry?.navigation === "true",
    spanButtons: entry?.spanButtons === true || entry?.spanButtons === "true",
    unlockedAdvance: entry?.unlockedAdvance === true || entry?.unlockedAdvance === "true",
    lockedButton: `${entry?.lockedButton || ""}`.trim(),
    hoverBorder: `${entry?.hoverBorder || ""}`.trim(),
    idleBorder: `${entry?.idleBorder || ""}`.trim(),
    buttons: rawButtons.map((button, buttonIndex) => normalizeGuiGalleryButton(button, buttonIndex)),
  };
}

function getAllConfigEntries(guiState = projectState.gui) {
  return [
    ...guiState.config.map((entry) => ({ scope: "config", entry, key: `config:${entry.id}` })),
    ...guiState.guiVariables.map((entry) => ({ scope: "guiVariables", entry, key: `guiVariables:${entry.id}` })),
    ...guiState.guiPreferences.map((entry) => ({ scope: "guiPreferences", entry, key: `guiPreferences:${entry.id}` })),
    ...guiState.preferences.map((entry) => ({ scope: "preferences", entry, key: `preferences:${entry.id}` })),
    ...guiState.store.map((entry) => ({ scope: "store", entry, key: `store:${entry.id}` })),
  ];
}

const configScopeMeta = {
  config: {
    label: "Config",
    nameLabel: "Name",
    namePlaceholder: "e.g. default_textshader",
    auxLabel: "Store Path",
    auxPlaceholder: "Optional, e.g. persistent or my_store",
    auxVisible: false,
    valueLabel: "Value",
    valuePlaceholder: 'e.g. "wave:10", True, 0.25, {"idle": [("gui/cursor.png", 4, 4)]}',
    info: "Emit a project-level `define config.*` statement.",
  },
  guiVariables: {
    label: "GUI Variable",
    nameLabel: "GUI Variable",
    namePlaceholder: "e.g. accent_color or text_size",
    auxLabel: "Store Path",
    auxPlaceholder: "Not used for define gui.* entries",
    auxVisible: false,
    valueLabel: "Value",
    valuePlaceholder: 'e.g. "#cc6600", 22, Borders(4, 4, 4, 4)',
    info: "Emit a direct `define gui.*` statement from gui.rpy-style variables.",
  },
  guiPreferences: {
    label: "GUI Preference",
    nameLabel: "GUI Variable",
    namePlaceholder: "e.g. text_font or text_size",
    auxLabel: "Preference Key",
    auxPlaceholder: 'e.g. "font" or "size"',
    auxVisible: true,
    valueLabel: "Default Value",
    valuePlaceholder: 'e.g. "DejaVuSans.ttf" or 22',
    info: "Emit `define gui.<variable> = gui.preference(<key>, <default>)` so screens can later use gui.SetPreference / gui.TogglePreference.",
  },
  preferences: {
    label: "Preference Default",
    nameLabel: "Preference Name",
    namePlaceholder: "e.g. fullscreen",
    auxLabel: "Store Path",
    auxPlaceholder: "Optional, e.g. persistent or my_store",
    auxVisible: false,
    valueLabel: "Value",
    valuePlaceholder: "e.g. True or 1.0",
    info: "Emit a `default preferences.*` statement.",
  },
  store: {
    label: "Store Default",
    nameLabel: "Variable Name",
    namePlaceholder: "e.g. current_theme",
    auxLabel: "Store Path",
    auxPlaceholder: "Optional, e.g. persistent or my_store",
    auxVisible: true,
    valueLabel: "Default Value",
    valuePlaceholder: "e.g. None or []",
    info: "Emit a `default` statement in the selected store namespace.",
  },
};

function getConfigScopeMeta(scope) {
  return configScopeMeta[scope] || configScopeMeta.config;
}

function getConfigScopeTranslation(scope, field) {
  const key = `gui.config-scope.${scope}.${field}`;
  const translated = t(key);

  if (translated !== key) {
    return translated;
  }

  const meta = getConfigScopeMeta(scope);
  const fallbackByField = {
    label: meta.label,
    nameLabel: meta.nameLabel,
    namePlaceholder: meta.namePlaceholder,
    auxLabel: meta.auxLabel,
    auxPlaceholder: meta.auxPlaceholder,
    valueLabel: meta.valueLabel,
    valuePlaceholder: meta.valuePlaceholder,
    info: meta.info,
  };
  return fallbackByField[field] || "";
}

function getConfigScopeLabel(scope) {
  return getConfigScopeTranslation(scope, "label");
}

function getGuiPreferenceName(entry) {
  return `${entry?.storePath || entry?.name || ""}`.trim();
}

function getDefinedGuiPreferenceNames() {
  return new Set(
    (projectState.gui.guiPreferences || [])
      .map((entry) => getGuiPreferenceName(entry))
      .filter(Boolean),
  );
}

function parseLeadingArgumentName(argumentList) {
  const trimmed = `${argumentList || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  const quotedMatch = trimmed.match(/^(['"])(.*?)\1/);

  if (quotedMatch) {
    return quotedMatch[2].trim();
  }

  const bareMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)/);
  return bareMatch ? bareMatch[1].trim() : "";
}

function getFirstNodeId(nodes) {
  if (!Array.isArray(nodes) || !nodes.length) {
    return null;
  }

  return nodes[0]?.id || null;
}

function createBlankGuiStyle() {
  let nextIndex = projectState.gui.styles.length + 1;
  const existingIds = new Set(projectState.gui.styles.map((style) => style.id));

  while (existingIds.has(`gui_style_${nextIndex}`)) {
    nextIndex += 1;
  }

  return normalizeGuiStyle({
    id: `gui_style_${nextIndex}`,
    name: `gui_style_${nextIndex}`,
    parent: "default",
    variant: "",
    category: "text",
    propertiesExpression: "",
    properties: [],
  }, nextIndex - 1);
}

function createBlankGuiScreen() {
  let nextIndex = projectState.gui.screens.length + 1;
  const existingNames = new Set(projectState.gui.screens.map((screen) => screen.name));

  while (existingNames.has(`screen_${nextIndex}`)) {
    nextIndex += 1;
  }

  return normalizeGuiScreen({
    id: createId("screen"),
    name: `screen_${nextIndex}`,
    parameters: "",
    tag: "",
    modal: false,
    zorder: "",
    variant: "",
    headStatements: "",
    notes: "",
    nodes: [],
  }, nextIndex - 1);
}

function createBlankScreenNode(type = "text") {
  const validType = Object.prototype.hasOwnProperty.call(screenNodeMeta, type) ? type : "text";
  const label = screenNodeMeta[validType].label;
  return normalizeGuiScreenNode({
    id: createId("screen_node"),
    type: validType,
    title: label,
    text: validType === "text"
      ? "_(\"Text\")"
      : (validType === "label"
        ? "_(\"Label\")"
        : (validType === "raw"
          ? "$ value = None"
          : "")),
    inputCopyPaste: true,
  }, 0);
}

function createBlankConfigEntry(scope = "config") {
  const baseArray = projectState.gui[scope] || [];
  const nextIndex = baseArray.length + 1;

  if (scope === "guiVariables") {
    return normalizeGuiConfigEntry({
      id: createId(`${scope}_entry`),
      name: `gui_var_${nextIndex}`,
      value: "None",
      description: "",
    }, nextIndex - 1, scope);
  }

  if (scope === "guiPreferences") {
    return normalizeGuiConfigEntry({
      id: createId(`${scope}_entry`),
      name: `gui_pref_${nextIndex}`,
      storePath: `pref_${nextIndex}`,
      value: "None",
      description: "",
    }, nextIndex - 1, scope);
  }

  return normalizeGuiConfigEntry({
    id: createId(`${scope}_entry`),
    name: `${scope}_entry_${nextIndex}`,
    value: "",
    description: "",
  }, nextIndex - 1, scope);
}

function createBlankPythonUiEntry(kind = "action") {
  const baseArray = projectState.gui.pythonUiHelpers || [];
  const nextIndex = baseArray.length + 1;

  const presets = {
    action: {
      kind,
      name: `CustomAction${nextIndex}`,
      parameters: "flag_name",
      actionSensitive: "True",
      actionSelected: "False",
      actionTooltip: "None",
      actionAlt: "_(\"Activate action\")",
    },
    barvalue: {
      kind,
      name: `CustomBarValue${nextIndex}`,
      parameters: "channel=\"music\"",
      barAdjustment: "ui.adjustment(range=100, value=0)",
      barStyle: "(\"bar\", \"vbar\")",
      barTooltip: "None",
      barAlt: "_(\"Bar value\")",
    },
    inputvalue: {
      kind,
      name: `CustomInputValue${nextIndex}`,
      parameters: "field_name=\"player_name\"",
      inputDefault: "true",
      inputEditable: "true",
      inputReturnable: "false",
      inputGetText: "store.player_name or \"\"",
      inputSetTextBody: "store.player_name = s",
    },
    displayable: {
      kind,
      name: `CustomDisplayable${nextIndex}`,
      parameters: "child=None, **kwargs",
    },
    statement: {
      kind,
      name: `custom_statement_${nextIndex}`,
      parameters: `codexstmt_${nextIndex}`,
      statementBlock: "false",
      statementInit: "false",
      statementTranslatable: "false",
      statementPredictAll: "true",
    },
    restart_helper: {
      kind,
      name: `refresh_screen_${nextIndex}`,
      parameters: "value",
      restartTarget: "store.python_screen_flag",
      restartValue: "value",
    },
    define_screen: {
      kind,
      name: `build_python_screen_${nextIndex}`,
      parameters: "",
      defineScreenName: `python_screen_${nextIndex}`,
      defineModal: "false",
      defineZorder: "0",
      defineBody: "ui.window(style=\"say_window\")\nui.text(\"Python-defined screen placeholder\")",
    },
  };

  return normalizeGuiPythonUiEntry({
    id: createId("python_ui"),
    usage: "",
    notes: "",
    ...presets[kind],
  }, nextIndex - 1);
}

function createBlankCursorEntry(kind = "hardware") {
  const nextIndex = projectState.gui.cursors.length + 1;
  return normalizeGuiCursorEntry({
    id: createId("cursor_entry"),
    kind,
    name: `${kind}_cursor_${nextIndex}`,
    image: "",
    hotspotX: "",
    hotspotY: "",
    framesExpression: "",
    styleTarget: "",
    targetCursor: "",
    note: "",
  }, nextIndex - 1);
}

function createBlankShaderEntry(mode = "default") {
  const nextIndex = projectState.gui.textShaders.length + 1;
  return normalizeGuiShaderEntry({
    id: createId("textshader_entry"),
    mode,
    name: `${mode}_shader_${nextIndex}`,
    shaderSpec: "",
    targetName: "",
    callbackKey: "",
    callbackFunction: "",
    customShaders: "",
    includeDefault: true,
    redraw: "",
  }, nextIndex - 1);
}

function createBlankMusicRoom() {
  const nextIndex = projectState.gui.musicRooms.length + 1;
  return normalizeGuiMusicRoom({
    id: createId("music_room"),
    name: `Music Room ${nextIndex}`,
    instanceName: `music_room_${nextIndex}`,
    screenName: `music_room_${nextIndex}_screen`,
    menuLabel: `Music Room ${nextIndex}`,
    channel: "music",
    fadeout: "1.0",
    fadein: "0.0",
    stopAction: "",
    loop: true,
    singleTrack: false,
    shuffle: false,
    showVolumeSlider: true,
    autoPlay: false,
    tracks: [],
  }, nextIndex - 1);
}

function createBlankMusicRoomTrack() {
  const activeRoom = getActiveMusicRoom();
  const nextIndex = (activeRoom?.tracks.length || 0) + 1;
  return normalizeGuiMusicRoomTrack({
    id: createId("music_room_track"),
    title: `Track ${nextIndex}`,
    audioDefinitionId: "",
    filename: "",
    alwaysUnlocked: false,
    actionExpression: "",
  }, nextIndex - 1);
}

function createBlankGallery() {
  const nextIndex = projectState.gui.galleries.length + 1;
  return normalizeGuiGallery({
    id: createId("gallery"),
    name: `Gallery ${nextIndex}`,
    instanceName: `gallery_${nextIndex}`,
    screenName: `gallery_${nextIndex}_screen`,
    menuLabel: `Gallery ${nextIndex}`,
    background: "",
    columns: "3",
    transition: "",
    slideshowDelay: "",
    tagMenu: true,
    navigation: true,
    spanButtons: false,
    unlockedAdvance: false,
    lockedButton: "",
    hoverBorder: "",
    idleBorder: "",
    buttons: [],
  }, nextIndex - 1);
}

function createBlankGalleryButton() {
  const activeGallery = getActiveGallery();
  const nextIndex = (activeGallery?.buttons.length || 0) + 1;
  return normalizeGuiGalleryButton({
    id: createId("gallery_button"),
    name: `gallery_button_${nextIndex}`,
    unlockedThumb: "",
    lockedThumb: "",
    autoUnlock: true,
    conditions: "",
    imageLines: "",
    transformExpression: "",
    hoverBorder: "",
    idleBorder: "",
  }, nextIndex - 1);
}

function getActiveStyle() {
  return projectState.gui.styles.find((style) => style.id === activeStyleId) ?? null;
}

function getActiveScreen() {
  return projectState.gui.screens.find((screen) => screen.id === activeScreenId) ?? null;
}

function findNodeContextInList(nodes, nodeId, parent = null, depth = 0) {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];

    if (node.id === nodeId) {
      return {
        node,
        parent,
        siblings: nodes,
        index,
        depth,
      };
    }

    const childResult = findNodeContextInList(node.children, nodeId, node, depth + 1);

    if (childResult) {
      return childResult;
    }
  }

  return null;
}

function getActiveScreenNodeContext() {
  const activeScreen = getActiveScreen();

  if (!activeScreen || !activeScreenNodeId) {
    return null;
  }

  return findNodeContextInList(activeScreen.nodes, activeScreenNodeId, null, 0);
}

function getActiveConfigEntryContext() {
  const allEntries = getAllConfigEntries();
  return allEntries.find((item) => item.key === activeConfigEntryKey) ?? null;
}

function getActivePythonUiEntry() {
  return projectState.gui.pythonUiHelpers.find((entry) => entry.id === activePythonUiId) ?? null;
}

function getActiveCursor() {
  return projectState.gui.cursors.find((entry) => entry.id === activeCursorId) ?? null;
}

function getActiveShader() {
  return projectState.gui.textShaders.find((entry) => entry.id === activeShaderId) ?? null;
}

function getActiveMusicRoom() {
  return projectState.gui.musicRooms.find((entry) => entry.id === activeMusicRoomId) ?? null;
}

function getActiveGallery() {
  return projectState.gui.galleries.find((entry) => entry.id === activeGalleryId) ?? null;
}

function saveProjectState(message = t("gui.status.saved_local")) {
  projectState.gui = normalizeGuiState(projectState.gui);
  window.localStorage.setItem(storageKey, JSON.stringify(projectState, null, 2));
  queueBridgeProjectSave();
  queueGuiHealthRefresh();
  setStatus(message);
}

function setStatus(message) {
  const localized = i18n.translateText ? i18n.translateText(message) : message;
  if (guiStatusTextEl) {
    guiStatusTextEl.textContent = localized;
  }
  window.__guiStudioHooks?.onStatus?.(localized);
}

function escapeHtml(value) {
  return `${value ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatRenpyQuotedString(value) {
  return `"${`${value ?? ""}`
    .replaceAll("\\", "\\\\")
    .replaceAll("\"", "\\\"")
    .replaceAll("\n", "\\n")}"`;
}

function isQuotedString(value) {
  return (
    (value.startsWith("\"") && value.endsWith("\""))
    || (value.startsWith("'") && value.endsWith("'"))
  );
}

function isNumericLiteral(value) {
  return /^-?\d+(?:\.\d+)?$/.test(`${value || ""}`.trim());
}

function looksLikeRenpyExpression(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return false;
  }

  if (["True", "False", "None"].includes(trimmed)) {
    return true;
  }

  if (isNumericLiteral(trimmed)) {
    return true;
  }

  if (
    trimmed.includes("(")
    || trimmed.startsWith("[")
    || trimmed.startsWith("{")
  ) {
    return true;
  }

  return /^[A-Za-z_][A-Za-z0-9_\.]*(?:\[[^\]]+\])*$/.test(trimmed);
}

function looksLikeTextExpression(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return false;
  }

  if (isQuotedString(trimmed) || trimmed.startsWith("_(")) {
    return true;
  }

  if (trimmed.includes("(") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return true;
  }

  return /^[a-z_][A-Za-z0-9_\.]*$/.test(trimmed);
}

function isValidHexColor(value) {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value);
}

function normalizeColorForPicker(value) {
  const trimmed = `${value || ""}`.trim();

  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }

  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed;
  }

  if (/^#[0-9a-fA-F]{4}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }

  if (/^#[0-9a-fA-F]{8}$/.test(trimmed)) {
    return `#${trimmed.slice(1, 7)}`;
  }

  return "#ffffff";
}

function formatStyleStringLikeValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (isQuotedString(trimmed) || looksLikeRenpyExpression(trimmed)) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatStyleColorValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("#")) {
    return formatRenpyQuotedString(trimmed);
  }

  if (
    isQuotedString(trimmed)
    || trimmed.startsWith("(")
    || trimmed.startsWith("[")
    || trimmed.startsWith("Color(")
    || looksLikeRenpyExpression(trimmed)
  ) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatStyleDisplayableValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (
    isQuotedString(trimmed)
    || trimmed.startsWith("[")
    || trimmed.startsWith("{")
    || trimmed.includes("(")
    || looksLikeRenpyExpression(trimmed)
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("#")) {
    return formatRenpyQuotedString(trimmed);
  }

  return formatRenpyQuotedString(trimmed);
}

function formatStyleVariantValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (
    isQuotedString(trimmed)
    || trimmed.startsWith("[")
    || trimmed.startsWith("(")
    || trimmed.includes(".")
  ) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatGeneralValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (isQuotedString(trimmed) || looksLikeRenpyExpression(trimmed)) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatStringLikeValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (
    isQuotedString(trimmed)
    || trimmed.includes("(")
    || /^[A-Za-z_][A-Za-z0-9_\.]*(?:\[[^\]]+\])*$/.test(trimmed)
  ) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatStyleReference(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (isQuotedString(trimmed) || trimmed.includes(".") || trimmed.includes("(")) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function formatScreenTextValue(value) {
  const trimmed = `${value || ""}`.trim();

  if (!trimmed) {
    return formatRenpyQuotedString("");
  }

  if (looksLikeTextExpression(trimmed)) {
    return trimmed;
  }

  return formatRenpyQuotedString(trimmed);
}

function splitRawLines(value) {
  return `${value || ""}`
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function indentLine(line, indentLevel) {
  return `${"    ".repeat(indentLevel)}${line}`;
}

function formatActionExpression(kind, args, raw) {
  const trimmedArgs = `${args || ""}`.trim();
  const trimmedRaw = `${raw || ""}`.trim();

  if (kind === "raw") {
    return trimmedRaw;
  }

  if (!kind || kind === "none") {
    return "";
  }

  if (kind === "AchievementSync") {
    return "achievement.Sync()";
  }

  if (kind === "GuiRebuild") {
    return "Function(gui.rebuild)";
  }

  if (["Start"].includes(kind)) {
    return `${kind}()`;
  }

  if (kind === "Quit") {
    return trimmedArgs ? `Quit(${trimmedArgs})` : "Quit()";
  }

  if (trimmedArgs) {
    return `${kind}(${trimmedArgs})`;
  }

  return `${kind}()`;
}

function formatValueExpression(kind, args, raw) {
  const trimmedArgs = `${args || ""}`.trim();
  const trimmedRaw = `${raw || ""}`.trim();

  if (kind === "raw") {
    return trimmedRaw;
  }

  if (!kind || kind === "none") {
    return "";
  }

  if (trimmedArgs) {
    return `${kind}(${trimmedArgs})`;
  }

  return `${kind}()`;
}

function updateActiveStyle(patch) {
  const activeStyle = getActiveStyle();

  if (!activeStyle) {
    return;
  }

  Object.assign(activeStyle, patch);
  render();
  saveProjectState(t("gui.status.style_updated", { name: activeStyle.name }));
}

function updateActiveStyleProperty(key, prefix, type, rawValue) {
  const activeStyle = getActiveStyle();

  if (!activeStyle || !key) {
    return;
  }

  const nextValue = type === "bool"
    ? `${rawValue || ""}`.trim().toLowerCase()
    : `${rawValue ?? ""}`.trim();
  const existingIndex = activeStyle.properties.findIndex((property) => property.key === key && property.prefix === prefix);

  if (!nextValue) {
    if (existingIndex >= 0) {
      activeStyle.properties.splice(existingIndex, 1);
    }
    render();
    saveProjectState(t("gui.status.style_property_cleared", { property: key, name: activeStyle.name }));
    return;
  }

  const nextProperty = normalizeGuiStyleProperty({
    id: activeStyle.properties[existingIndex]?.id,
    key,
    prefix,
    type,
    value: nextValue,
  }, existingIndex >= 0 ? existingIndex : activeStyle.properties.length);

  if (existingIndex >= 0) {
    activeStyle.properties.splice(existingIndex, 1, nextProperty);
  } else {
    activeStyle.properties.push(nextProperty);
  }

  render();
  saveProjectState(t("gui.status.style_property_updated", { property: key, name: activeStyle.name }));
}

function deleteActiveStyle() {
  const activeStyle = getActiveStyle();

  if (!activeStyle) {
    return;
  }

  projectState.gui.styles = projectState.gui.styles.filter((style) => style.id !== activeStyle.id);
  activeStyleId = projectState.gui.styles[0]?.id ?? null;
  render();
  saveProjectState(t("gui.status.style_deleted", { name: activeStyle.name }));
}

function updateActiveScreen(patch) {
  const activeScreen = getActiveScreen();

  if (!activeScreen) {
    return;
  }

  Object.assign(activeScreen, patch);
  render();
  saveProjectState(t("gui.status.screen_updated", { name: activeScreen.name }));
}

function updateActiveScreenNode(patch) {
  const nodeContext = getActiveScreenNodeContext();

  if (!nodeContext?.node) {
    return;
  }

  Object.assign(nodeContext.node, patch);
  render();
  saveProjectState(t("gui.status.node_updated", { name: nodeContext.node.title }));
}

function setActiveNodeType(nextType) {
  const nodeContext = getActiveScreenNodeContext();
  const nextMeta = screenNodeMeta[nextType];

  if (!nodeContext?.node || !nextMeta) {
    return;
  }

  if (!nextMeta.supportsChildren && nodeContext.node.children.length) {
    const confirmed = window.confirm(t("gui.confirm.node_type_children", {
      type: getScreenNodeLabel(nextType),
    }));

    if (!confirmed) {
      render();
      setStatus(t("gui.status.node_type_kept"));
      return;
    }

    nodeContext.node.children = [];
  }

  nodeContext.node.type = nextType;
  nodeContext.node.title = `${nextMeta.label}`;

  if (nextType === "input") {
    nodeContext.node.text = "";
    if (!getValueMetaForNodeType("input").some((item) => item.id === nodeContext.node.valueKind)) {
      nodeContext.node.valueKind = "none";
      nodeContext.node.valueArgs = "";
      nodeContext.node.valueRaw = "";
    }

    if (typeof nodeContext.node.inputCopyPaste !== "boolean") {
      nodeContext.node.inputCopyPaste = true;
    }
  } else {
    const validValueKinds = getValueMetaForNodeType(nextType);

    if (!validValueKinds.some((item) => item.id === nodeContext.node.valueKind)) {
      nodeContext.node.valueKind = "none";
      nodeContext.node.valueArgs = "";
      nodeContext.node.valueRaw = "";
    }
  }

  render();
  saveProjectState(t("gui.status.node_type_changed", { type: getScreenNodeLabel(nextType) }));
}

function deleteActiveScreen() {
  const activeScreen = getActiveScreen();

  if (!activeScreen) {
    return;
  }

  projectState.gui.screens = projectState.gui.screens.filter((screen) => screen.id !== activeScreen.id);
  activeScreenId = projectState.gui.screens[0]?.id ?? null;
  activeScreenNodeId = getFirstNodeId(getActiveScreen()?.nodes ?? []);
  render();
  saveProjectState(t("gui.status.screen_deleted", { name: activeScreen.name }));
}

function addRootNode(type) {
  const activeScreen = getActiveScreen();

  if (!activeScreen) {
    return;
  }

  const node = createBlankScreenNode(type);
  activeScreen.nodes.push(node);
  activeScreenNodeId = node.id;
  render();
  saveProjectState(t("gui.status.node_root_added", { type: getScreenNodeLabel(node.type) }));
}

function addChildNode(type) {
  const nodeContext = getActiveScreenNodeContext();

  if (!nodeContext?.node) {
    return;
  }

  const meta = screenNodeMeta[nodeContext.node.type];

  if (!meta?.supportsChildren) {
    setStatus(t("gui.status.node_cannot_contain", {
      type: meta ? getScreenNodeLabel(nodeContext.node.type) : t("gui.screens-this-node"),
    }));
    return;
  }

  const child = createBlankScreenNode(type);
  nodeContext.node.children.push(child);
  activeScreenNodeId = child.id;
  render();
  saveProjectState(t("gui.status.node_child_added", { type: getScreenNodeLabel(child.type) }));
}

function deleteActiveScreenNode() {
  const nodeContext = getActiveScreenNodeContext();

  if (!nodeContext?.node) {
    return;
  }

  nodeContext.siblings.splice(nodeContext.index, 1);
  activeScreenNodeId = nodeContext.siblings[nodeContext.index]?.id
    || nodeContext.siblings[nodeContext.index - 1]?.id
    || nodeContext.parent?.id
    || getFirstNodeId(getActiveScreen()?.nodes ?? []);
  render();
  saveProjectState(t("gui.status.node_deleted", { name: nodeContext.node.title }));
}

function moveActiveScreenNode(direction) {
  const nodeContext = getActiveScreenNodeContext();

  if (!nodeContext?.node) {
    return;
  }

  const nextIndex = direction === "up" ? nodeContext.index - 1 : nodeContext.index + 1;

  if (nextIndex < 0 || nextIndex >= nodeContext.siblings.length) {
    return;
  }

  const [node] = nodeContext.siblings.splice(nodeContext.index, 1);
  nodeContext.siblings.splice(nextIndex, 0, node);
  activeScreenNodeId = node.id;
  render();
  saveProjectState(t("gui.status.node_moved", { name: node.title }));
}

function updateConfigEntry(patch) {
  const context = getActiveConfigEntryContext();

  if (!context?.entry) {
    return;
  }

  Object.assign(context.entry, patch);
  render();
  saveProjectState(t("gui.status.config_entry_updated", {
    scope: getConfigScopeLabel(context.scope),
    name: context.entry.name,
  }));
}

function maybeMoveConfigEntryToNewScope(nextScope) {
  const context = getActiveConfigEntryContext();

  if (!context?.entry || context.scope === nextScope) {
    return;
  }

  projectState.gui[context.scope] = projectState.gui[context.scope].filter((entry) => entry.id !== context.entry.id);
  const nextEntry = normalizeGuiConfigEntry(context.entry, projectState.gui[nextScope].length, nextScope);
  projectState.gui[nextScope].push(nextEntry);
  activeConfigEntryKey = `${nextScope}:${nextEntry.id}`;
}

function deleteActiveConfigEntry() {
  const context = getActiveConfigEntryContext();

  if (!context?.entry) {
    return;
  }

  projectState.gui[context.scope] = projectState.gui[context.scope].filter((entry) => entry.id !== context.entry.id);
  activeConfigEntryKey = getAllConfigEntries(projectState.gui)[0]?.key ?? null;
  render();
  saveProjectState(t("gui.status.config_entry_deleted", {
    scope: getConfigScopeLabel(context.scope),
    name: context.entry.name,
  }));
}

function updateActivePythonUiEntry(patch) {
  const entry = getActivePythonUiEntry();

  if (!entry) {
    return;
  }

  Object.assign(entry, patch);
  render();
  saveProjectState(t("gui.status.python_helper_updated", { name: entry.name }));
}

function deleteActivePythonUiEntry() {
  const entry = getActivePythonUiEntry();

  if (!entry) {
    return;
  }

  projectState.gui.pythonUiHelpers = projectState.gui.pythonUiHelpers.filter((item) => item.id !== entry.id);
  activePythonUiId = projectState.gui.pythonUiHelpers[0]?.id ?? null;
  render();
  saveProjectState(t("gui.status.python_helper_deleted", { name: entry.name }));
}

function updateActiveCursor(patch) {
  const activeCursor = getActiveCursor();

  if (!activeCursor) {
    return;
  }

  Object.assign(activeCursor, patch);
  render();
  saveProjectState(t("gui.status.cursor_updated", { name: activeCursor.name }));
}

function deleteActiveCursor() {
  const activeCursor = getActiveCursor();

  if (!activeCursor) {
    return;
  }

  projectState.gui.cursors = projectState.gui.cursors.filter((entry) => entry.id !== activeCursor.id);
  activeCursorId = projectState.gui.cursors[0]?.id ?? null;
  render();
  saveProjectState(t("gui.status.cursor_deleted", { name: activeCursor.name }));
}

function updateActiveShader(patch) {
  const activeShader = getActiveShader();

  if (!activeShader) {
    return;
  }

  Object.assign(activeShader, patch);
  render();
  saveProjectState(t("gui.status.shader_updated", { name: activeShader.name }));
}

function deleteActiveShader() {
  const activeShader = getActiveShader();

  if (!activeShader) {
    return;
  }

  projectState.gui.textShaders = projectState.gui.textShaders.filter((entry) => entry.id !== activeShader.id);
  activeShaderId = projectState.gui.textShaders[0]?.id ?? null;
  render();
  saveProjectState(t("gui.status.shader_deleted", { name: activeShader.name }));
}

function updateReplayMenu(patch) {
  projectState.gui.replayMenu = normalizeGuiReplayMenu({
    ...projectState.gui.replayMenu,
    ...patch,
  });
  render();
  saveProjectState(t("gui.status.replay_updated", { name: projectState.gui.replayMenu.screenName }));
}

function updateActiveMusicRoom(patch) {
  const room = getActiveMusicRoom();

  if (!room) {
    return;
  }

  const roomIndex = projectState.gui.musicRooms.findIndex((entry) => entry.id === room.id);
  const normalizedRoom = normalizeGuiMusicRoom({
    ...room,
    ...patch,
  }, roomIndex >= 0 ? roomIndex : 0);

  Object.assign(room, normalizedRoom);
  render();
  saveProjectState(t("gui.status.music_room_updated", { name: room.name }));
}

function updateMusicRoomTrack(trackId, patch) {
  const room = getActiveMusicRoom();

  if (!room) {
    return;
  }

  const trackIndex = room.tracks.findIndex((track) => track.id === trackId);

  if (trackIndex < 0) {
    return;
  }

  room.tracks.splice(trackIndex, 1, normalizeGuiMusicRoomTrack({
    ...room.tracks[trackIndex],
    ...patch,
  }, trackIndex));
  render();
  saveProjectState(t("gui.status.music_track_updated", { name: getMusicRoomTrackDisplayLabel(room.tracks[trackIndex]) }));
}

function deleteMusicRoomTrack(trackId) {
  const room = getActiveMusicRoom();

  if (!room) {
    return;
  }

  const track = room.tracks.find((entry) => entry.id === trackId);

  if (!track) {
    return;
  }

  room.tracks = room.tracks.filter((entry) => entry.id !== trackId);
  render();
  saveProjectState(t("gui.status.music_track_deleted", { name: getMusicRoomTrackDisplayLabel(track) }));
}

function deleteActiveMusicRoom() {
  const room = getActiveMusicRoom();

  if (!room) {
    return;
  }

  const roomIndex = projectState.gui.musicRooms.findIndex((entry) => entry.id === room.id);
  projectState.gui.musicRooms = projectState.gui.musicRooms.filter((entry) => entry.id !== room.id);
  activeMusicRoomId = projectState.gui.musicRooms[roomIndex]?.id
    || projectState.gui.musicRooms[roomIndex - 1]?.id
    || projectState.gui.musicRooms[0]?.id
    || null;
  render();
  saveProjectState(t("gui.status.music_room_deleted", { name: room.name }));
}

function updateActiveGallery(patch) {
  const gallery = getActiveGallery();

  if (!gallery) {
    return;
  }

  const galleryIndex = projectState.gui.galleries.findIndex((entry) => entry.id === gallery.id);
  const normalizedGallery = normalizeGuiGallery({
    ...gallery,
    ...patch,
  }, galleryIndex >= 0 ? galleryIndex : 0);

  Object.assign(gallery, normalizedGallery);
  render();
  saveProjectState(t("gui.status.gallery_updated", { name: gallery.name }));
}

function updateGalleryButton(buttonId, patch) {
  const gallery = getActiveGallery();

  if (!gallery) {
    return;
  }

  const buttonIndex = gallery.buttons.findIndex((button) => button.id === buttonId);

  if (buttonIndex < 0) {
    return;
  }

  gallery.buttons.splice(buttonIndex, 1, normalizeGuiGalleryButton({
    ...gallery.buttons[buttonIndex],
    ...patch,
  }, buttonIndex));
  render();
  saveProjectState(t("gui.status.gallery_button_updated", { name: gallery.buttons[buttonIndex].name }));
}

function deleteGalleryButton(buttonId) {
  const gallery = getActiveGallery();

  if (!gallery) {
    return;
  }

  const button = gallery.buttons.find((entry) => entry.id === buttonId);

  if (!button) {
    return;
  }

  gallery.buttons = gallery.buttons.filter((entry) => entry.id !== buttonId);
  render();
  saveProjectState(t("gui.status.gallery_button_deleted", { name: button.name }));
}

function deleteActiveGallery() {
  const gallery = getActiveGallery();

  if (!gallery) {
    return;
  }

  const galleryIndex = projectState.gui.galleries.findIndex((entry) => entry.id === gallery.id);
  projectState.gui.galleries = projectState.gui.galleries.filter((entry) => entry.id !== gallery.id);
  activeGalleryId = projectState.gui.galleries[galleryIndex]?.id
    || projectState.gui.galleries[galleryIndex - 1]?.id
    || projectState.gui.galleries[0]?.id
    || null;
  render();
  saveProjectState(t("gui.status.gallery_deleted", { name: gallery.name }));
}

function getStyleProperty(style, key, prefix = activeStylePrefixId) {
  return style?.properties.find((property) => property.key === key && property.prefix === prefix) ?? null;
}

function getStylePropertyValue(style, key, prefix = activeStylePrefixId) {
  return getStyleProperty(style, key, prefix)?.value ?? "";
}

function formatGuiStylePropertyValue(property) {
  if (!property?.value) {
    return "";
  }

  if (property.type === "color") {
    return formatStyleColorValue(property.value);
  }

  if (property.type === "bool") {
    return property.value === "false" ? "False" : "True";
  }

  if (property.type === "string") {
    return formatStyleStringLikeValue(property.value);
  }

  if (property.type === "displayable") {
    return formatStyleDisplayableValue(property.value);
  }

  return `${property.value}`.trim();
}

function formatGuiStyleCode(style) {
  if (!style) {
    return "";
  }

  const styleName = `${style.name || ""}`.trim() || "gui_style";
  const parentName = `${style.parent || ""}`.trim();
  const headerParts = ["style", styleName];

  if (parentName) {
    headerParts.push("is", parentName);
  }

  const bodyLines = [];
  const variantValue = formatStyleVariantValue(style.variant);

  if (variantValue) {
    bodyLines.push(`    variant ${variantValue}`);
  }

  if (`${style.propertiesExpression || ""}`.trim()) {
    bodyLines.push(`    properties ${style.propertiesExpression.trim()}`);
  }

  const prefixOrder = stylePrefixMeta.reduce((order, prefix, index) => {
    order[prefix.id] = index;
    return order;
  }, {});

  const sortedProperties = [...style.properties]
    .filter((property) => property.key && property.value !== "")
    .sort((left, right) => {
      const prefixDistance = (prefixOrder[left.prefix] ?? 0) - (prefixOrder[right.prefix] ?? 0);

      if (prefixDistance !== 0) {
        return prefixDistance;
      }

      return (stylePropertyOrder[left.key] ?? 999) - (stylePropertyOrder[right.key] ?? 999);
    });

  sortedProperties.forEach((property) => {
    const prefixMeta = stylePrefixMeta.find((prefix) => prefix.id === property.prefix);
    const prefixCode = prefixMeta?.codePrefix || "";
    const formattedValue = formatGuiStylePropertyValue(property);

    if (!formattedValue) {
      return;
    }

    bodyLines.push(`    ${prefixCode}${property.key} ${formattedValue}`);
  });

  if (!bodyLines.length) {
    return headerParts.join(" ");
  }

  return `${headerParts.join(" ")}:\n${bodyLines.join("\n")}`;
}

function getStyleCategoryLabel(categoryId) {
  const meta = styleCategoryMeta[categoryId];
  return meta?.labelKey ? t(meta.labelKey) : t("gui.styles-category.style");
}

function getStylePrefixLabel(prefix) {
  return prefix?.labelKey ? t(prefix.labelKey) : (prefix?.label || "");
}

function getStylePrefixSummary(prefix) {
  return prefix?.summaryKey ? t(prefix.summaryKey) : "";
}

function getStylePropertyTypeLabel(type) {
  const key = `gui.styles-type.${type}`;
  const translated = t(key);
  return translated === key ? type : translated;
}

function getScreenNodeLabel(type) {
  return tt(screenNodeMeta[type]?.label || type);
}

function getScreenActionLabel(item) {
  return tt(item?.label || "");
}

function getScreenValueLabel(item) {
  return tt(item?.label || "");
}

function renderStyleList() {
  const hasStyles = projectState.gui.styles.length > 0;

  if (!hasStyles) {
    activeStyleId = null;
  } else if (!getActiveStyle()) {
    activeStyleId = projectState.gui.styles[0].id;
  }

  guiStyleEmptyEl.classList.toggle("hidden", hasStyles);
  guiStyleListEl.innerHTML = "";

  projectState.gui.styles.forEach((style) => {
    const card = document.createElement("div");
    card.className = "character-card";
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    if (style.id === activeStyleId) {
      card.classList.add("is-active");
    }

    const propertyCount = style.properties.length;
    const propertyLabel = propertyCount === 1
      ? t("gui.styles-property-count-one")
      : t("gui.styles-property-count-many");
    card.innerHTML = `
      <strong>${escapeHtml(style.name)}</strong>
      <span>${escapeHtml(t("gui.styles-card-summary", {
        category: getStyleCategoryLabel(style.category),
        count: propertyCount,
        propertyLabel,
      }))}</span>
    `;

    const openStyle = () => {
      activeStyleId = style.id;
      render();
      setStatus(t("gui.status.style_opened", { name: style.name }));
    };

    card.addEventListener("click", openStyle);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openStyle();
      }
    });

    guiStyleListEl.appendChild(card);
  });
}

function renderStylePrefixTabs(style) {
  guiStylePrefixTabsEl.innerHTML = stylePrefixMeta.map((prefix) => `
    <button
      class="gui-prefix-tab ${prefix.id === activeStylePrefixId ? "is-active" : ""}"
      type="button"
      data-style-prefix-id="${escapeHtml(prefix.id)}"
    >
      ${escapeHtml(getStylePrefixLabel(prefix))}
    </button>
  `).join("");

  const prefix = stylePrefixMeta.find((item) => item.id === activeStylePrefixId) || stylePrefixMeta[0];
  const currentPrefixPropertyCount = style.properties.filter((property) => property.prefix === activeStylePrefixId).length;
  const countSummary = currentPrefixPropertyCount === 1
    ? t("gui.styles-prefix.property-set-one")
    : (currentPrefixPropertyCount
      ? t("gui.styles-prefix.property-set-many", { count: currentPrefixPropertyCount })
      : t("gui.styles-prefix.properties-none"));
  guiStylePrefixSummaryEl.textContent = `${getStylePrefixSummary(prefix)} ${countSummary}`;
}

function buildPropertyFieldMarkup(style, definition) {
  const value = getStylePropertyValue(style, definition.key, activeStylePrefixId);
  let controlMarkup = "";

  if (definition.type === "color") {
    controlMarkup = `
      <div class="gui-color-row">
        <input
          type="color"
          value="${escapeHtml(normalizeColorForPicker(value))}"
          data-style-property-key="${escapeHtml(definition.key)}"
          data-style-property-type="${escapeHtml(definition.type)}"
          data-style-property-source="picker"
        />
        <input
          type="text"
          value="${escapeHtml(value)}"
          placeholder="${escapeHtml(tt(definition.placeholder || "#ffffff"))}"
          data-style-property-key="${escapeHtml(definition.key)}"
          data-style-property-type="${escapeHtml(definition.type)}"
          data-style-property-source="text"
        />
      </div>
    `;
  } else if (definition.type === "bool") {
    controlMarkup = `
      <div class="gui-bool-row">
        <select data-style-property-key="${escapeHtml(definition.key)}" data-style-property-type="${escapeHtml(definition.type)}">
          <option value="" ${!value ? "selected" : ""}>${escapeHtml(t("gui.styles-unset"))}</option>
          <option value="true" ${value === "true" ? "selected" : ""}>True</option>
          <option value="false" ${value === "false" ? "selected" : ""}>False</option>
        </select>
      </div>
    `;
  } else if (definition.type === "int" || definition.type === "float") {
    controlMarkup = `
      <input
        type="number"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(tt(definition.placeholder || ""))}"
        step="${definition.type === "float" ? "any" : "1"}"
        data-style-property-key="${escapeHtml(definition.key)}"
        data-style-property-type="${escapeHtml(definition.type)}"
      />
    `;
  } else {
    controlMarkup = `
      <input
        type="text"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(tt(definition.placeholder || ""))}"
        data-style-property-key="${escapeHtml(definition.key)}"
        data-style-property-type="${escapeHtml(definition.type)}"
      />
    `;
  }

  return `
    <label class="gui-property-field">
      <div class="gui-property-field-header">
        <strong>${escapeHtml(definition.label)}</strong>
        <span class="gui-property-type">${escapeHtml(getStylePropertyTypeLabel(definition.type))}</span>
      </div>
      ${controlMarkup}
      <p class="gui-property-help">${escapeHtml(tt(definition.help || ""))}</p>
    </label>
  `;
}

function renderStylePanels(style) {
  const spotlightPanelId = styleCategoryMeta[style.category]?.spotlightPanelId || null;

  Object.entries(guiStylePanelContentEls).forEach(([panelId, panelContentEl]) => {
    const panelDefinitions = stylePropertyGroups[panelId] || [];
    const panelWrapper = panelContentEl.closest(".gui-style-panel");

    if (panelWrapper) {
      panelWrapper.classList.toggle("is-emphasized", panelId === spotlightPanelId);
    }

    panelContentEl.innerHTML = panelDefinitions.map((definition) => buildPropertyFieldMarkup(style, definition)).join("");
  });
}

function renderStylePropertySummary(style) {
  const prefixMeta = stylePrefixMeta.find((prefix) => prefix.id === activeStylePrefixId) || stylePrefixMeta[0];
  const prefixProperties = style.properties
    .filter((property) => property.prefix === activeStylePrefixId)
    .sort((left, right) => (stylePropertyOrder[left.key] ?? 999) - (stylePropertyOrder[right.key] ?? 999));

  if (!prefixProperties.length) {
    guiStylePropertySummaryEl.innerHTML = `<span class="gui-property-pill">${escapeHtml(t("gui.styles-prefix.no-properties-pill", {
      prefix: getStylePrefixLabel(prefixMeta),
    }))}</span>`;
    return;
  }

  guiStylePropertySummaryEl.innerHTML = prefixProperties.map((property) => `
    <span class="gui-property-pill">${escapeHtml(`${property.key} = ${property.value}`)}</span>
  `).join("");
}

function renderStyleDetail() {
  const style = getActiveStyle();
  const hasStyle = Boolean(style);

  guiStyleEmptyStateEl.classList.toggle("hidden", hasStyle);
  guiStyleFormEl.classList.toggle("hidden", !hasStyle);

  if (!style) {
    guiStyleCodePreviewEl.textContent = "";
    guiStylePropertySummaryEl.innerHTML = "";
    return;
  }

  guiStyleNameInput.value = style.name;
  guiStyleParentInput.value = style.parent;
  guiStyleVariantInput.value = style.variant;
  guiStyleCategoryInput.value = style.category;
  guiStylePropertiesExpressionInput.value = style.propertiesExpression;
  renderStylePrefixTabs(style);
  renderStylePanels(style);
  renderStylePropertySummary(style);
  guiStyleCodePreviewEl.textContent = formatGuiStyleCode(style);
}

function renderScreenTemplateOptions() {
  const currentValue = guiScreenTemplateInput.value;
  const options = specialScreenTemplateMeta.map((template) => `
    <option value="${escapeHtml(template.id)}">${escapeHtml(t("gui.screens-template-option", {
      label: template.label,
      description: tt(template.description),
    }))}</option>
  `).join("");
  guiScreenTemplateInput.innerHTML = options;
  if (currentValue) {
    guiScreenTemplateInput.value = currentValue;
  }
}

function renderScreenNodeTypeOptions() {
  const currentNewType = guiNewScreenNodeTypeInput.value;
  const currentNodeType = guiScreenNodeTypeInput.value;
  const options = screenNodeTypeOrder.map((type) => `
    <option value="${escapeHtml(type)}">${escapeHtml(getScreenNodeLabel(type))}</option>
  `).join("");

  guiNewScreenNodeTypeInput.innerHTML = options;
  guiScreenNodeTypeInput.innerHTML = options;
  if (currentNewType) {
    guiNewScreenNodeTypeInput.value = currentNewType;
  }
  if (currentNodeType) {
    guiScreenNodeTypeInput.value = currentNodeType;
  }
}

function renderActionValueOptions(nodeType = "text") {
  guiNodeActionKindInput.innerHTML = screenActionMeta.map((item) => `
    <option value="${escapeHtml(item.id)}">${escapeHtml(getScreenActionLabel(item))}</option>
  `).join("");
  guiNodeValueKindInput.innerHTML = getValueMetaForNodeType(nodeType).map((item) => `
    <option value="${escapeHtml(item.id)}">${escapeHtml(getScreenValueLabel(item))}</option>
  `).join("");
}

function renderScreenList() {
  const hasScreens = projectState.gui.screens.length > 0;

  if (!hasScreens) {
    activeScreenId = null;
    activeScreenNodeId = null;
  } else if (!getActiveScreen()) {
    activeScreenId = projectState.gui.screens[0].id;
    activeScreenNodeId = getFirstNodeId(projectState.gui.screens[0].nodes);
  }

  guiScreenEmptyEl.classList.toggle("hidden", hasScreens);
  guiScreenListEl.innerHTML = projectState.gui.screens.map((screen) => {
    const nodeCount = countScreenNodes(screen.nodes);
    const isAutoManaged = isAutoManagedScreenName(screen.name);
    return `
      <div class="gui-entity-card ${screen.id === activeScreenId ? "is-active" : ""}" data-screen-id="${escapeHtml(screen.id)}">
        <strong>${escapeHtml(screen.name)}</strong>
        <span>${escapeHtml(screen.tag
          ? t("gui.screens-card-summary-tag", { count: nodeCount, tag: screen.tag })
          : t("gui.screens-card-summary", { count: nodeCount }))}</span>
        ${isAutoManaged ? `<span class="gui-entity-flag">${escapeHtml(t("gui.screens-auto-managed"))}</span>` : ""}
      </div>
    `;
  }).join("");
}

function countScreenNodes(nodes) {
  return nodes.reduce((count, node) => count + 1 + countScreenNodes(node.children), 0);
}

function renderScreenTreeNode(node, depth) {
  const meta = screenNodeMeta[node.type];
  return `
    <div class="gui-tree-node" style="--gui-depth:${depth};">
      <button class="gui-tree-node-card ${node.id === activeScreenNodeId ? "is-active" : ""}" type="button" data-screen-node-id="${escapeHtml(node.id)}">
        <span class="gui-tree-node-meta">${escapeHtml(getScreenNodeLabel(node.type))}</span>
        <strong>${escapeHtml(tt(node.title))}</strong>
        <span>${escapeHtml(node.children.length
          ? t("gui.screens-tree-children", { count: node.children.length })
          : t("gui.screens-tree-leaf"))}</span>
      </button>
      ${node.children.length ? `<div class="gui-tree-children">${node.children.map((child) => renderScreenTreeNode(child, depth + 1)).join("")}</div>` : ""}
    </div>
  `;
}

function renderScreenTree() {
  const activeScreen = getActiveScreen();

  guiScreenNodeTreeEl.innerHTML = activeScreen?.nodes.length
    ? activeScreen.nodes.map((node) => renderScreenTreeNode(node, 0)).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.screens-no-nodes"))}</div>`;
}

function renderScreenNodeDetail() {
  const nodeContext = getActiveScreenNodeContext();
  const node = nodeContext?.node || null;
  const meta = node ? screenNodeMeta[node.type] : null;
  const hasNode = Boolean(node);

  guiScreenNodeEmptyStateEl.classList.toggle("hidden", hasNode);
  guiScreenNodeFormEl.classList.toggle("hidden", !hasNode);

  if (!node || !meta) {
    return;
  }

  renderActionValueOptions(node.type);
  if (!getValueMetaForNodeType(node.type).some((item) => item.id === node.valueKind)) {
    node.valueKind = "none";
    node.valueArgs = "";
    node.valueRaw = "";
  }

  guiScreenNodeTypeInput.value = node.type;
  guiScreenNodeTitleInput.value = node.title;
  guiScreenNodeStyleInput.value = node.style;
  guiScreenNodeIdInput.value = node.nodeId;
  guiScreenNodePropertiesInput.value = node.propertiesExpression;
  guiNodeTextInput.value = node.text;
  guiNodeDisplayableInput.value = node.displayable;
  guiNodeHoverDisplayableInput.value = node.hoverDisplayable;
  guiNodeActionKindInput.value = node.actionKind;
  guiNodeActionArgsInput.value = node.actionArgs;
  guiNodeActionRawInput.value = node.actionRaw;
  guiNodeValueKindInput.value = node.valueKind;
  guiNodeValueArgsInput.value = node.valueArgs;
  guiNodeValueRawInput.value = node.valueRaw;
  guiNodeInputDefaultTextInput.value = node.inputDefaultText;
  guiNodeInputAllowInput.value = node.inputAllow;
  guiNodeInputExcludeInput.value = node.inputExclude;
  guiNodeInputLengthInput.value = node.inputLength;
  guiNodeInputPixelWidthInput.value = node.inputPixelWidth;
  guiNodeInputMaskInput.value = node.inputMask;
  guiNodeInputCopyPasteInput.checked = node.inputCopyPaste;
  guiNodeConditionInput.value = node.condition;
  guiNodeVariableInput.value = node.variableName;
  guiNodeIterableInput.value = node.iterableExpression;
  guiNodeTargetScreenInput.value = node.targetScreen;
  guiNodeTargetArgsInput.value = node.targetArguments;
  guiNodeEventInput.value = node.eventName;
  guiNodeDelayInput.value = node.delay;
  guiNodeRepeatsInput.value = node.repeats ? "true" : "false";
  guiNodeKeyInput.value = node.keyName;
  guiNodeDefaultNameInput.value = node.defaultName;
  guiNodeDefaultValueInput.value = node.defaultValue;
  guiNodeTransformInput.value = node.transformName;
  guiNodeGridColumnsInput.value = node.gridColumns;
  guiNodeGridRowsInput.value = node.gridRows;
  guiNodeSidePositionsInput.value = node.sidePositions;

  const fields = meta.fields || {};
  guiNodeTextField.classList.toggle("hidden", !fields.text);
  guiNodeDisplayableField.classList.toggle("hidden", !fields.displayable);
  guiNodeHoverDisplayableField.classList.toggle("hidden", !fields.hoverDisplayable);
  guiNodeActionFields.classList.toggle("hidden", !fields.action);
  guiNodeValueFields.classList.toggle("hidden", !fields.value);
  guiNodeInputFields.classList.toggle("hidden", !fields.inputSettings);
  guiNodeConditionField.classList.toggle("hidden", !fields.condition);
  guiNodeVariableField.classList.toggle("hidden", !fields.variable);
  guiNodeIterableField.classList.toggle("hidden", !fields.iterable);
  guiNodeTargetScreenField.classList.toggle("hidden", !fields.targetScreen);
  guiNodeTargetArgsField.classList.toggle("hidden", !fields.targetArgs);
  guiNodeEventField.classList.toggle("hidden", !fields.event);
  guiNodeDelayField.classList.toggle("hidden", !fields.delay);
  guiNodeRepeatsField.classList.toggle("hidden", !fields.repeats);
  guiNodeKeyField.classList.toggle("hidden", !fields.key);
  guiNodeDefaultNameField.classList.toggle("hidden", !fields.defaultPair);
  guiNodeDefaultValueField.classList.toggle("hidden", !fields.defaultPair);
  guiNodeTransformField.classList.toggle("hidden", !fields.transform);
  guiNodeGridFields.classList.toggle("hidden", !fields.grid);
  guiNodeSidePositionsField.classList.toggle("hidden", !fields.side);

  guiAddChildNodeButton.disabled = !meta.supportsChildren;
  guiMoveNodeUpButton.disabled = !nodeContext || nodeContext.index <= 0;
  guiMoveNodeDownButton.disabled = !nodeContext || nodeContext.index >= nodeContext.siblings.length - 1;
  guiNodeChildrenHint.textContent = meta.supportsChildren
    ? t("gui.screens-node-can-contain", { node: getScreenNodeLabel(node.type) })
    : (node.children.length
      ? t("gui.screens-node-hidden-children", { node: getScreenNodeLabel(node.type) })
      : t("gui.screens-node-leaf-hint", { node: getScreenNodeLabel(node.type) }));

  const actionMeta = screenActionMeta.find((item) => item.id === node.actionKind) || screenActionMeta[0];
  const valueMetaList = getValueMetaForNodeType(node.type);
  const valueMeta = valueMetaList.find((item) => item.id === node.valueKind) || valueMetaList[0];
  guiNodeActionArgsInput.placeholder = tt(actionMeta.placeholder || "");
  guiNodeValueArgsInput.placeholder = tt(valueMeta.placeholder || "");
  guiNodeValueRawInput.placeholder = node.type === "input"
    ? tt('e.g. VariableInputValue("player_name", default=True)')
    : tt('e.g. Preference("music volume")');
  guiNodeValuePanelTitle.textContent = node.type === "input" ? t("gui.screens-input-value-title") : t("gui.screens-value-title");
  guiNodeValuePanelDescription.textContent = node.type === "input"
    ? t("gui.screens-input-value-desc")
    : t("gui.screens-value-desc");
}

function renderScreenDetail() {
  const activeScreen = getActiveScreen();
  const hasScreen = Boolean(activeScreen);

  guiScreenEmptyStateEl.classList.toggle("hidden", hasScreen);
  guiScreenEditorEl.classList.toggle("hidden", !hasScreen);

  if (!activeScreen) {
    guiScreenPreviewEl.innerHTML = "";
    guiScreenCodePreviewEl.textContent = "";
    guiScreenDiagnosticsEl.innerHTML = "";
    return;
  }

  guiScreenNameInput.value = activeScreen.name;
  guiScreenParametersInput.value = activeScreen.parameters;
  guiScreenTagInput.value = activeScreen.tag;
  guiScreenModalInput.value = activeScreen.modal ? "true" : "false";
  guiScreenZorderInput.value = activeScreen.zorder;
  guiScreenVariantInput.value = activeScreen.variant;
  guiScreenHeadStatementsInput.value = activeScreen.headStatements;
  guiScreenNotesInput.value = activeScreen.notes;
  guiScreenSpecialInfoEl.classList.toggle("hidden", !isAutoManagedScreenName(activeScreen.name));

  if (isAutoManagedScreenName(activeScreen.name)) {
    guiScreenSpecialInfoEl.textContent = t("gui.screens-special-info", { name: activeScreen.name });
  }

  renderScreenTree();
  renderScreenNodeDetail();
  renderScreenPreview();
  guiScreenCodePreviewEl.textContent = formatGuiScreenCode(activeScreen);
  renderActiveScreenDiagnostics();
}

function formatNodePropertyLines(node, indentLevel) {
  const lines = [];

  if (node.style) {
    lines.push(indentLine(`style ${formatStyleReference(node.style)}`, indentLevel));
  }

  if (node.nodeId) {
    lines.push(indentLine(`id ${formatRenpyQuotedString(node.nodeId)}`, indentLevel));
  }

  const actionExpression = formatActionExpression(node.actionKind, node.actionArgs, node.actionRaw);

  if (actionExpression) {
    lines.push(indentLine(`action ${actionExpression}`, indentLevel));
  }

  const valueExpression = formatValueExpression(node.valueKind, node.valueArgs, node.valueRaw);

  if (valueExpression) {
    lines.push(indentLine(`value ${valueExpression}`, indentLevel));
  }

  if (node.type === "input") {
    if (node.inputDefaultText) {
      lines.push(indentLine(`default ${formatScreenTextValue(node.inputDefaultText)}`, indentLevel));
    }

    if (node.inputAllow.trim()) {
      lines.push(indentLine(`allow ${formatStringLikeValue(node.inputAllow)}`, indentLevel));
    }

    if (node.inputExclude.trim()) {
      lines.push(indentLine(`exclude ${formatStringLikeValue(node.inputExclude)}`, indentLevel));
    }

    if (node.inputLength) {
      lines.push(indentLine(`length ${formatGeneralValue(node.inputLength)}`, indentLevel));
    }

    if (node.inputPixelWidth) {
      lines.push(indentLine(`pixel_width ${formatGeneralValue(node.inputPixelWidth)}`, indentLevel));
    }

    if (node.inputMask.trim()) {
      lines.push(indentLine(`mask ${formatStringLikeValue(node.inputMask)}`, indentLevel));
    }

    if (!node.inputCopyPaste) {
      lines.push(indentLine("copypaste False", indentLevel));
    }
  }

  splitRawLines(node.propertiesExpression).forEach((line) => {
    lines.push(indentLine(line, indentLevel));
  });

  return lines;
}

function formatGuiScreenNodeCode(node, indentLevel = 1) {
  const meta = screenNodeMeta[node.type];
  const propertyLines = formatNodePropertyLines(node, indentLevel + 1);
  const childLines = [];

  if (meta.supportsChildren) {
    if (node.type === "button" && node.text.trim() && !node.children.length) {
      childLines.push(indentLine(`text ${formatScreenTextValue(node.text)}`, indentLevel + 1));
    }

    node.children.forEach((child) => {
      childLines.push(formatGuiScreenNodeCode(child, indentLevel + 1));
    });
  }

  let header = "";
  let forceBlock = meta.supportsChildren;

  switch (node.type) {
    case "text":
      header = `text ${formatScreenTextValue(node.text || "_(\"Text\")")}`;
      break;
    case "label":
      header = `label ${formatScreenTextValue(node.text || "_(\"Label\")")}`;
      break;
    case "textbutton":
      header = `textbutton ${formatScreenTextValue(node.text || "_(\"Button\")")}`;
      break;
    case "button":
      header = "button";
      break;
    case "imagebutton":
      header = `imagebutton idle ${formatGeneralValue(node.displayable || '"gui/button_idle.png"')} hover ${formatGeneralValue(node.hoverDisplayable || '"gui/button_hover.png"')}`;
      break;
    case "frame":
    case "window":
    case "vbox":
    case "hbox":
    case "fixed":
    case "viewport":
      header = node.type;
      break;
    case "grid":
      header = `grid ${node.gridColumns || "1"} ${node.gridRows || "1"}`;
      break;
    case "vpgrid":
      header = `vpgrid ${node.gridColumns || "1"} ${node.gridRows || "1"}`;
      break;
    case "side":
      header = `side ${formatRenpyQuotedString(node.sidePositions || "c")}`;
      break;
    case "null":
      header = "null";
      forceBlock = false;
      break;
    case "bar":
      header = "bar";
      break;
    case "vbar":
      header = "vbar";
      break;
    case "input":
      header = "input";
      break;
    case "add":
      header = `add ${formatGeneralValue(node.displayable || '"gui/placeholder.png"')}`;
      forceBlock = false;
      break;
    case "if":
      header = `if ${node.condition || "True"}:`;
      break;
    case "showif":
      header = `showif ${node.condition || "True"}:`;
      break;
    case "for":
      header = `for ${node.variableName || "item"} in ${node.iterableExpression || "items"}:`;
      break;
    case "use":
      header = node.targetArguments.trim()
        ? `use ${node.targetScreen || "screen_name"}(${node.targetArguments.trim()})`
        : `use ${node.targetScreen || "screen_name"}`;
      forceBlock = false;
      break;
    case "default":
      header = `default ${node.defaultName || "value"} = ${node.defaultValue || "None"}`;
      forceBlock = false;
      break;
    case "on":
      header = `on ${formatScreenTextValue(node.eventName || "_(\"show\")")}:`;
      break;
    case "timer":
      header = `timer ${node.delay || "0.25"}`;
      break;
    case "key":
      header = `key ${formatScreenTextValue(node.keyName || "_(\"game_menu\")")}`;
      break;
    case "transform":
      header = "transform:";
      break;
    case "transclude":
      header = "transclude";
      forceBlock = false;
      break;
    case "raw":
      header = `${node.text || ""}`.trim() || "pass";
      forceBlock = false;
      break;
    default:
      header = `text ${formatScreenTextValue(node.text || "_(\"Text\")")}`;
      break;
  }

  const lines = [];
  const alreadyBlock = header.endsWith(":");
  const needsBlock = node.type === "raw"
    ? Boolean(propertyLines.length || childLines.length)
    : (alreadyBlock || forceBlock || propertyLines.length || childLines.length);

  if (!needsBlock) {
    lines.push(indentLine(header, indentLevel));
    return lines.join("\n");
  }

  if (node.type === "raw") {
    lines.push(indentLine(header, indentLevel));
  } else {
    lines.push(indentLine(alreadyBlock ? header : `${header}:`, indentLevel));
  }

  if (!propertyLines.length && !childLines.length && node.type === "transform") {
    lines.push(indentLine("pass", indentLevel + 1));
  } else {
    lines.push(...propertyLines);
    lines.push(...childLines);
  }

  return lines.join("\n");
}

function formatGuiScreenCode(screen) {
  if (!screen) {
    return "";
  }

  const safeName = `${screen.name || ""}`.trim() || "visual_editor_screen";
  const params = `${screen.parameters || ""}`.trim();
  const header = [`screen ${safeName}(${params}):`];

  const body = [];

  const cleanTag = `${screen.tag || ""}`.trim().replace(/^["']|["']$/g, "").replace(/[^A-Za-z0-9_]/g, "_");
  if (cleanTag) {
    body.push(indentLine(`tag ${cleanTag}`, 1));
  }

  body.push(indentLine(`modal ${screen.modal ? "True" : "False"}`, 1));

  if (screen.zorder) {
    body.push(indentLine(`zorder ${screen.zorder}`, 1));
  }

  if (screen.variant) {
    body.push(indentLine(`variant ${formatGeneralValue(screen.variant)}`, 1));
  }

  splitRawLines(screen.headStatements).forEach((line) => {
    body.push(indentLine(line, 1));
  });

  if (screen.notes) {
    body.push(indentLine(`# ${screen.notes}`, 1));
  }

  if (!screen.nodes.length) {
    body.push(indentLine("pass", 1));
  } else {
    screen.nodes.forEach((node) => {
      body.push(formatGuiScreenNodeCode(node, 1));
    });
  }

  return `${header[0]}\n${body.join("\n")}`;
}

function isSideImageExpression(expression) {
  return /^SideImage\(\s*\)$/.test(`${expression || ""}`.trim());
}

function getPreviewSideImageLabel() {
  const configuredTag = `${projectState.meta?.sideImageTag || ""}`.trim();

  if (configuredTag) {
    return configuredTag;
  }

  const linkedCharacterTag = Array.isArray(projectState.characters)
    ? projectState.characters.find((character) => `${character?.image || ""}`.trim())?.image?.trim()
    : "";

  if (linkedCharacterTag) {
    return linkedCharacterTag;
  }

  const sideImageName = Array.isArray(projectState.images)
    ? projectState.images.find((image) => image?.isSideImage && `${image?.name || ""}`.trim())?.name?.trim()
    : "";

  return sideImageName || t("gui.screens-preview-side-image");
}

function renderPreviewNode(node) {
  const meta = screenNodeMeta[node.type];
  const previewLabel = escapeHtml(node.text || (node.title ? tt(node.title) : getScreenNodeLabel(node.type)));
  const childMarkup = node.children.map((child) => renderPreviewNode(child)).join("");

  switch (node.type) {
    case "text":
    case "label":
      return `<div class="gui-preview-text">${previewLabel}</div>`;
    case "textbutton":
    case "button":
      return `<button class="gui-preview-button">${previewLabel}</button>`;
    case "imagebutton":
      return `<button class="gui-preview-button gui-preview-imagebutton"><span>${escapeHtml(node.title ? tt(node.title) : t("gui.screens-preview-image-button"))}</span></button>`;
    case "frame":
    case "window":
      return `<div class="gui-preview-frame">${childMarkup || `<div class="gui-preview-placeholder">${escapeHtml(getScreenNodeLabel(node.type))}</div>`}</div>`;
    case "vbox":
      return `<div class="gui-preview-vbox">${childMarkup}</div>`;
    case "hbox":
      return `<div class="gui-preview-hbox">${childMarkup}</div>`;
    case "fixed":
      return `<div class="gui-preview-fixed">${childMarkup}</div>`;
    case "grid":
    case "vpgrid":
      return `<div class="gui-preview-grid">${childMarkup}</div>`;
    case "viewport":
      return `<div class="gui-preview-viewport">${childMarkup}</div>`;
    case "side":
      return `<div class="gui-preview-side">${childMarkup}</div>`;
    case "null":
      return `<div class="gui-preview-placeholder">null</div>`;
    case "bar":
    case "vbar":
      return `<div class="gui-preview-bar ${node.type === "vbar" ? "is-vertical" : ""}"><span></span></div>`;
    case "input":
      return `<input class="gui-preview-input" type="${node.inputMask.trim() ? "password" : "text"}" value="${escapeHtml(node.inputDefaultText || "")}" placeholder="${escapeHtml(node.title ? tt(node.title) : t("gui.screens-preview-input"))}" />`;
    case "add":
      if (isSideImageExpression(node.displayable)) {
        return `
          <div class="gui-preview-side-image">
            <div class="gui-preview-side-image-portrait"></div>
            <span>SideImage() · ${escapeHtml(getPreviewSideImageLabel())}</span>
          </div>
        `;
      }
      return `<div class="gui-preview-add">${escapeHtml(node.displayable || t("gui.screens-preview-displayable"))}</div>`;
    case "if":
    case "showif":
    case "for":
    case "use":
    case "default":
    case "on":
    case "timer":
    case "key":
    case "transform":
    case "transclude":
    case "raw":
      return `
        <div class="gui-preview-logic">
          <strong>${escapeHtml(getScreenNodeLabel(node.type))}</strong>
          <span>${escapeHtml(tt(node.title))}</span>
          ${childMarkup}
        </div>
      `;
    default:
      return `<div class="gui-preview-placeholder">${escapeHtml(getScreenNodeLabel(node.type))}</div>`;
  }
}

function renderScreenPreview() {
  const activeScreen = getActiveScreen();

  if (!activeScreen) {
    guiScreenPreviewEl.innerHTML = "";
    return;
  }

  guiScreenPreviewEl.innerHTML = `
    <div class="gui-preview-device">
      <div class="gui-preview-header">${escapeHtml(activeScreen.name)}</div>
      <div class="gui-preview-body">
        ${activeScreen.nodes.map((node) => renderPreviewNode(node)).join("") || `<div class="gui-preview-placeholder">${escapeHtml(t("gui.screens-preview-no-nodes"))}</div>`}
      </div>
    </div>
  `;
}

function getReplayEnabledGraphs() {
  if (!Array.isArray(projectState.graphs)) {
    return [];
  }

  return projectState.graphs
    .filter((graph) => graph?.replay?.enabled)
    .map((graph, index) => {
      const label = `${graph?.label || ""}`.trim() || `label_${index + 1}`;
      const replay = graph?.replay || {};
      return {
        id: graph?.id || `graph_${index + 1}`,
        label,
        title: `${replay.title || ""}`.trim() || label,
        lockedMode: ["auto", "unlocked", "locked"].includes(replay.lockedMode)
          ? replay.lockedMode
          : "auto",
        scope: `${replay.scope || ""}`.trim(),
      };
    });
}

function formatReplayActionExpression(graph) {
  if (!graph) {
    return "";
  }

  const args = [formatRenpyQuotedString(graph.label || "start")];

  if (graph.scope) {
    args.push(`scope=${graph.scope}`);
  }

  if (graph.lockedMode === "locked") {
    args.push("locked=True");
  } else if (graph.lockedMode === "unlocked") {
    args.push("locked=False");
  }

  return `Replay(${args.join(", ")})`;
}

function formatMenuButtonSnippet(label, screenName) {
  if (!screenName) {
    return "";
  }

  return `# textbutton ${formatScreenTextValue(label || screenName)} action ShowMenu(${formatRenpyQuotedString(screenName)})`;
}

function formatReplayMenuCode() {
  const replayMenu = projectState.gui.replayMenu;
  const replayGraphs = getReplayEnabledGraphs();
  const lines = [];
  const menuSnippet = formatMenuButtonSnippet(replayMenu.menuLabel, replayMenu.screenName);

  if (menuSnippet) {
    lines.push("# Navigation Snippet");
    lines.push(menuSnippet);
    lines.push("");
  }

  lines.push(`screen ${replayMenu.screenName}():`);

  if (replayMenu.tagMenu) {
    lines.push(indentLine("tag menu", 1));
  }

  lines.push(indentLine("modal True", 1));
  lines.push(indentLine("vbox:", 1));
  lines.push(indentLine(`text ${formatScreenTextValue(replayMenu.title)}`, 2));

  if (replayGraphs.length) {
    replayGraphs.forEach((graph) => {
      lines.push(indentLine(`textbutton ${formatScreenTextValue(graph.title)} action ${formatReplayActionExpression(graph)}`, 2));
    });
  } else {
    lines.push(indentLine(`text ${formatScreenTextValue(replayMenu.emptyText)}`, 2));
  }

  lines.push(indentLine(`textbutton ${formatScreenTextValue("Back")} action ${replayMenu.returnAction || "Return()"}`, 2));
  return lines.join("\n");
}

function renderReplaySection() {
  const replayMenu = projectState.gui.replayMenu;
  const replayGraphs = getReplayEnabledGraphs();

  guiReplayScreenNameInput.value = replayMenu.screenName;
  guiReplayMenuLabelInput.value = replayMenu.menuLabel;
  guiReplayTitleInput.value = replayMenu.title;
  guiReplayReturnActionInput.value = replayMenu.returnAction;
  guiReplayTagMenuInput.checked = replayMenu.tagMenu;
  guiReplayEmptyTextInput.value = replayMenu.emptyText;

  guiReplayLabelListEl.innerHTML = replayGraphs.length
    ? replayGraphs.map((graph) => `
      <div class="gui-replay-chip">
        <strong>${escapeHtml(graph.title)}</strong>
        <span>${escapeHtml(t("gui.extras-replay-chip-summary", { label: graph.label, mode: graph.lockedMode }))}</span>
        <code>${escapeHtml(formatReplayActionExpression(graph))}</code>
      </div>
    `).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.extras-replay-empty-labels"))}</div>`;

  guiReplayCodePreviewEl.textContent = formatReplayMenuCode();
}

function getAudioDefinitions() {
  return Array.isArray(projectState.audio) ? projectState.audio : [];
}

function getAudioDefinitionByIdLocal(audioId) {
  return getAudioDefinitions().find((entry) => entry.id === audioId) ?? null;
}

function getAvailableAudioDefinitionsForChannel(channel = "music") {
  return getAudioDefinitions().filter((entry) => entry.channel === channel);
}

function getResolvedMusicRoomTrackSource(track) {
  const importedAudio = getAudioDefinitionByIdLocal(track?.audioDefinitionId || "");
  return `${importedAudio?.sourcePath || track?.filename || ""}`.trim();
}

function getMusicRoomTrackDisplayName(track) {
  const importedAudio = getAudioDefinitionByIdLocal(track?.audioDefinitionId || "");
  return `${track?.title || ""}`.trim() || `${importedAudio?.name || ""}`.trim() || getResolvedMusicRoomTrackSource(track) || "Untitled Track";
}

function getMusicRoomTrackDisplayLabel(track) {
  const name = getMusicRoomTrackDisplayName(track);
  return name === "Untitled Track" ? t("gui.extras-music-untitled-track") : name;
}

function getMusicRoomTrackSubtitle(track) {
  const importedAudio = getAudioDefinitionByIdLocal(track?.audioDefinitionId || "");
  const source = getResolvedMusicRoomTrackSource(track);

  if (importedAudio && source) {
    return `${importedAudio.name} · ${source}`;
  }

  return source || "No file path yet";
}

function getMusicRoomTrackSubtitleLabel(track) {
  const subtitle = getMusicRoomTrackSubtitle(track);
  return subtitle === "No file path yet" ? t("gui.extras-music-no-file-path") : subtitle;
}

function getVolumePreferenceNameForChannel(channel) {
  if (channel === "voice") {
    return "voice volume";
  }

  if (channel === "sound") {
    return "sound volume";
  }

  return "music volume";
}

function formatMusicRoomCode(room) {
  if (!room) {
    return "";
  }

  const lines = [];
  const menuSnippet = formatMenuButtonSnippet(room.menuLabel, room.screenName);
  const resolvedTracks = room.tracks.filter((track) => getResolvedMusicRoomTrackSource(track));
  const skippedTracks = room.tracks.filter((track) => !getResolvedMusicRoomTrackSource(track));
  const constructorArgs = [
    `channel=${formatRenpyQuotedString(room.channel || "music")}`,
    `fadeout=${room.fadeout || "0.0"}`,
    `fadein=${room.fadein || "0.0"}`,
    `loop=${room.loop ? "True" : "False"}`,
    `single_track=${room.singleTrack ? "True" : "False"}`,
    `shuffle=${room.shuffle ? "True" : "False"}`,
  ];

  if (room.stopAction) {
    constructorArgs.push(`stop_action=${room.stopAction}`);
  }

  if (menuSnippet) {
    lines.push("# Navigation Snippet");
    lines.push(menuSnippet);
    lines.push("");
  }

  lines.push("init python:");
  lines.push(indentLine(`${room.instanceName} = MusicRoom(${constructorArgs.join(", ")})`, 1));

  resolvedTracks.forEach((track) => {
    const addArgs = [formatGeneralValue(getResolvedMusicRoomTrackSource(track))];

    if (track.alwaysUnlocked) {
      addArgs.push("always_unlocked=True");
    }

    if (track.actionExpression) {
      addArgs.push(`action=${track.actionExpression}`);
    }

    lines.push(indentLine(`${room.instanceName}.add(${addArgs.join(", ")})`, 1));
  });

  skippedTracks.forEach((track) => {
    lines.push(indentLine(`# Skipped ${getMusicRoomTrackDisplayName(track)} because no audio file is configured yet.`, 1));
  });

  lines.push("");
  lines.push(`screen ${room.screenName}():`);
  lines.push(indentLine("modal True", 1));

  if (room.autoPlay && resolvedTracks.length) {
    lines.push(indentLine('on "show":', 1));
    lines.push(indentLine(`action ${room.instanceName}.Play()`, 2));
  }

  lines.push(indentLine("vbox:", 1));
  lines.push(indentLine(`text ${formatScreenTextValue(room.name)}`, 2));

  if (resolvedTracks.length) {
    lines.push(indentLine(`text ${formatScreenTextValue("Choose a track.")}`, 2));
    resolvedTracks.forEach((track) => {
      lines.push(indentLine(`textbutton ${formatScreenTextValue(getMusicRoomTrackDisplayName(track))} action ${room.instanceName}.Play(${formatGeneralValue(getResolvedMusicRoomTrackSource(track))})`, 2));
    });
  } else {
    lines.push(indentLine(`text ${formatScreenTextValue("No playable tracks configured yet.")}`, 2));
  }

  lines.push(indentLine("hbox:", 2));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Previous")} action ${room.instanceName}.Previous()`, 3));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Play / Pause")} action ${room.instanceName}.TogglePlay()`, 3));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Next")} action ${room.instanceName}.Next()`, 3));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Stop")} action ${room.instanceName}.Stop()`, 3));

  lines.push(indentLine("hbox:", 2));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Loop")} action ${room.instanceName}.ToggleLoop()`, 3));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Shuffle")} action ${room.instanceName}.ToggleShuffle()`, 3));
  lines.push(indentLine(`textbutton ${formatScreenTextValue("Single Track")} action ${room.instanceName}.ToggleSingleTrack()`, 3));

  if (room.showVolumeSlider) {
    lines.push(indentLine(`bar value Preference(${formatRenpyQuotedString(getVolumePreferenceNameForChannel(room.channel))})`, 2));
  }

  lines.push(indentLine(`textbutton ${formatScreenTextValue("Back")} action Return()`, 2));
  return lines.join("\n");
}

function renderMusicRoomList() {
  const hasRooms = projectState.gui.musicRooms.length > 0;

  if (!hasRooms) {
    activeMusicRoomId = null;
  } else if (!getActiveMusicRoom()) {
    activeMusicRoomId = projectState.gui.musicRooms[0].id;
  }

  guiMusicRoomEmptyEl.classList.toggle("hidden", hasRooms);
  guiMusicRoomListEl.innerHTML = projectState.gui.musicRooms.map((room) => `
    <div class="gui-entity-card ${room.id === activeMusicRoomId ? "is-active" : ""}" data-music-room-id="${escapeHtml(room.id)}">
      <strong>${escapeHtml(room.name)}</strong>
      <span>${escapeHtml(t("gui.extras-music-card-summary", { count: room.tracks.length, channel: room.channel }))}</span>
    </div>
  `).join("");
}

function renderMusicRoomTrackList(room) {
  const availableAudioDefinitions = getAvailableAudioDefinitionsForChannel(room.channel || "music");

  guiMusicRoomTrackListEl.innerHTML = room.tracks.length
    ? room.tracks.map((track) => {
      const selectedImportedAudio = getAudioDefinitionByIdLocal(track.audioDefinitionId);
      const hasMissingAudio = Boolean(track.audioDefinitionId) && !selectedImportedAudio;
      const options = [
        `<option value="">${escapeHtml(t("gui.extras-music-manual-file-path"))}</option>`,
        ...availableAudioDefinitions.map((entry) => `
          <option value="${escapeHtml(entry.id)}" ${entry.id === track.audioDefinitionId ? "selected" : ""}>
            ${escapeHtml(t("gui.extras-music-import-option", {
              name: entry.name,
              source: entry.sourcePath || t("gui.extras-music-no-source-path"),
            }))}
          </option>
        `),
      ];

      if (hasMissingAudio) {
        options.push(`
          <option value="${escapeHtml(track.audioDefinitionId)}" selected>
            ${escapeHtml(t("gui.extras-music-missing-import", { id: track.audioDefinitionId }))}
          </option>
        `);
      }

      return `
        <div class="gui-nested-card" data-music-track-id="${escapeHtml(track.id)}">
          <div class="gui-nested-card-header">
            <div>
              <strong>${escapeHtml(getMusicRoomTrackDisplayLabel(track))}</strong>
              <span>${escapeHtml(getMusicRoomTrackSubtitleLabel(track))}</span>
            </div>
            <button class="danger-button" type="button" data-music-track-action="delete">${escapeHtml(t("common.delete"))}</button>
          </div>

          <div class="gui-inline-fields">
            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-title"))}
              <input type="text" value="${escapeHtml(track.title)}" placeholder="${escapeHtml(t("placeholder.gui.extras-music-track-title"))}" data-music-track-field="title" />
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-imported-music"))}
              <select data-music-track-field="audioDefinitionId">
                ${options.join("")}
              </select>
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-manual-file-path"))}
              <input type="text" value="${escapeHtml(track.filename)}" placeholder="${escapeHtml(t("placeholder.gui.extras-music-track-file"))}" data-music-track-field="filename" />
            </label>
          </div>

          <div class="gui-inline-fields">
            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-unlock-action"))}
              <input type="text" value="${escapeHtml(track.actionExpression)}" placeholder="${escapeHtml(t("placeholder.gui.extras-music-track-action"))}" data-music-track-field="actionExpression" />
            </label>
          </div>

          <label class="character-checkbox">
            <input type="checkbox" ${track.alwaysUnlocked ? "checked" : ""} data-music-track-field="alwaysUnlocked" />
            <span>${escapeHtml(t("gui.extras-always-unlocked"))}</span>
          </label>
        </div>
      `;
    }).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.extras-music-empty-tracks"))}</div>`;
}

function renderMusicRoomDetail() {
  const room = getActiveMusicRoom();
  const hasRoom = Boolean(room);

  guiMusicRoomEmptyStateEl.classList.toggle("hidden", hasRoom);
  guiMusicRoomFormEl.classList.toggle("hidden", !hasRoom);

  if (!room) {
    guiMusicRoomCodePreviewEl.textContent = "";
    guiMusicRoomTrackListEl.innerHTML = "";
    return;
  }

  guiMusicRoomNameInput.value = room.name;
  guiMusicRoomInstanceInput.value = room.instanceName;
  guiMusicRoomScreenInput.value = room.screenName;
  guiMusicRoomMenuLabelInput.value = room.menuLabel;
  guiMusicRoomChannelInput.value = room.channel;
  guiMusicRoomFadeoutInput.value = room.fadeout;
  guiMusicRoomFadeinInput.value = room.fadein;
  guiMusicRoomRestoreActionInput.value = room.stopAction;
  guiMusicRoomLoopInput.checked = room.loop;
  guiMusicRoomSingleTrackInput.checked = room.singleTrack;
  guiMusicRoomShuffleInput.checked = room.shuffle;
  guiMusicRoomShowVolumeInput.checked = room.showVolumeSlider;
  guiMusicRoomAutoPlayInput.checked = room.autoPlay;

  renderMusicRoomTrackList(room);
  guiMusicRoomCodePreviewEl.textContent = formatMusicRoomCode(room);
}

function formatGalleryConditionCall(instanceName, rawLine) {
  const trimmed = `${rawLine || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (/^(condition|unlock|allprior)\s*\(/.test(trimmed)) {
    return `${instanceName}.${trimmed}`;
  }

  return `${instanceName}.condition(${isQuotedString(trimmed) ? trimmed : formatRenpyQuotedString(trimmed)})`;
}

function formatGalleryImageCall(instanceName, rawLine, autoUnlock) {
  const trimmed = `${rawLine || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (/^(image|unlock_image)\s*\(/.test(trimmed)) {
    return `${instanceName}.${trimmed}`;
  }

  return `${instanceName}.${autoUnlock ? "unlock_image" : "image"}(${trimmed})`;
}

function formatGalleryTransformCall(instanceName, rawExpression) {
  const trimmed = `${rawExpression || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  if (/^transform\s*\(/.test(trimmed)) {
    return `${instanceName}.${trimmed}`;
  }

  return `${instanceName}.transform(${trimmed})`;
}

function getGalleryButtonUnlockedDisplayable(button) {
  return `${button?.unlockedThumb || ""}`.trim() || 'Solid("#3a3a3a")';
}

function formatGalleryCode(gallery) {
  if (!gallery) {
    return "";
  }

  const lines = [];
  const menuSnippet = formatMenuButtonSnippet(gallery.menuLabel, gallery.screenName);
  const columnCount = Math.max(1, Number.parseInt(gallery.columns, 10) || 3);
  const rowCount = Math.max(1, Math.ceil(Math.max(gallery.buttons.length, 1) / columnCount));

  if (menuSnippet) {
    lines.push("# Navigation Snippet");
    lines.push(menuSnippet);
    lines.push("");
  }

  lines.push("init python:");
  lines.push(indentLine(`${gallery.instanceName} = Gallery()`, 1));

  if (gallery.lockedButton) {
    lines.push(indentLine(`${gallery.instanceName}.locked_button = ${formatGeneralValue(gallery.lockedButton)}`, 1));
  }

  if (gallery.hoverBorder) {
    lines.push(indentLine(`${gallery.instanceName}.hover_border = ${formatGeneralValue(gallery.hoverBorder)}`, 1));
  }

  if (gallery.idleBorder) {
    lines.push(indentLine(`${gallery.instanceName}.idle_border = ${formatGeneralValue(gallery.idleBorder)}`, 1));
  }

  if (gallery.transition) {
    lines.push(indentLine(`${gallery.instanceName}.transition = ${gallery.transition}`, 1));
  }

  if (gallery.slideshowDelay) {
    lines.push(indentLine(`${gallery.instanceName}.slideshow_delay = ${gallery.slideshowDelay}`, 1));
  }

  if (gallery.navigation) {
    lines.push(indentLine(`${gallery.instanceName}.navigation = True`, 1));
  }

  if (gallery.spanButtons) {
    lines.push(indentLine(`${gallery.instanceName}.span_buttons = True`, 1));
  }

  if (gallery.unlockedAdvance) {
    lines.push(indentLine(`${gallery.instanceName}.unlocked_advance = True`, 1));
  }

  gallery.buttons.forEach((button) => {
    lines.push(indentLine(`${gallery.instanceName}.button(${formatRenpyQuotedString(button.name)})`, 1));

    splitRawLines(button.conditions).forEach((line) => {
      const conditionCall = formatGalleryConditionCall(gallery.instanceName, line);
      if (conditionCall) {
        lines.push(indentLine(conditionCall, 1));
      }
    });

    splitRawLines(button.imageLines).forEach((line) => {
      const imageCall = formatGalleryImageCall(gallery.instanceName, line, button.autoUnlock);
      if (imageCall) {
        lines.push(indentLine(imageCall, 1));
      }
    });

    const transformCall = formatGalleryTransformCall(gallery.instanceName, button.transformExpression);
    if (transformCall) {
      lines.push(indentLine(transformCall, 1));
    }
  });

  lines.push("");
  lines.push(`screen ${gallery.screenName}():`);

  if (gallery.tagMenu) {
    lines.push(indentLine("tag menu", 1));
  }

  lines.push(indentLine("modal True", 1));

  if (gallery.background) {
    lines.push(indentLine(`add ${formatGeneralValue(gallery.background)}`, 1));
  }

  lines.push(indentLine("vbox:", 1));
  lines.push(indentLine(`text ${formatScreenTextValue(gallery.name)}`, 2));

  if (gallery.buttons.length) {
    lines.push(indentLine(`grid ${columnCount} ${rowCount}:`, 2));
    gallery.buttons.forEach((button) => {
      const buttonArgs = [
        formatRenpyQuotedString(button.name),
        formatGeneralValue(getGalleryButtonUnlockedDisplayable(button)),
      ];

      if (button.lockedThumb) {
        buttonArgs.push(`locked=${formatGeneralValue(button.lockedThumb)}`);
      }

      if (button.hoverBorder) {
        buttonArgs.push(`hover_border=${formatGeneralValue(button.hoverBorder)}`);
      }

      if (button.idleBorder) {
        buttonArgs.push(`idle_border=${formatGeneralValue(button.idleBorder)}`);
      }

      lines.push(indentLine(`add ${gallery.instanceName}.make_button(${buttonArgs.join(", ")})`, 3));
    });
  } else {
    lines.push(indentLine(`text ${formatScreenTextValue("No gallery buttons configured yet.")}`, 2));
  }

  lines.push(indentLine(`textbutton ${formatScreenTextValue("Back")} action Return()`, 2));
  return lines.join("\n");
}

function renderGalleryList() {
  const hasGalleries = projectState.gui.galleries.length > 0;

  if (!hasGalleries) {
    activeGalleryId = null;
  } else if (!getActiveGallery()) {
    activeGalleryId = projectState.gui.galleries[0].id;
  }

  guiGalleryEmptyEl.classList.toggle("hidden", hasGalleries);
  guiGalleryListEl.innerHTML = projectState.gui.galleries.map((gallery) => `
    <div class="gui-entity-card ${gallery.id === activeGalleryId ? "is-active" : ""}" data-gallery-id="${escapeHtml(gallery.id)}">
      <strong>${escapeHtml(gallery.name)}</strong>
      <span>${escapeHtml(t("gui.extras-gallery-card-summary", { count: gallery.buttons.length, columns: gallery.columns }))}</span>
    </div>
  `).join("");
}

function renderGalleryButtonList(gallery) {
  guiGalleryButtonListEl.innerHTML = gallery.buttons.length
    ? gallery.buttons.map((button) => {
      const imageLineCount = splitRawLines(button.imageLines).length;
      return `
        <div class="gui-nested-card" data-gallery-button-id="${escapeHtml(button.id)}">
          <div class="gui-nested-card-header">
            <div>
              <strong>${escapeHtml(button.name)}</strong>
              <span>${escapeHtml(button.autoUnlock ? "unlock_image()" : "image()")} · ${escapeHtml(imageLineCount
                ? t("gui.extras-gallery-image-lines", { count: imageLineCount })
                : t("gui.extras-gallery-no-image-lines"))}</span>
            </div>
            <button class="danger-button" type="button" data-gallery-button-action="delete">${escapeHtml(t("common.delete"))}</button>
          </div>

          <div class="gui-inline-fields">
            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-button-name"))}
              <input type="text" value="${escapeHtml(button.name)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-button-name"))}" data-gallery-button-field="name" />
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-unlocked-thumbnail"))}
              <input type="text" value="${escapeHtml(button.unlockedThumb)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-unlocked-thumb"))}" data-gallery-button-field="unlockedThumb" />
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-locked-thumbnail"))}
              <input type="text" value="${escapeHtml(button.lockedThumb)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-locked-thumb"))}" data-gallery-button-field="lockedThumb" />
            </label>
          </div>

          <div class="gui-inline-fields">
            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-hover-border-override"))}
              <input type="text" value="${escapeHtml(button.hoverBorder)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-hover-border"))}" data-gallery-button-field="hoverBorder" />
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-idle-border-override"))}
              <input type="text" value="${escapeHtml(button.idleBorder)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-idle-border"))}" data-gallery-button-field="idleBorder" />
            </label>

            <label class="gui-compact-label">
              ${escapeHtml(t("gui.extras-transform"))}
              <input type="text" value="${escapeHtml(button.transformExpression)}" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-transform"))}" data-gallery-button-field="transformExpression" />
            </label>
          </div>

          <label class="character-checkbox">
            <input type="checkbox" ${button.autoUnlock ? "checked" : ""} data-gallery-button-field="autoUnlock" />
            <span>${escapeHtml(t("gui.extras-use-unlock-image-prefix"))} <code>unlock_image()</code> ${escapeHtml(t("gui.extras-use-unlock-image-suffix"))}</span>
          </label>

          <label class="gui-compact-label">
            ${escapeHtml(t("gui.extras-conditions"))}
            <textarea rows="3" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-conditions"))}" data-gallery-button-field="conditions">${escapeHtml(button.conditions)}</textarea>
          </label>

          <label class="gui-compact-label">
            ${escapeHtml(t("gui.extras-image-lines"))}
            <textarea rows="4" placeholder="${escapeHtml(t("placeholder.gui.extras-gallery-image-lines"))}" data-gallery-button-field="imageLines">${escapeHtml(button.imageLines)}</textarea>
          </label>
        </div>
      `;
    }).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.extras-gallery-empty-buttons"))}</div>`;
}

function renderGalleryDetail() {
  const gallery = getActiveGallery();
  const hasGallery = Boolean(gallery);

  guiGalleryEmptyStateEl.classList.toggle("hidden", hasGallery);
  guiGalleryFormEl.classList.toggle("hidden", !hasGallery);

  if (!gallery) {
    guiGalleryButtonListEl.innerHTML = "";
    guiGalleryCodePreviewEl.textContent = "";
    return;
  }

  guiGalleryNameInput.value = gallery.name;
  guiGalleryInstanceInput.value = gallery.instanceName;
  guiGalleryScreenInput.value = gallery.screenName;
  guiGalleryMenuLabelInput.value = gallery.menuLabel;
  guiGalleryBackgroundInput.value = gallery.background;
  guiGalleryColumnsInput.value = gallery.columns;
  guiGalleryTransitionInput.value = gallery.transition;
  guiGallerySlideshowDelayInput.value = gallery.slideshowDelay;
  guiGalleryTagMenuInput.checked = gallery.tagMenu;
  guiGalleryNavigationInput.checked = gallery.navigation;
  guiGallerySpanButtonsInput.checked = gallery.spanButtons;
  guiGalleryUnlockedAdvanceInput.checked = gallery.unlockedAdvance;
  guiGalleryLockedButtonInput.value = gallery.lockedButton;
  guiGalleryHoverBorderInput.value = gallery.hoverBorder;
  guiGalleryIdleBorderInput.value = gallery.idleBorder;

  renderGalleryButtonList(gallery);
  guiGalleryCodePreviewEl.textContent = formatGalleryCode(gallery);
}

function renderConfigList() {
  const allEntries = getAllConfigEntries();
  const hasEntries = allEntries.length > 0;

  if (!hasEntries) {
    activeConfigEntryKey = null;
  } else if (!getActiveConfigEntryContext()) {
    activeConfigEntryKey = allEntries[0].key;
  }

  guiConfigEmptyEl.classList.toggle("hidden", hasEntries);
  guiConfigEntryListEl.innerHTML = allEntries.map(({ scope, entry, key }) => `
    <div class="gui-entity-card ${key === activeConfigEntryKey ? "is-active" : ""}" data-config-entry-key="${escapeHtml(key)}">
      <strong>${escapeHtml(entry.name)}</strong>
      <span>${escapeHtml(entry.storePath
        ? t("gui.config-card-summary-path", { scope: getConfigScopeLabel(scope), path: entry.storePath })
        : getConfigScopeLabel(scope))}</span>
    </div>
  `).join("");
}

function formatConfigEntryCode(entry, scope) {
  if (scope === "config") {
    return `define config.${entry.name} = ${entry.value || "None"}`;
  }

  if (scope === "guiVariables") {
    return `define gui.${entry.name} = ${entry.value || "None"}`;
  }

  if (scope === "guiPreferences") {
    return `define gui.${entry.name} = gui.preference(${formatRenpyQuotedString(getGuiPreferenceName(entry) || entry.name)}, ${entry.value || "None"})`;
  }

  if (scope === "preferences") {
    return `default preferences.${entry.name} = ${entry.value || "None"}`;
  }

  const storePrefix = entry.storePath ? `${entry.storePath}.` : "";
  return `default ${storePrefix}${entry.name} = ${entry.value || "None"}`;
}

function renderConfigDetail() {
  const context = getActiveConfigEntryContext();
  const hasEntry = Boolean(context?.entry);

  guiConfigEmptyStateEl.classList.toggle("hidden", hasEntry);
  guiConfigFormEl.classList.toggle("hidden", !hasEntry);

  if (!context?.entry) {
    guiConfigCodePreviewEl.textContent = formatAllConfigCode();
    return;
  }

  const scopeMeta = getConfigScopeMeta(context.scope);
  guiConfigScopeInput.value = context.scope;
  guiConfigNameInput.value = context.entry.name;
  guiConfigStorePathInput.value = context.entry.storePath;
  guiConfigValueInput.value = context.entry.value;
  guiConfigDescriptionInput.value = context.entry.description;
  guiConfigNameLabelEl.textContent = getConfigScopeTranslation(context.scope, "nameLabel");
  guiConfigNameInput.dataset.i18nPlaceholder = `gui.config-scope.${context.scope}.namePlaceholder`;
  guiConfigNameInput.placeholder = getConfigScopeTranslation(context.scope, "namePlaceholder");
  guiConfigStorePathLabelEl.textContent = getConfigScopeTranslation(context.scope, "auxLabel");
  guiConfigStorePathInput.dataset.i18nPlaceholder = `gui.config-scope.${context.scope}.auxPlaceholder`;
  guiConfigStorePathInput.placeholder = getConfigScopeTranslation(context.scope, "auxPlaceholder");
  guiConfigValueLabelEl.textContent = getConfigScopeTranslation(context.scope, "valueLabel");
  guiConfigValueInput.dataset.i18nPlaceholder = `gui.config-scope.${context.scope}.valuePlaceholder`;
  guiConfigValueInput.placeholder = getConfigScopeTranslation(context.scope, "valuePlaceholder");
  guiConfigScopeInfoEl.textContent = getConfigScopeTranslation(context.scope, "info");
  guiConfigScopeInfoEl.classList.toggle("hidden", !scopeMeta.info);
  guiConfigStorePathInput.closest("label").classList.toggle("hidden", !scopeMeta.auxVisible);
  guiConfigCodePreviewEl.textContent = formatAllConfigCode();
}

function formatAllConfigCode() {
  const lines = [];
  getAllConfigEntries().forEach(({ scope, entry }) => {
    if (entry.description) {
      lines.push(`# ${entry.description}`);
    }
    lines.push(formatConfigEntryCode(entry, scope));
    lines.push("");
  });
  return lines.join("\n").trim();
}

function getPythonUiKindMeta(kind) {
  return pythonUiKindMeta[kind] || pythonUiKindMeta.action;
}

function getPythonUiKindTranslation(kind, field) {
  const key = `gui.python-kind.${kind}.${field}`;
  const translated = t(key);

  if (translated !== key) {
    return translated;
  }

  const meta = getPythonUiKindMeta(kind);
  const fallbackByField = {
    label: meta.label,
    nameLabel: meta.nameLabel,
    namePlaceholder: meta.namePlaceholder,
    parametersLabel: meta.parametersLabel,
    parametersPlaceholder: meta.parametersPlaceholder,
    info: meta.info,
  };
  return fallbackByField[field] || "";
}

function getPythonUiKindLabel(kind) {
  return getPythonUiKindTranslation(kind, "label");
}

function parseLeadingParameterName(parameterList) {
  const trimmed = `${parameterList || ""}`.trim();

  if (!trimmed) {
    return "";
  }

  const bareMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)/);
  return bareMatch ? bareMatch[1].trim() : "";
}

function isValidPythonIdentifier(value) {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(`${value || ""}`.trim());
}

function formatPythonUiHelperName(entry) {
  return entry?.name || getPythonUiKindTranslation(entry?.kind || "action", "namePlaceholder");
}

function formatPythonUiStatementBlockValue(value) {
  const trimmed = `${value || ""}`.trim().toLowerCase();

  if (!trimmed || trimmed === "false") {
    return "False";
  }

  if (trimmed === "true") {
    return "True";
  }

  return formatRenpyQuotedString(trimmed);
}

function buildPythonMethodBlock(signature, rawBody, indentLevel, fallbackLines) {
  const lines = [indentLine(signature, indentLevel)];
  const bodyLines = splitRawLines(rawBody);
  const effectiveLines = bodyLines.length ? bodyLines : fallbackLines;

  effectiveLines.forEach((line) => {
    lines.push(indentLine(line, indentLevel + 1));
  });

  return lines;
}

function getPythonUiUsageEntries(entry) {
  if (!entry) {
    return [];
  }

  if (entry.usage) {
    return [
      {
        title: t("gui.python-usage-custom-title"),
        detail: entry.usage,
      },
    ];
  }

  switch (entry.kind) {
    case "action":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-action-where", { name: formatPythonUiHelperName(entry) }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-action-fit"),
        },
      ];
    case "barvalue":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-barvalue-where", { name: formatPythonUiHelperName(entry) }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-barvalue-fit"),
        },
      ];
    case "inputvalue":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-inputvalue-where", { name: formatPythonUiHelperName(entry) }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-inputvalue-fit"),
        },
        {
          title: t("gui.python-usage-inherited"),
          detail: t("gui.python-usage-inputvalue-inherited"),
        },
      ];
    case "displayable":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-displayable-where", { name: formatPythonUiHelperName(entry) }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-displayable-fit"),
        },
      ];
    case "statement":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-statement-where", { keyword: entry.parameters || "your_keyword" }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-statement-fit"),
        },
      ];
    case "restart_helper":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-restart-where", { name: formatPythonUiHelperName(entry) }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-restart-fit"),
        },
      ];
    case "define_screen":
      return [
        {
          title: t("gui.python-usage-where"),
          detail: t("gui.python-usage-define-screen-where", { screen: entry.defineScreenName || "python_screen" }),
        },
        {
          title: t("gui.python-usage-good-fit"),
          detail: t("gui.python-usage-define-screen-fit"),
        },
      ];
    default:
      return [];
  }
}

function formatPythonUiEntryCode(entry) {
  if (!entry) {
    return "";
  }

  const lines = [];

  if (entry.notes) {
    lines.push(`# ${entry.notes}`);
  }

  switch (entry.kind) {
    case "action": {
      lines.push("init python:");
      lines.push(indentLine(`class ${formatPythonUiHelperName(entry)}(Action):`, 1));

      if (entry.actionAlt) {
        lines.push(indentLine(`alt = ${formatGeneralValue(entry.actionAlt)}`, 2));
      } else {
        lines.push(indentLine("alt = None", 2));
      }

      if (entry.parameters) {
        lines.push(...buildPythonMethodBlock(`def __init__(self, ${entry.parameters}):`, "", 2, ["pass"]));
      }

      lines.push(...buildPythonMethodBlock("def __call__(self):", entry.actionCallBody, 2, ["return None"]));
      lines.push(...buildPythonMethodBlock("def get_sensitive(self):", "", 2, [`return ${entry.actionSensitive || "True"}`]));
      lines.push(...buildPythonMethodBlock("def get_selected(self):", "", 2, [`return ${entry.actionSelected || "False"}`]));
      lines.push(...buildPythonMethodBlock("def get_tooltip(self):", "", 2, [`return ${entry.actionTooltip || "None"}`]));
      lines.push(...buildPythonMethodBlock("def periodic(self, st):", entry.actionPeriodicBody, 2, ["return"]));
      break;
    }
    case "barvalue": {
      lines.push("init python:");
      lines.push(indentLine(`class ${formatPythonUiHelperName(entry)}(BarValue):`, 1));
      lines.push(indentLine(`alt = ${entry.barAlt ? formatGeneralValue(entry.barAlt) : "\"Bar\""}`, 2));

      if (entry.parameters) {
        lines.push(...buildPythonMethodBlock(`def __init__(self, ${entry.parameters}):`, "", 2, ["pass"]));
      }

      lines.push(...buildPythonMethodBlock("def replaces(self, other):", entry.barReplacesBody, 2, ["return"]));
      lines.push(...buildPythonMethodBlock("def periodic(self, st):", entry.barPeriodicBody, 2, ["return"]));
      lines.push(...buildPythonMethodBlock("def get_adjustment(self):", "", 2, [`return ${entry.barAdjustment || "ui.adjustment(range=100, value=0)"}`]));
      lines.push(...buildPythonMethodBlock("def get_style(self):", "", 2, [`return ${entry.barStyle || "(\"bar\", \"vbar\")"}`]));
      lines.push(...buildPythonMethodBlock("def get_tooltip(self):", "", 2, [`return ${entry.barTooltip || "None"}`]));
      break;
    }
    case "inputvalue": {
      lines.push("init python:");
      lines.push(indentLine(`class ${formatPythonUiHelperName(entry)}(InputValue):`, 1));
      lines.push(indentLine(`default = ${entry.inputDefault === "false" ? "False" : "True"}`, 2));
      lines.push(indentLine(`editable = ${entry.inputEditable === "false" ? "False" : "True"}`, 2));
      lines.push(indentLine(`returnable = ${entry.inputReturnable === "true" ? "True" : "False"}`, 2));

      if (entry.parameters) {
        lines.push(...buildPythonMethodBlock(`def __init__(self, ${entry.parameters}):`, "", 2, ["pass"]));
      }

      lines.push(...buildPythonMethodBlock("def get_text(self):", "", 2, [`return ${entry.inputGetText || "\"\""}`]));
      lines.push(...buildPythonMethodBlock("def set_text(self, s):", entry.inputSetTextBody, 2, ["pass"]));
      lines.push(...buildPythonMethodBlock("def enter(self):", entry.inputEnterBody, 2, ["return InputValue.enter(self)"]));
      break;
    }
    case "displayable": {
      const helperName = formatPythonUiHelperName(entry);
      const parameterList = entry.parameters || "child=None, **kwargs";
      const initFallback = [];

      if (/\*\*kwargs\b/.test(parameterList)) {
        initFallback.push(`super(${helperName}, self).__init__(**kwargs)`);
      } else {
        initFallback.push(`super(${helperName}, self).__init__()`);
      }

      if (/\bchild\b/.test(parameterList)) {
        initFallback.push("self.child = renpy.displayable(child) if child is not None else None");
      }

      lines.push("init python:");
      lines.push(indentLine(`class ${helperName}(renpy.Displayable):`, 1));
      lines.push(...buildPythonMethodBlock(`def __init__(self, ${parameterList}):`, entry.displayableInitBody, 2, initFallback));
      lines.push(...buildPythonMethodBlock("def render(self, width, height, st, at):", entry.displayableRenderBody, 2, [
        "render = renpy.Render(width, height)",
        "child = getattr(self, \"child\", None)",
        "if child is not None:",
        "    child_render = renpy.render(child, width, height, st, at)",
        "    render.blit(child_render, (0, 0))",
        "return render",
      ]));
      lines.push(...buildPythonMethodBlock("def event(self, ev, x, y, st):", entry.displayableEventBody, 2, ["return None"]));
      lines.push(...buildPythonMethodBlock("def per_interact(self):", entry.displayablePerInteractBody, 2, ["return"]));
      lines.push(...buildPythonMethodBlock("def visit(self):", entry.displayableVisitBody, 2, [
        "child = getattr(self, \"child\", None)",
        "return [child] if child is not None else []",
      ]));
      lines.push(...buildPythonMethodBlock("def place(self, dest, x, y, width, height, surf, main=True):", entry.displayablePlaceBody, 2, [
        "return renpy.Displayable.place(self, dest, x, y, width, height, surf, main=main)",
      ]));
      break;
    }
    case "statement": {
      const helperName = formatPythonUiHelperName(entry);
      const statementKeyword = entry.parameters || "custom_statement";
      const registerArgs = [
        formatRenpyQuotedString(statementKeyword),
        `parse=parse_${helperName}`,
        `execute=execute_${helperName}`,
        `block=${formatPythonUiStatementBlockValue(entry.statementBlock)}`,
        `init=${entry.statementInit === "true" ? "True" : "False"}`,
        `translatable=${entry.statementTranslatable === "true" ? "True" : "False"}`,
        `predict_all=${entry.statementPredictAll === "false" ? "False" : "True"}`,
      ];

      lines.push("python early:");
      lines.push(...buildPythonMethodBlock(`def parse_${helperName}(lexer):`, entry.statementParseBody, 1, ["return lexer.rest()"]));
      lines.push(...buildPythonMethodBlock(`def execute_${helperName}(parsed_object):`, entry.statementExecuteBody, 1, ["pass"]));

      if (entry.statementLintBody) {
        lines.push(...buildPythonMethodBlock(`def lint_${helperName}(parsed_object):`, entry.statementLintBody, 1, ["return"]));
        registerArgs.push(`lint=lint_${helperName}`);
      }

      if (entry.statementPredictBody) {
        lines.push(...buildPythonMethodBlock(`def predict_${helperName}(parsed_object):`, entry.statementPredictBody, 1, ["return []"]));
        registerArgs.push(`predict=predict_${helperName}`);
      }

      if (entry.statementNextBody) {
        lines.push(...buildPythonMethodBlock(`def next_${helperName}(parsed_object, *args):`, entry.statementNextBody, 1, ["return None"]));
        registerArgs.push(`next=next_${helperName}`);
      }

      if (entry.statementExecuteInitBody) {
        lines.push(...buildPythonMethodBlock(`def execute_init_${helperName}(parsed_object):`, entry.statementExecuteInitBody, 1, ["pass"]));
        registerArgs.push(`execute_init=execute_init_${helperName}`);
      }

      if (entry.statementLabel) {
        lines.push(...buildPythonMethodBlock(`def label_${helperName}(parsed_object):`, "", 1, [`return ${entry.statementLabel}`]));
        registerArgs.push(`label=label_${helperName}`);
      }

      if (entry.statementWarp) {
        lines.push(...buildPythonMethodBlock(`def warp_${helperName}(parsed_object):`, "", 1, [`return ${entry.statementWarp}`]));
        registerArgs.push(`warp=warp_${helperName}`);
      }

      if (entry.statementPostLabel) {
        lines.push(...buildPythonMethodBlock(`def post_label_${helperName}(parsed_object):`, "", 1, [`return ${entry.statementPostLabel}`]));
        registerArgs.push(`post_label=post_label_${helperName}`);
      }

      if (entry.statementPostExecuteBody) {
        lines.push(...buildPythonMethodBlock(`def post_execute_${helperName}(parsed_object):`, entry.statementPostExecuteBody, 1, ["return"]));
        registerArgs.push(`post_execute=post_execute_${helperName}`);
      }

      if (entry.statementTranslationStringsBody) {
        lines.push(...buildPythonMethodBlock(`def translation_strings_${helperName}(parsed_object):`, entry.statementTranslationStringsBody, 1, ["return []"]));
        registerArgs.push(`translation_strings=translation_strings_${helperName}`);
      }

      if (entry.statementExecuteDefaultBody) {
        lines.push(...buildPythonMethodBlock(`def execute_default_${helperName}(parsed_object):`, entry.statementExecuteDefaultBody, 1, ["pass"]));
        registerArgs.push(`execute_default=execute_default_${helperName}`);
      }

      if (entry.statementInitPriority) {
        registerArgs.push(`init_priority=${entry.statementInitPriority}`);
      }

      lines.push(indentLine(`renpy.register_statement(${registerArgs.join(", ")})`, 1));
      break;
    }
    case "restart_helper": {
      lines.push("init python:");
      const parameterList = entry.parameters || "value";
      const leadingParameter = parseLeadingParameterName(parameterList) || "value";
      const assignedValue = entry.restartValue || leadingParameter;
      lines.push(indentLine(`def ${formatPythonUiHelperName(entry)}(${parameterList}):`, 1));
      const bodyLines = [];
      if (entry.restartTarget) {
        bodyLines.push(`${entry.restartTarget} = ${assignedValue}`);
      }
      bodyLines.push(...splitRawLines(entry.restartBody));
      bodyLines.push("renpy.restart_interaction()");
      (bodyLines.length ? bodyLines : ["pass"]).forEach((line) => {
        lines.push(indentLine(line, 2));
      });
      break;
    }
    case "define_screen": {
      lines.push("init python:");
      lines.push(...buildPythonMethodBlock(`def ${formatPythonUiHelperName(entry)}(${entry.parameters || ""}):`, entry.defineBody, 1, [
        "ui.window(style=\"say_window\")",
        "ui.text(\"Python-defined screen placeholder\")",
      ]));

      const screenName = formatRenpyQuotedString(entry.defineScreenName || "python_screen");
      const modalValue = entry.defineModal === "true" ? "True" : "False";
      const zorderValue = entry.defineZorder || "0";
      const tagValue = entry.defineTag ? formatGeneralValue(entry.defineTag) : "None";
      const variantValue = entry.defineVariant ? formatGeneralValue(entry.defineVariant) : "None";
      lines.push(indentLine(`renpy.define_screen(${screenName}, ${formatPythonUiHelperName(entry)}, modal=${modalValue}, zorder=${zorderValue}, tag=${tagValue}, variant=${variantValue})`, 1));
      break;
    }
    default:
      break;
  }

  return lines.join("\n");
}

function formatAllPythonUiCode() {
  return projectState.gui.pythonUiHelpers
    .map((entry) => formatPythonUiEntryCode(entry))
    .filter(Boolean)
    .join("\n\n");
}

function renderPythonUiList() {
  const hasEntries = projectState.gui.pythonUiHelpers.length > 0;

  if (!hasEntries) {
    activePythonUiId = null;
  } else if (!getActivePythonUiEntry()) {
    activePythonUiId = projectState.gui.pythonUiHelpers[0].id;
  }

  guiPythonUiEmptyEl.classList.toggle("hidden", hasEntries);
  guiPythonUiListEl.innerHTML = projectState.gui.pythonUiHelpers.map((entry) => `
    <div class="gui-entity-card ${entry.id === activePythonUiId ? "is-active" : ""}" data-python-ui-id="${escapeHtml(entry.id)}">
      <strong>${escapeHtml(entry.name)}</strong>
      <span>${escapeHtml(getPythonUiKindLabel(entry.kind))}</span>
    </div>
  `).join("");
}

function renderPythonUiDetail() {
  const entry = getActivePythonUiEntry();
  const hasEntry = Boolean(entry);

  guiPythonUiEmptyStateEl.classList.toggle("hidden", hasEntry);
  guiPythonUiFormEl.classList.toggle("hidden", !hasEntry);

  if (!entry) {
    guiPythonUiUsageListEl.innerHTML = `<div class="gui-inline-empty">${escapeHtml(t("gui.python-no-usage-notes"))}</div>`;
    guiPythonUiCodePreviewEl.textContent = formatAllPythonUiCode();
    return;
  }

  guiPythonUiKindInput.value = entry.kind;
  guiPythonUiNameLabelEl.textContent = getPythonUiKindTranslation(entry.kind, "nameLabel");
  guiPythonUiNameInput.dataset.i18nPlaceholder = `gui.python-kind.${entry.kind}.namePlaceholder`;
  guiPythonUiNameInput.placeholder = getPythonUiKindTranslation(entry.kind, "namePlaceholder");
  guiPythonUiNameInput.value = entry.name;
  guiPythonUiParametersLabelEl.textContent = getPythonUiKindTranslation(entry.kind, "parametersLabel");
  guiPythonUiParametersInput.dataset.i18nPlaceholder = `gui.python-kind.${entry.kind}.parametersPlaceholder`;
  guiPythonUiParametersInput.placeholder = getPythonUiKindTranslation(entry.kind, "parametersPlaceholder");
  guiPythonUiParametersInput.value = entry.parameters;
  guiPythonUiUsageInput.value = entry.usage;
  guiPythonUiKindInfoEl.textContent = getPythonUiKindTranslation(entry.kind, "info");
  guiPythonUiNotesInput.value = entry.notes;

  guiPythonUiActionFieldsEl.classList.toggle("hidden", entry.kind !== "action");
  guiPythonUiBarFieldsEl.classList.toggle("hidden", entry.kind !== "barvalue");
  guiPythonUiInputFieldsEl.classList.toggle("hidden", entry.kind !== "inputvalue");
  guiPythonUiDisplayableFieldsEl.classList.toggle("hidden", entry.kind !== "displayable");
  guiPythonUiStatementFieldsEl.classList.toggle("hidden", entry.kind !== "statement");
  guiPythonUiRestartFieldsEl.classList.toggle("hidden", entry.kind !== "restart_helper");
  guiPythonUiDefineScreenFieldsEl.classList.toggle("hidden", entry.kind !== "define_screen");

  guiPythonUiActionCallBodyInput.value = entry.actionCallBody;
  guiPythonUiActionSensitiveInput.value = entry.actionSensitive;
  guiPythonUiActionSelectedInput.value = entry.actionSelected;
  guiPythonUiActionTooltipInput.value = entry.actionTooltip;
  guiPythonUiActionAltInput.value = entry.actionAlt;
  guiPythonUiActionPeriodicBodyInput.value = entry.actionPeriodicBody;

  guiPythonUiBarAdjustmentInput.value = entry.barAdjustment;
  guiPythonUiBarStyleInput.value = entry.barStyle;
  guiPythonUiBarTooltipInput.value = entry.barTooltip;
  guiPythonUiBarAltInput.value = entry.barAlt;
  guiPythonUiBarReplacesBodyInput.value = entry.barReplacesBody;
  guiPythonUiBarPeriodicBodyInput.value = entry.barPeriodicBody;

  guiPythonUiInputDefaultInput.value = entry.inputDefault;
  guiPythonUiInputEditableInput.value = entry.inputEditable;
  guiPythonUiInputReturnableInput.value = entry.inputReturnable;
  guiPythonUiInputGetTextInput.value = entry.inputGetText;
  guiPythonUiInputSetTextBodyInput.value = entry.inputSetTextBody;
  guiPythonUiInputEnterBodyInput.value = entry.inputEnterBody;

  guiPythonUiDisplayableInitBodyInput.value = entry.displayableInitBody;
  guiPythonUiDisplayableRenderBodyInput.value = entry.displayableRenderBody;
  guiPythonUiDisplayableEventBodyInput.value = entry.displayableEventBody;
  guiPythonUiDisplayablePerInteractBodyInput.value = entry.displayablePerInteractBody;
  guiPythonUiDisplayableVisitBodyInput.value = entry.displayableVisitBody;
  guiPythonUiDisplayablePlaceBodyInput.value = entry.displayablePlaceBody;

  guiPythonUiStatementBlockInput.value = entry.statementBlock;
  guiPythonUiStatementInitInput.value = entry.statementInit;
  guiPythonUiStatementTranslatableInput.value = entry.statementTranslatable;
  guiPythonUiStatementPredictAllInput.value = entry.statementPredictAll;
  guiPythonUiStatementInitPriorityInput.value = entry.statementInitPriority;
  guiPythonUiStatementParseBodyInput.value = entry.statementParseBody;
  guiPythonUiStatementExecuteBodyInput.value = entry.statementExecuteBody;
  guiPythonUiStatementLintBodyInput.value = entry.statementLintBody;
  guiPythonUiStatementPredictBodyInput.value = entry.statementPredictBody;
  guiPythonUiStatementNextBodyInput.value = entry.statementNextBody;
  guiPythonUiStatementExecuteInitBodyInput.value = entry.statementExecuteInitBody;
  guiPythonUiStatementLabelInput.value = entry.statementLabel;
  guiPythonUiStatementWarpInput.value = entry.statementWarp;
  guiPythonUiStatementPostLabelInput.value = entry.statementPostLabel;
  guiPythonUiStatementPostExecuteBodyInput.value = entry.statementPostExecuteBody;
  guiPythonUiStatementTranslationStringsBodyInput.value = entry.statementTranslationStringsBody;
  guiPythonUiStatementExecuteDefaultBodyInput.value = entry.statementExecuteDefaultBody;

  guiPythonUiRestartTargetInput.value = entry.restartTarget;
  guiPythonUiRestartValueInput.value = entry.restartValue;
  guiPythonUiRestartBodyInput.value = entry.restartBody;

  guiPythonUiDefineScreenNameInput.value = entry.defineScreenName;
  guiPythonUiDefineModalInput.value = entry.defineModal;
  guiPythonUiDefineZorderInput.value = entry.defineZorder;
  guiPythonUiDefineTagInput.value = entry.defineTag;
  guiPythonUiDefineVariantInput.value = entry.defineVariant;
  guiPythonUiDefineBodyInput.value = entry.defineBody;

  const usageEntries = getPythonUiUsageEntries(entry);
  guiPythonUiUsageListEl.innerHTML = usageEntries.length
    ? usageEntries.map((item) => `
      <div class="gui-diagnostic-card is-info">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.detail)}</span>
      </div>
    `).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.python-no-usage-notes"))}</div>`;

  guiPythonUiCodePreviewEl.textContent = formatAllPythonUiCode();
}

function renderCursorList() {
  const hasEntries = projectState.gui.cursors.length > 0;

  if (!hasEntries) {
    activeCursorId = null;
  } else if (!getActiveCursor()) {
    activeCursorId = projectState.gui.cursors[0].id;
  }

  guiCursorEmptyEl.classList.toggle("hidden", hasEntries);
  guiCursorListEl.innerHTML = projectState.gui.cursors.map((entry) => `
    <div class="gui-entity-card ${entry.id === activeCursorId ? "is-active" : ""}" data-cursor-id="${escapeHtml(entry.id)}">
      <strong>${escapeHtml(entry.name)}</strong>
      <span>${escapeHtml(getCursorKindLabel(entry.kind))}</span>
    </div>
  `).join("");
}

function getDefinedCursorNames() {
  return new Set(
    projectState.gui.cursors
      .filter((entry) => entry.kind !== "usage")
      .map((entry) => entry.name)
      .filter(Boolean),
  );
}

function getCursorKindLabel(kind) {
  const keyByKind = {
    hardware: "gui.cursor-kind.hardware",
    displayable: "gui.cursor-kind.displayable",
    usage: "gui.cursor-kind.usage",
  };
  const key = keyByKind[kind] || keyByKind.hardware;
  const translated = t(key);
  return translated === key ? kind : translated;
}

function renderCursorDetail() {
  const activeCursor = getActiveCursor();
  const hasEntry = Boolean(activeCursor);

  guiCursorEmptyStateEl.classList.toggle("hidden", hasEntry);
  guiCursorFormEl.classList.toggle("hidden", !hasEntry);

  if (!activeCursor) {
    guiCursorReferenceListEl.innerHTML = "";
    guiCursorCodePreviewEl.textContent = formatAllCursorCode();
    return;
  }

  guiCursorKindInput.value = activeCursor.kind;
  guiCursorNameInput.value = activeCursor.name;
  guiCursorStyleTargetInput.value = activeCursor.styleTarget;
  guiCursorTargetCursorInput.value = activeCursor.targetCursor;
  guiCursorImageInput.value = activeCursor.image;
  guiCursorHotspotXInput.value = activeCursor.hotspotX;
  guiCursorHotspotYInput.value = activeCursor.hotspotY;
  guiCursorFramesInput.value = activeCursor.framesExpression;
  guiCursorNoteInput.value = activeCursor.note;

  guiCursorStyleTargetField.classList.toggle("hidden", activeCursor.kind !== "usage");
  guiCursorTargetCursorField.classList.toggle("hidden", activeCursor.kind !== "usage");
  guiCursorFramesField.classList.toggle("hidden", activeCursor.kind === "usage");

  renderCursorReferenceList();
  guiCursorCodePreviewEl.textContent = formatAllCursorCode();
}

function formatAllCursorCode() {
  const hardwareEntries = projectState.gui.cursors.filter((entry) => entry.kind === "hardware");
  const displayableEntries = projectState.gui.cursors.filter((entry) => entry.kind === "displayable");
  const usageEntries = projectState.gui.cursors.filter((entry) => entry.kind === "usage");
  const lines = [];

  if (hardwareEntries.length) {
    lines.push("define config.mouse = {");
    hardwareEntries.forEach((entry, index) => {
      const mapping = entry.framesExpression.trim()
        ? entry.framesExpression.trim()
        : `[( ${formatGeneralValue(entry.image || '"gui/cursor.png"')}, ${entry.hotspotX || "0"}, ${entry.hotspotY || "0"} )]`;
      lines.push(`    ${formatRenpyQuotedString(entry.name)}: ${mapping}${index < hardwareEntries.length - 1 ? "," : ""}`);
    });
    lines.push("}");
    lines.push("");
  }

  if (displayableEntries.length) {
    const [baseEntry, ...restEntries] = displayableEntries;
    let chain = `define config.mouse_displayable = MouseDisplayable(${formatGeneralValue(baseEntry.image || '"gui/cursor.png"')}, ${baseEntry.hotspotX || "0"}, ${baseEntry.hotspotY || "0"})`;
    restEntries.forEach((entry) => {
      chain += `\n    .add(${formatRenpyQuotedString(entry.name)}, ${formatGeneralValue(entry.image || '"gui/cursor.png"')}, ${entry.hotspotX || "0"}, ${entry.hotspotY || "0"})`;
    });
    lines.push(chain);
    lines.push("");
  }

  if (usageEntries.length) {
    usageEntries.forEach((entry) => {
      lines.push(`style ${entry.styleTarget || "button"}:`);
      lines.push(`    mouse ${formatRenpyQuotedString(entry.targetCursor || entry.name)}`);
      lines.push("");
    });
  }

  return lines.join("\n").trim();
}

function renderCursorReferenceList() {
  const cursorNames = getDefinedCursorNames();
  const references = [];

  projectState.gui.styles.forEach((style) => {
    style.properties
      .filter((property) => property.key === "mouse")
      .forEach((property) => {
        references.push({
          ok: cursorNames.has(property.value) || property.value === "default",
          title: t("gui.cursor-reference-style-title", { style: style.name, cursor: property.value }),
          detail: property.prefix === "base"
            ? t("gui.cursor-reference-base-detail")
            : t("gui.cursor-reference-prefix-detail", {
              prefix: getStylePrefixLabel(stylePrefixMeta.find((prefix) => prefix.id === property.prefix)) || property.prefix,
            }),
        });
      });
  });

  projectState.gui.cursors
    .filter((entry) => entry.kind === "usage")
    .forEach((entry) => {
      references.push({
        ok: cursorNames.has(entry.targetCursor),
        title: t("gui.cursor-reference-usage-title", {
          style: entry.styleTarget || "style",
          cursor: entry.targetCursor || entry.name,
        }),
        detail: t("gui.cursor-reference-usage-detail"),
      });
    });

  if (!references.length) {
    guiCursorReferenceListEl.innerHTML = `<div class="gui-inline-empty">${escapeHtml(t("gui.cursor-no-references"))}</div>`;
    return;
  }

  guiCursorReferenceListEl.innerHTML = references.map((reference) => `
    <div class="gui-diagnostic-card ${reference.ok ? "is-info" : "is-warning"}">
      <strong>${escapeHtml(reference.title)}</strong>
      <span>${escapeHtml(reference.detail)}</span>
    </div>
  `).join("");
}

function getShaderModeLabel(mode) {
  const keyByMode = {
    default: "gui.shader-mode.default",
    style: "gui.shader-mode.style",
    callback: "gui.shader-mode.callback",
    custom: "gui.shader-mode.custom",
  };
  const key = keyByMode[mode] || keyByMode.default;
  const translated = t(key);
  return translated === key ? mode : translated;
}

function renderShaderList() {
  const hasEntries = projectState.gui.textShaders.length > 0;

  if (!hasEntries) {
    activeShaderId = null;
  } else if (!getActiveShader()) {
    activeShaderId = projectState.gui.textShaders[0].id;
  }

  guiShaderEmptyEl.classList.toggle("hidden", hasEntries);
  guiShaderListEl.innerHTML = projectState.gui.textShaders.map((entry) => `
    <div class="gui-entity-card ${entry.id === activeShaderId ? "is-active" : ""}" data-shader-id="${escapeHtml(entry.id)}">
      <strong>${escapeHtml(entry.name)}</strong>
      <span>${escapeHtml(getShaderModeLabel(entry.mode))}</span>
    </div>
  `).join("");
}

function renderShaderDetail() {
  const activeShader = getActiveShader();
  const hasEntry = Boolean(activeShader);

  guiShaderEmptyStateEl.classList.toggle("hidden", hasEntry);
  guiShaderFormEl.classList.toggle("hidden", !hasEntry);

  if (!activeShader) {
    guiShaderUsageListEl.innerHTML = "";
    guiShaderCodePreviewEl.textContent = formatAllShaderCode();
    return;
  }

  guiShaderModeInput.value = activeShader.mode;
  guiShaderNameInput.value = activeShader.name;
  guiShaderShaderSpecInput.value = activeShader.shaderSpec;
  guiShaderTargetNameInput.value = activeShader.targetName;
  guiShaderCallbackKeyInput.value = activeShader.callbackKey;
  guiShaderCallbackFunctionInput.value = activeShader.callbackFunction;
  guiShaderCustomShadersInput.value = activeShader.customShaders;
  guiShaderIncludeDefaultInput.value = activeShader.includeDefault ? "true" : "false";
  guiShaderRedrawInput.value = activeShader.redraw;

  const isDefault = activeShader.mode === "default";
  const isStyle = activeShader.mode === "style";
  const isCallback = activeShader.mode === "callback";
  const isCustom = activeShader.mode === "custom";

  guiShaderTargetNameInput.closest("label").classList.toggle("hidden", !(isStyle || isDefault));
  guiShaderCallbackKeyInput.closest("label").classList.toggle("hidden", !isCallback);
  guiShaderCallbackFunctionInput.closest("label").classList.toggle("hidden", !isCallback);
  guiShaderCustomShadersInput.closest("label").classList.toggle("hidden", !isCustom);
  guiShaderIncludeDefaultInput.closest("label").classList.toggle("hidden", !isCustom);
  guiShaderRedrawInput.closest("label").classList.toggle("hidden", !isCustom);

  renderShaderUsageList();
  guiShaderCodePreviewEl.textContent = formatAllShaderCode();
}

function formatShaderEntryCode(entry) {
  switch (entry.mode) {
    case "default":
      return `define config.default_textshader = ${formatGeneralValue(entry.shaderSpec || '"default"')}`;
    case "style":
      return `style ${entry.targetName || "default"}:\n    textshader ${formatGeneralValue(entry.shaderSpec || '"wave"')}`;
    case "callback":
      return `define config.textshader_callbacks[${formatGeneralValue(entry.callbackKey || '"default"')}] = ${entry.callbackFunction || "get_default_textshader"}`;
    case "custom": {
      const parts = [
        `renpy.register_textshader(${formatRenpyQuotedString(entry.name || "custom_shader")}`,
        `shaders=${entry.customShaders || formatGeneralValue(entry.shaderSpec || '"textshader.wave"')}`,
        `include_default=${entry.includeDefault ? "True" : "False"}`,
      ];
      if (entry.redraw) {
        parts.push(`redraw=${entry.redraw}`);
      }
      return `init python:\n    ${parts.join(", ")})`;
    }
    default:
      return "";
  }
}

function formatAllShaderCode() {
  return projectState.gui.textShaders
    .map((entry) => formatShaderEntryCode(entry))
    .filter(Boolean)
    .join("\n\n");
}

function renderShaderUsageList() {
  const entries = projectState.gui.textShaders.map((entry) => {
    let detail = "";

    switch (entry.mode) {
      case "default":
        detail = t("gui.shader-usage-default-detail");
        break;
      case "style":
        detail = t("gui.shader-usage-style-detail", { target: entry.targetName || "default" });
        break;
      case "callback":
        detail = t("gui.shader-usage-callback-detail", {
          key: entry.callbackKey || "default",
          functionName: entry.callbackFunction || "callback",
        });
        break;
      case "custom":
        detail = t("gui.shader-usage-custom-detail");
        break;
      default:
        detail = "";
    }

    return {
      title: t("gui.shader-usage-title", { name: entry.name, mode: getShaderModeLabel(entry.mode) }),
      detail,
    };
  });

  guiShaderUsageListEl.innerHTML = entries.length
    ? entries.map((entry) => `
      <div class="gui-diagnostic-card is-info">
        <strong>${escapeHtml(entry.title)}</strong>
        <span>${escapeHtml(entry.detail)}</span>
      </div>
    `).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.shader-no-usage-notes"))}</div>`;
}

function computeDiagnostics() {
  const diagnostics = [];
  const cursorNames = getDefinedCursorNames();
  const styleNames = new Set(projectState.gui.styles.map((style) => style.name));

  projectState.gui.styles.forEach((style) => {
    if (!style.properties.length && !style.propertiesExpression) {
      diagnostics.push({
        severity: "info",
        title: t("gui.diagnostics.style_empty_title", { name: style.name }),
        detail: t("gui.diagnostics.style_empty_detail"),
        snippet: formatGuiStyleCode(style),
      });
    }

    style.properties
      .filter((property) => property.key === "mouse" && property.value)
      .forEach((property) => {
        if (!cursorNames.has(property.value) && property.value !== "default") {
          diagnostics.push({
            severity: "warning",
            title: t("gui.diagnostics.style_missing_cursor_title", { style: style.name, cursor: property.value }),
            detail: t("gui.diagnostics.style_missing_cursor_detail"),
            snippet: formatGuiStyleCode(style),
          });
        }
      });
  });

  const specialMenuScreens = new Set(["main_menu", "navigation", "preferences", "save", "load", "confirm"]);

  projectState.gui.screens.forEach((screen) => {
    const nodeCount = countScreenNodes(screen.nodes);
    const isSpecialInputScreen = screen.name === "input";
    const specialInputNodes = [];
    const saySideImageNodes = [];

    if (!screen.nodes.length) {
      diagnostics.push({
        severity: "error",
        title: t("gui.diagnostics.screen_no_nodes_title", { name: screen.name }),
        detail: t("gui.diagnostics.screen_no_nodes_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    if (specialMenuScreens.has(screen.name) && !screen.tag) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.screen_missing_menu_tag_title", { name: screen.name }),
        detail: t("gui.diagnostics.screen_missing_menu_tag_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    if (nodeCount > 24) {
      diagnostics.push({
        severity: "info",
        title: t("gui.diagnostics.screen_large_title", { name: screen.name }),
        detail: t("gui.diagnostics.screen_large_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    walkScreenNodes(screen.nodes, (node) => {
      if (node.type === "input" && node.nodeId === "input") {
        specialInputNodes.push(node);
      }

      if (node.type === "add" && isSideImageExpression(node.displayable)) {
        saySideImageNodes.push(node);
      }
    });

    if (isSpecialInputScreen && !/\bprompt\b/.test(screen.parameters)) {
      diagnostics.push({
        severity: "error",
        title: t("gui.diagnostics.input_screen_missing_prompt_title", { name: screen.name }),
        detail: t("gui.diagnostics.input_screen_missing_prompt_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    if (isSpecialInputScreen && !specialInputNodes.length) {
      diagnostics.push({
        severity: "error",
        title: t("gui.diagnostics.input_screen_no_input_node_title", { name: screen.name }),
        detail: t("gui.diagnostics.input_screen_no_input_node_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    if (isSpecialInputScreen && specialInputNodes.length > 1) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.input_screen_multiple_input_nodes_title", { name: screen.name }),
        detail: t("gui.diagnostics.input_screen_multiple_input_nodes_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    if (screen.name === "say" && !saySideImageNodes.length) {
      diagnostics.push({
        severity: "info",
        title: t("gui.diagnostics.say_missing_sideimage_title"),
        detail: t("gui.diagnostics.say_missing_sideimage_detail"),
        snippet: formatGuiScreenCode(screen),
      });
    }

    walkScreenNodes(screen.nodes, (node) => {
      const meta = screenNodeMeta[node.type];

      if (!meta.supportsChildren && node.children.length) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.node_hidden_children_title", { screen: screen.name, node: node.title }),
          detail: t("gui.diagnostics.node_hidden_children_detail", { type: getScreenNodeLabel(node.type) }),
          snippet: formatGuiScreenCode(screen),
        });
      }

      if (["textbutton", "button", "imagebutton", "timer", "key"].includes(node.type)) {
        const actionExpression = formatActionExpression(node.actionKind, node.actionArgs, node.actionRaw);
        if (!actionExpression) {
          diagnostics.push({
            severity: "warning",
            title: t("gui.diagnostics.node_no_action_title", { screen: screen.name, node: node.title }),
            detail: t("gui.diagnostics.node_no_action_detail"),
            snippet: formatGuiScreenCode(screen),
          });
        }

        if (["gui.SetPreference", "gui.TogglePreference"].includes(node.actionKind)) {
          const preferenceName = parseLeadingArgumentName(node.actionArgs);

          if (!preferenceName) {
            diagnostics.push({
              severity: "warning",
              title: t("gui.diagnostics.node_missing_gui_preference_title", { screen: screen.name, node: node.title }),
              detail: t("gui.diagnostics.node_missing_gui_preference_detail"),
              snippet: formatGuiScreenCode(screen),
            });
          } else if (!getDefinedGuiPreferenceNames().has(preferenceName)) {
            diagnostics.push({
              severity: "warning",
              title: t("gui.diagnostics.node_missing_gui_preference_reference_title", {
                screen: screen.name,
                node: node.title,
                preference: preferenceName,
              }),
              detail: t("gui.diagnostics.node_missing_gui_preference_reference_detail"),
              snippet: formatGuiScreenCode(screen),
            });
          }
        }

        if (node.actionKind === "GuiRebuild") {
          diagnostics.push({
            severity: "info",
            title: t("gui.diagnostics.node_gui_rebuild_title", { screen: screen.name, node: node.title }),
            detail: t("gui.diagnostics.node_gui_rebuild_detail"),
            snippet: formatGuiScreenCode(screen),
          });
        }
      }

      if (["bar", "vbar"].includes(node.type)) {
        const valueExpression = formatValueExpression(node.valueKind, node.valueArgs, node.valueRaw);
        if (!valueExpression) {
          diagnostics.push({
            severity: "warning",
            title: t("gui.diagnostics.node_no_value_title", { screen: screen.name, node: node.title }),
            detail: t("gui.diagnostics.node_no_value_detail"),
            snippet: formatGuiScreenCode(screen),
          });
        }
      }

      if (node.type === "input") {
        const valueExpression = formatValueExpression(node.valueKind, node.valueArgs, node.valueRaw);
        const isSpecialInputNode = isSpecialInputScreen && node.nodeId === "input";

        if (!valueExpression && !isSpecialInputNode) {
          diagnostics.push({
            severity: "warning",
            title: t("gui.diagnostics.node_no_inputvalue_title", { screen: screen.name, node: node.title }),
            detail: t("gui.diagnostics.node_no_inputvalue_detail"),
            snippet: formatGuiScreenCode(screen),
          });
        }

        if (!isSpecialInputNode && [
          "VariableInputValue",
          "ScreenVariableInputValue",
          "LocalVariableInputValue",
          "FieldInputValue",
          "DictInputValue",
          "FilePageNameInputValue",
        ].includes(node.valueKind) && !node.valueArgs) {
          diagnostics.push({
            severity: "warning",
            title: t("gui.diagnostics.node_missing_inputvalue_args_title", { screen: screen.name, node: node.title }),
            detail: t("gui.diagnostics.node_missing_inputvalue_args_detail"),
            snippet: formatGuiScreenCode(screen),
          });
        }
      }

      if (["if", "showif"].includes(node.type) && !node.condition) {
        diagnostics.push({
          severity: "error",
          title: t("gui.diagnostics.node_missing_condition_title", { screen: screen.name, node: node.title }),
          detail: t("gui.diagnostics.node_missing_condition_detail"),
          snippet: formatGuiScreenCode(screen),
        });
      }

      if (node.type === "for" && (!node.variableName || !node.iterableExpression)) {
        diagnostics.push({
          severity: "error",
          title: t("gui.diagnostics.node_for_incomplete_title", { screen: screen.name, node: node.title }),
          detail: t("gui.diagnostics.node_for_incomplete_detail"),
          snippet: formatGuiScreenCode(screen),
        });
      }

      if (node.type === "use" && !node.targetScreen) {
        diagnostics.push({
          severity: "error",
          title: t("gui.diagnostics.node_no_target_screen_title", { screen: screen.name, node: node.title }),
          detail: t("gui.diagnostics.node_no_target_screen_detail"),
          snippet: formatGuiScreenCode(screen),
        });
      }

      if (node.type === "default" && (!node.defaultName || !node.defaultValue)) {
        diagnostics.push({
          severity: "error",
          title: t("gui.diagnostics.node_default_incomplete_title", { screen: screen.name, node: node.title }),
          detail: t("gui.diagnostics.node_default_incomplete_detail"),
          snippet: formatGuiScreenCode(screen),
        });
      }
    });
  });

  getAllConfigEntries().forEach(({ scope, entry }) => {
    const missingAuxValue = scope === "guiPreferences" && !getGuiPreferenceName(entry);

    if (!entry.name || !entry.value || missingAuxValue) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.config_incomplete_title", {
          scope: getConfigScopeLabel(scope),
          name: entry.name || t("gui.config-unnamed"),
        }),
        detail: scope === "guiPreferences"
          ? t("gui.diagnostics.config_gui_preference_incomplete_detail")
          : t("gui.diagnostics.config_incomplete_detail"),
        snippet: formatAllConfigCode(),
      });
    }
  });

  const definedScreenNames = new Set(projectState.gui.screens.map((screen) => screen.name));

  projectState.gui.pythonUiHelpers.forEach((entry) => {
    if (!entry.name) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_missing_name_title"),
        detail: t("gui.diagnostics.python_missing_name_detail"),
        snippet: formatAllPythonUiCode(),
      });
    }

    if (entry.name && !isValidPythonIdentifier(entry.name)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_invalid_identifier_title", { name: entry.name }),
        detail: t("gui.diagnostics.python_invalid_identifier_detail"),
        snippet: formatPythonUiEntryCode(entry),
      });
    }

    if (entry.kind === "barvalue" && !entry.barAdjustment) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_bar_missing_adjustment_title", { name: entry.name }),
        detail: t("gui.diagnostics.python_bar_missing_adjustment_detail"),
        snippet: formatPythonUiEntryCode(entry),
      });
    }

    if (entry.kind === "inputvalue" && (!entry.inputGetText || !entry.inputSetTextBody)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_input_incomplete_title", { name: entry.name }),
        detail: t("gui.diagnostics.python_input_incomplete_detail"),
        snippet: formatPythonUiEntryCode(entry),
      });
    }

    if (entry.kind === "displayable" && !entry.displayableRenderBody) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_displayable_placeholder_title", { name: entry.name }),
        detail: t("gui.diagnostics.python_displayable_placeholder_detail"),
        snippet: formatPythonUiEntryCode(entry),
      });
    }

    if (entry.kind === "statement") {
      if (!entry.parameters) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.python_statement_missing_keyword_title", { name: entry.name }),
          detail: t("gui.diagnostics.python_statement_missing_keyword_detail"),
          snippet: formatPythonUiEntryCode(entry),
        });
      }

      if (!entry.statementParseBody) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.python_statement_placeholder_parse_title", { name: entry.name }),
          detail: t("gui.diagnostics.python_statement_placeholder_parse_detail"),
          snippet: formatPythonUiEntryCode(entry),
        });
      }

      if (!entry.statementExecuteBody && !entry.statementNextBody && !entry.statementPostExecuteBody && !entry.statementExecuteDefaultBody && !entry.statementExecuteInitBody) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.python_statement_no_runtime_hook_title", { name: entry.name }),
          detail: t("gui.diagnostics.python_statement_no_runtime_hook_detail"),
          snippet: formatPythonUiEntryCode(entry),
        });
      }
    }

    if (entry.kind === "restart_helper" && !entry.restartTarget) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.python_restart_no_assignment_title", { name: entry.name }),
        detail: t("gui.diagnostics.python_restart_no_assignment_detail"),
        snippet: formatPythonUiEntryCode(entry),
      });
    }

    if (entry.kind === "define_screen") {
      if (!entry.defineScreenName) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.python_define_screen_missing_name_title", { name: entry.name }),
          detail: t("gui.diagnostics.python_define_screen_missing_name_detail"),
          snippet: formatPythonUiEntryCode(entry),
        });
      }

      if (entry.defineScreenName && definedScreenNames.has(entry.defineScreenName)) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.python_define_screen_duplicate_title", { name: entry.defineScreenName }),
          detail: t("gui.diagnostics.python_define_screen_duplicate_detail"),
          snippet: formatPythonUiEntryCode(entry),
        });
      }
    }
  });

  projectState.gui.cursors.forEach((entry) => {
    if (entry.kind !== "usage" && !entry.image && !entry.framesExpression) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.cursor_missing_image_title", { name: entry.name }),
        detail: t("gui.diagnostics.cursor_missing_image_detail"),
        snippet: formatAllCursorCode(),
      });
    }

    if (entry.kind === "usage" && entry.targetCursor && !cursorNames.has(entry.targetCursor)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.cursor_usage_missing_title", { name: entry.name, cursor: entry.targetCursor }),
        detail: t("gui.diagnostics.cursor_usage_missing_detail"),
        snippet: formatAllCursorCode(),
      });
    }
  });

  projectState.gui.textShaders.forEach((entry) => {
    if (entry.mode === "default" && !entry.shaderSpec) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.shader_missing_spec_title", { name: entry.name }),
        detail: t("gui.diagnostics.shader_missing_spec_detail"),
        snippet: formatAllShaderCode(),
      });
    }

    if (entry.mode === "style" && (!entry.shaderSpec || !entry.targetName)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.shader_style_incomplete_title", { name: entry.name }),
        detail: t("gui.diagnostics.shader_style_incomplete_detail"),
        snippet: formatAllShaderCode(),
      });
    }

    if (entry.mode === "style" && entry.targetName && !styleNames.has(entry.targetName)) {
      diagnostics.push({
        severity: "info",
        title: t("gui.diagnostics.shader_style_missing_target_title", { name: entry.name, target: entry.targetName }),
        detail: t("gui.diagnostics.shader_style_missing_target_detail"),
        snippet: formatAllShaderCode(),
      });
    }

    if (entry.mode === "callback" && (!entry.callbackKey || !entry.callbackFunction)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.shader_callback_incomplete_title", { name: entry.name }),
        detail: t("gui.diagnostics.shader_callback_incomplete_detail"),
        snippet: formatAllShaderCode(),
      });
    }

    if (entry.mode === "custom" && (!entry.name || !entry.customShaders)) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.shader_custom_incomplete_title", { name: entry.name || t("gui.shader-unnamed") }),
        detail: t("gui.diagnostics.shader_custom_incomplete_detail"),
        snippet: formatAllShaderCode(),
      });
    }
  });

  getReplayEnabledGraphs().forEach((graph) => {
    if (graph.scope && !/^\{.*\}$/.test(graph.scope)) {
      diagnostics.push({
        severity: "info",
        title: t("gui.diagnostics.replay_custom_scope_title", { name: graph.title }),
        detail: t("gui.diagnostics.replay_custom_scope_detail"),
        snippet: formatReplayMenuCode(),
      });
    }
  });

  projectState.gui.musicRooms.forEach((room) => {
    if (!room.tracks.length) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.music_no_tracks_title", { name: room.name }),
        detail: t("gui.diagnostics.music_no_tracks_detail"),
        snippet: formatMusicRoomCode(room),
      });
    }

    room.tracks.forEach((track) => {
      if (!getResolvedMusicRoomTrackSource(track)) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.music_track_missing_file_title", {
            room: room.name,
            track: getMusicRoomTrackDisplayLabel(track),
          }),
          detail: t("gui.diagnostics.music_track_missing_file_detail"),
          snippet: formatMusicRoomCode(room),
        });
      }
    });
  });

  projectState.gui.galleries.forEach((gallery) => {
    if (!gallery.buttons.length) {
      diagnostics.push({
        severity: "warning",
        title: t("gui.diagnostics.gallery_no_buttons_title", { name: gallery.name }),
        detail: t("gui.diagnostics.gallery_no_buttons_detail"),
        snippet: formatGalleryCode(gallery),
      });
    }

    gallery.buttons.forEach((button) => {
      if (!splitRawLines(button.imageLines).length) {
        diagnostics.push({
          severity: "warning",
          title: t("gui.diagnostics.gallery_button_no_images_title", {
            gallery: gallery.name,
            button: button.name,
          }),
          detail: t("gui.diagnostics.gallery_button_no_images_detail"),
          snippet: formatGalleryCode(gallery),
        });
      }
    });
  });

  return diagnostics;
}

function walkScreenNodes(nodes, callback) {
  nodes.forEach((node) => {
    callback(node);
    walkScreenNodes(node.children, callback);
  });
}

function renderActiveScreenDiagnostics() {
  const screen = getActiveScreen();

  if (!screen) {
    guiScreenDiagnosticsEl.innerHTML = "";
    return;
  }

  const diagnostics = computeDiagnostics().filter((item) => item.snippet === formatGuiScreenCode(screen));
  guiScreenDiagnosticsEl.innerHTML = diagnostics.length
    ? diagnostics.map((item) => `
      <div class="gui-diagnostic-card is-${escapeHtml(item.severity)}">
        <strong>${escapeHtml(tt(item.title))}</strong>
        <span>${escapeHtml(tt(item.detail))}</span>
      </div>
    `).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.screens-no-active-issues"))}</div>`;
}

function renderDiagnostics() {
  const diagnostics = computeDiagnostics();
  const errorCount = diagnostics.filter((item) => item.severity === "error").length;
  const warningCount = diagnostics.filter((item) => item.severity === "warning").length;
  const infoCount = diagnostics.filter((item) => item.severity === "info").length;

  guiDiagnosticsOverviewEl.innerHTML = `
    <span class="gui-property-pill">${escapeHtml(t("gui.diagnostics.errors-count", { count: errorCount }))}</span>
    <span class="gui-property-pill">${escapeHtml(t("gui.diagnostics.warnings-count", { count: warningCount }))}</span>
    <span class="gui-property-pill">${escapeHtml(t("gui.diagnostics.info-count", { count: infoCount }))}</span>
  `;

  guiDiagnosticsListEl.innerHTML = diagnostics.length
    ? diagnostics.map((item) => `
      <div class="gui-diagnostic-card is-${escapeHtml(item.severity)}">
        <strong>${escapeHtml(tt(item.title))}</strong>
        <span>${escapeHtml(tt(item.detail))}</span>
      </div>
    `).join("")
    : `<div class="gui-inline-empty">${escapeHtml(t("gui.diagnostics.empty"))}</div>`;

  guiDiagnosticsCodePreviewEl.textContent = diagnostics
    .map((item) => item.snippet)
    .filter(Boolean)
    .slice(0, 5)
    .join("\n\n") || t("gui.output.empty");
}

function renderTopbar() {
  guiProjectPathEl.textContent = projectPath || t("gui.project_path.missing");

  if (!guiSyncPillsEl) {
    return;
  }

  const missingAssets = Array.isArray(guiHealthState.data?.missingAssets) ? guiHealthState.data.missingAssets.length : 0;
  const confirmMode = guiHealthState.data?.confirmScreen?.mode || "fallback";
  const lastMainSection = getMainSectionLabel(launchMainSectionId);
  const pills = [
    {
      label: hasBridge ? t("health.bridge.connected") : t("health.bridge.offline"),
      level: hasBridge ? "good" : "bad",
    },
    {
      label: getGuiProjectSyncText(),
      level: guiProjectSyncMeta.level,
    },
    {
      label: confirmMode === "project" ? t("gui.topbar.confirm.project") : t("gui.topbar.confirm.fallback"),
      level: confirmMode === "project" ? "good" : "warn",
    },
    {
      label: missingAssets ? t("gui.topbar.assets.missing", { count: missingAssets }) : t("gui.topbar.assets.ok"),
      level: missingAssets ? "bad" : "good",
    },
    {
      label: t("gui.topbar.return_target", { section: lastMainSection }),
      level: "good",
    },
    {
      label: guiHealthState.loading
        ? t("gui.topbar.refreshing")
        : (guiHealthState.error
          ? t("gui.topbar.warning", { message: guiHealthState.error })
          : (guiHealthState.lastUpdatedAt
            ? t("gui.topbar.checked", { time: formatTimestamp(guiHealthState.lastUpdatedAt) })
            : t("gui.topbar.waiting"))),
      level: guiHealthState.error ? "warn" : "good",
    },
  ];

  guiSyncPillsEl.innerHTML = pills.map((pill) => `
    <span class="gui-sync-pill is-${escapeHtml(pill.level)}">${escapeHtml(pill.label)}</span>
  `).join("");
}

function renderNav() {
  const diagnostics = computeDiagnostics();
  guiNavButtonEls.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.guiSection === activeSectionId);
  });

  guiSectionEls.forEach((section) => {
    section.classList.toggle("hidden", section.id !== activeSectionId);
    section.classList.toggle("is-active", section.id === activeSectionId);
  });

  stylesNavCountEl.textContent = String(projectState.gui.styles.length);
  screensNavCountEl.textContent = String(projectState.gui.screens.length);
  configNavCountEl.textContent = String(getAllConfigEntries().length);
  pythonUiNavCountEl.textContent = String(projectState.gui.pythonUiHelpers.length);
  extrasNavCountEl.textContent = String(getReplayEnabledGraphs().length + projectState.gui.musicRooms.length + projectState.gui.galleries.length);
  cursorsNavCountEl.textContent = String(projectState.gui.cursors.length);
  shadersNavCountEl.textContent = String(projectState.gui.textShaders.length);
  diagnosticsNavCountEl.textContent = String(diagnostics.filter((item) => item.severity !== "info").length);
}

function render() {
  projectState = ensureProjectState(projectState);
  renderTopbar();
  renderNav();
  renderStyleList();
  renderStyleDetail();
  renderScreenList();
  renderScreenDetail();
  renderReplaySection();
  renderMusicRoomList();
  renderMusicRoomDetail();
  renderGalleryList();
  renderGalleryDetail();
  renderConfigList();
  renderConfigDetail();
  renderPythonUiList();
  renderPythonUiDetail();
  renderCursorList();
  renderCursorDetail();
  renderShaderList();
  renderShaderDetail();
  renderDiagnostics();
  applyCurrentLocale();
  window.__guiStudioHooks?.onRender?.();
}

function createEntityCardSelectionHandler(event, attributeName, setter) {
  const card = event.target.closest(`[${attributeName}]`);
  if (!card) {
    return null;
  }

  setter(card.getAttribute(attributeName));
  render();
  return card;
}

const initialGuiSectionId = guiSectionLabelById[launchGuiSectionId]
  ? launchGuiSectionId
  : (getStoredGuiSectionId() || "guiStudioSection");
activeSectionId = initialGuiSectionId;
storeGuiSectionId(initialGuiSectionId);

renderScreenTemplateOptions();
renderScreenNodeTypeOptions();
renderActionValueOptions();

guiNavButtonEls.forEach((button) => {
  button.addEventListener("click", () => {
    activeSectionId = button.dataset.guiSection;
    storeGuiSectionId(activeSectionId);
    render();
    setStatus(t("gui.status.section_opened", { section: getGuiSectionLabel(activeSectionId) }));
  });
});

guiBackButton.addEventListener("click", () => {
  const nextParams = new URLSearchParams();

  if (projectPath) {
    nextParams.set("project", projectPath);
  }

  if (bridgeUrl && bridgeToken) {
    nextParams.set("bridge", bridgeUrl);
    nextParams.set("token", bridgeToken);
  }

  nextParams.set("section", launchMainSectionId);
  nextParams.set("guiSection", activeSectionId);
  nextParams.set("returnedFrom", "gui");

  const query = nextParams.toString() ? `?${nextParams.toString()}` : "";
  window.location.href = `./index.html${query}`;
});

guiSaveButton.addEventListener("click", () => {
  setGuiProjectSyncMeta("warn", hasBridge ? "sync.gui.manual_save" : "sync.project_json.local_only");
  saveProjectState(hasBridge
    ? t("gui.status.saved")
    : t("gui.status.saved_local"));
});

newGuiStyleButton.addEventListener("click", () => {
  const nextStyle = createBlankGuiStyle();
  projectState.gui.styles.push(nextStyle);
  activeStyleId = nextStyle.id;
  activeStylePrefixId = "base";
  render();
  saveProjectState(t("gui.status.style_created", { name: nextStyle.name }));
});

guiDeleteStyleButton.addEventListener("click", () => {
  const activeStyle = getActiveStyle();
  if (!activeStyle) {
    return;
  }
  if (!window.confirm(t("gui.confirm.style_delete", { name: activeStyle.name }))) {
    setStatus(t("gui.status.style_kept", { name: activeStyle.name }));
    return;
  }
  deleteActiveStyle();
});

guiStyleFormEl.addEventListener("input", (event) => {
  if (event.target.dataset.stylePropertySource === "picker") {
    updateActiveStyleProperty(
      event.target.dataset.stylePropertyKey,
      activeStylePrefixId,
      event.target.dataset.stylePropertyType,
      event.target.value,
    );
  }
});

guiStyleFormEl.addEventListener("change", (event) => {
  const activeStyle = getActiveStyle();

  if (!activeStyle) {
    return;
  }

  if (event.target === guiStyleNameInput) {
    updateActiveStyle({ name: `${event.target.value || ""}`.trim() || activeStyle.name });
    return;
  }

  if (event.target === guiStyleParentInput) {
    updateActiveStyle({ parent: `${event.target.value || ""}`.trim() });
    return;
  }

  if (event.target === guiStyleVariantInput) {
    updateActiveStyle({ variant: event.target.value });
    return;
  }

  if (event.target === guiStyleCategoryInput) {
    updateActiveStyle({ category: event.target.value });
    return;
  }

  if (event.target === guiStylePropertiesExpressionInput) {
    updateActiveStyle({ propertiesExpression: event.target.value });
    return;
  }

  const key = event.target.dataset.stylePropertyKey;
  const type = event.target.dataset.stylePropertyType;

  if (key && type) {
    updateActiveStyleProperty(key, activeStylePrefixId, type, event.target.value);
  }
});

guiStylePrefixTabsEl.addEventListener("click", (event) => {
  const prefixButton = event.target.closest("[data-style-prefix-id]");
  if (!prefixButton) {
    return;
  }
  activeStylePrefixId = prefixButton.dataset.stylePrefixId;
  render();
  const prefix = stylePrefixMeta.find((item) => item.id === activeStylePrefixId) || stylePrefixMeta[0];
  setStatus(t("gui.status.style_prefix_switched", { prefix: getStylePrefixLabel(prefix) }));
});

guiScreenListEl.addEventListener("click", (event) => {
  const card = createEntityCardSelectionHandler(event, "data-screen-id", (value) => {
    activeScreenId = value;
    activeScreenNodeId = getFirstNodeId(getActiveScreen()?.nodes ?? []);
  });

  if (card) {
    setStatus(t("gui.status.screen_opened", { name: getActiveScreen()?.name || "" }));
  }
});

newGuiScreenButton.addEventListener("click", () => {
  const screen = createBlankGuiScreen();
  projectState.gui.screens.push(screen);
  activeScreenId = screen.id;
  activeScreenNodeId = null;
  render();
  saveProjectState(t("gui.status.screen_created", { name: screen.name }));
});

createGuiScreenFromTemplateButton.addEventListener("click", () => {
  const screen = createScreenTemplate(guiScreenTemplateInput.value);
  projectState.gui.screens.push(screen);
  activeScreenId = screen.id;
  activeScreenNodeId = getFirstNodeId(screen.nodes);
  render();
  saveProjectState(t("gui.status.screen_created_template", { name: screen.name }));
});

guiDeleteScreenButton.addEventListener("click", () => {
  const screen = getActiveScreen();
  if (!screen) {
    return;
  }
  if (!window.confirm(t("gui.confirm.screen_delete", { name: screen.name }))) {
    setStatus(t("gui.status.screen_kept", { name: screen.name }));
    return;
  }
  deleteActiveScreen();
});

[
  guiScreenNameInput,
  guiScreenParametersInput,
  guiScreenTagInput,
  guiScreenModalInput,
  guiScreenZorderInput,
  guiScreenVariantInput,
  guiScreenHeadStatementsInput,
  guiScreenNotesInput,
].forEach((input) => {
  input.addEventListener("change", () => {
    const screen = getActiveScreen();
    if (!screen) {
      return;
    }

    updateActiveScreen({
      name: guiScreenNameInput.value.trim() || screen.name,
      parameters: guiScreenParametersInput.value,
      tag: guiScreenTagInput.value.trim(),
      modal: guiScreenModalInput.value === "true",
      zorder: guiScreenZorderInput.value.trim(),
      variant: guiScreenVariantInput.value.trim(),
      headStatements: guiScreenHeadStatementsInput.value.trim(),
      notes: guiScreenNotesInput.value.trim(),
    });
  });
});

guiAddRootNodeButton.addEventListener("click", () => {
  addRootNode(guiNewScreenNodeTypeInput.value);
});

guiAddNodeAsChildButton.addEventListener("click", () => {
  addChildNode(guiNewScreenNodeTypeInput.value);
});

guiScreenNodeTreeEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-screen-node-id]");
  if (!card) {
    return;
  }
  activeScreenNodeId = card.getAttribute("data-screen-node-id");
  render();
  setStatus(t("gui.status.node_opened", { name: getActiveScreenNodeContext()?.node?.title || "" }));
});

guiScreenNodeTypeInput.addEventListener("change", () => {
  setActiveNodeType(guiScreenNodeTypeInput.value);
});

[
  guiScreenNodeTitleInput,
  guiScreenNodeStyleInput,
  guiScreenNodeIdInput,
  guiScreenNodePropertiesInput,
  guiNodeTextInput,
  guiNodeDisplayableInput,
  guiNodeHoverDisplayableInput,
  guiNodeActionKindInput,
  guiNodeActionArgsInput,
  guiNodeActionRawInput,
  guiNodeValueKindInput,
  guiNodeValueArgsInput,
  guiNodeValueRawInput,
  guiNodeInputDefaultTextInput,
  guiNodeInputAllowInput,
  guiNodeInputExcludeInput,
  guiNodeInputLengthInput,
  guiNodeInputPixelWidthInput,
  guiNodeInputMaskInput,
  guiNodeInputCopyPasteInput,
  guiNodeConditionInput,
  guiNodeVariableInput,
  guiNodeIterableInput,
  guiNodeTargetScreenInput,
  guiNodeTargetArgsInput,
  guiNodeEventInput,
  guiNodeDelayInput,
  guiNodeRepeatsInput,
  guiNodeKeyInput,
  guiNodeDefaultNameInput,
  guiNodeDefaultValueInput,
  guiNodeTransformInput,
  guiNodeGridColumnsInput,
  guiNodeGridRowsInput,
  guiNodeSidePositionsInput,
].forEach((input) => {
  input.addEventListener("change", () => {
    updateActiveScreenNode({
      title: guiScreenNodeTitleInput.value.trim() || (getActiveScreenNodeContext()?.node?.title || t("gui.screens-node-fallback-title")),
      style: guiScreenNodeStyleInput.value.trim(),
      nodeId: guiScreenNodeIdInput.value.trim(),
      propertiesExpression: guiScreenNodePropertiesInput.value,
      text: guiNodeTextInput.value.trim(),
      displayable: guiNodeDisplayableInput.value.trim(),
      hoverDisplayable: guiNodeHoverDisplayableInput.value.trim(),
      actionKind: guiNodeActionKindInput.value,
      actionArgs: guiNodeActionArgsInput.value.trim(),
      actionRaw: guiNodeActionRawInput.value.trim(),
      valueKind: guiNodeValueKindInput.value,
      valueArgs: guiNodeValueArgsInput.value.trim(),
      valueRaw: guiNodeValueRawInput.value.trim(),
      inputDefaultText: guiNodeInputDefaultTextInput.value,
      inputAllow: guiNodeInputAllowInput.value,
      inputExclude: guiNodeInputExcludeInput.value,
      inputLength: guiNodeInputLengthInput.value.trim(),
      inputPixelWidth: guiNodeInputPixelWidthInput.value.trim(),
      inputMask: guiNodeInputMaskInput.value,
      inputCopyPaste: guiNodeInputCopyPasteInput.checked,
      condition: guiNodeConditionInput.value.trim(),
      variableName: guiNodeVariableInput.value.trim(),
      iterableExpression: guiNodeIterableInput.value.trim(),
      targetScreen: guiNodeTargetScreenInput.value.trim(),
      targetArguments: guiNodeTargetArgsInput.value.trim(),
      eventName: guiNodeEventInput.value.trim(),
      delay: guiNodeDelayInput.value.trim(),
      repeats: guiNodeRepeatsInput.value === "true",
      keyName: guiNodeKeyInput.value.trim(),
      defaultName: guiNodeDefaultNameInput.value.trim(),
      defaultValue: guiNodeDefaultValueInput.value.trim(),
      transformName: guiNodeTransformInput.value.trim(),
      gridColumns: guiNodeGridColumnsInput.value.trim(),
      gridRows: guiNodeGridRowsInput.value.trim(),
      sidePositions: guiNodeSidePositionsInput.value.trim(),
    });
  });
});

guiAddChildNodeButton.addEventListener("click", () => {
  addChildNode(guiNewScreenNodeTypeInput.value);
});

guiMoveNodeUpButton.addEventListener("click", () => {
  moveActiveScreenNode("up");
});

guiMoveNodeDownButton.addEventListener("click", () => {
  moveActiveScreenNode("down");
});

guiDeleteNodeButton.addEventListener("click", () => {
  const node = getActiveScreenNodeContext()?.node;
  if (!node) {
    return;
  }
  if (!window.confirm(t("gui.confirm.node_delete", { name: node.title }))) {
    setStatus(t("gui.status.node_kept", { name: node.title }));
    return;
  }
  deleteActiveScreenNode();
});

guiConfigEntryListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-config-entry-key]");
  if (!card) {
    return;
  }
  activeConfigEntryKey = card.getAttribute("data-config-entry-key");
  render();
  setStatus(t("gui.status.config_entry_opened", {
    scope: getConfigScopeLabel(getActiveConfigEntryContext()?.scope || "config"),
  }));
});

newConfigEntryButton.addEventListener("click", () => {
  const entry = createBlankConfigEntry("config");
  projectState.gui.config.push(entry);
  activeConfigEntryKey = `config:${entry.id}`;
  render();
  saveProjectState(t("gui.status.config_entry_created", {
    scope: getConfigScopeLabel("config"),
    name: entry.name,
  }));
});

newGuiVariableEntryButton.addEventListener("click", () => {
  const entry = createBlankConfigEntry("guiVariables");
  projectState.gui.guiVariables.push(entry);
  activeConfigEntryKey = `guiVariables:${entry.id}`;
  render();
  saveProjectState(t("gui.status.config_entry_created", {
    scope: getConfigScopeLabel("guiVariables"),
    name: entry.name,
  }));
});

newGuiPreferenceEntryButton.addEventListener("click", () => {
  const entry = createBlankConfigEntry("guiPreferences");
  projectState.gui.guiPreferences.push(entry);
  activeConfigEntryKey = `guiPreferences:${entry.id}`;
  render();
  saveProjectState(t("gui.status.config_entry_created", {
    scope: getConfigScopeLabel("guiPreferences"),
    name: getGuiPreferenceName(entry),
  }));
});

newPreferenceEntryButton.addEventListener("click", () => {
  const entry = createBlankConfigEntry("preferences");
  projectState.gui.preferences.push(entry);
  activeConfigEntryKey = `preferences:${entry.id}`;
  render();
  saveProjectState(t("gui.status.config_entry_created", {
    scope: getConfigScopeLabel("preferences"),
    name: entry.name,
  }));
});

newStoreEntryButton.addEventListener("click", () => {
  const entry = createBlankConfigEntry("store");
  projectState.gui.store.push(entry);
  activeConfigEntryKey = `store:${entry.id}`;
  render();
  saveProjectState(t("gui.status.config_entry_created", {
    scope: getConfigScopeLabel("store"),
    name: entry.name,
  }));
});

guiConfigFormEl.addEventListener("change", () => {
  const context = getActiveConfigEntryContext();
  if (!context?.entry) {
    return;
  }

  maybeMoveConfigEntryToNewScope(guiConfigScopeInput.value);
  updateConfigEntry({
    name: guiConfigNameInput.value.trim() || context.entry.name,
    storePath: guiConfigStorePathInput.value.trim(),
    value: guiConfigValueInput.value.trim(),
    description: guiConfigDescriptionInput.value.trim(),
  });
});

guiDeleteConfigButton.addEventListener("click", () => {
  const context = getActiveConfigEntryContext();
  if (!context?.entry) {
    return;
  }
  if (!window.confirm(t("gui.confirm.config_entry_delete", {
    scope: getConfigScopeLabel(context.scope),
    name: context.entry.name,
  }))) {
    setStatus(t("gui.status.config_entry_kept", { name: context.entry.name }));
    return;
  }
  deleteActiveConfigEntry();
});

guiPythonUiListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-python-ui-id]");
  if (!card) {
    return;
  }
  activePythonUiId = card.getAttribute("data-python-ui-id");
  render();
  setStatus(t("gui.status.python_helper_opened", { name: getActivePythonUiEntry()?.name || "" }));
});

newGuiPythonActionButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("action");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonBarButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("barvalue");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonInputButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("inputvalue");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonDisplayableButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("displayable");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonStatementButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("statement");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonRestartButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("restart_helper");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

newGuiPythonDefineScreenButton.addEventListener("click", () => {
  const entry = createBlankPythonUiEntry("define_screen");
  projectState.gui.pythonUiHelpers.push(entry);
  activePythonUiId = entry.id;
  render();
  saveProjectState(t("gui.status.python_helper_created", { name: entry.name }));
});

guiPythonUiFormEl.addEventListener("change", () => {
  const entry = getActivePythonUiEntry();
  if (!entry) {
    return;
  }

  updateActivePythonUiEntry({
    kind: guiPythonUiKindInput.value,
    name: guiPythonUiNameInput.value.trim() || entry.name,
    parameters: guiPythonUiParametersInput.value.trim(),
    usage: guiPythonUiUsageInput.value.trim(),
    notes: guiPythonUiNotesInput.value.trim(),
    actionCallBody: guiPythonUiActionCallBodyInput.value.trim(),
    actionSensitive: guiPythonUiActionSensitiveInput.value.trim(),
    actionSelected: guiPythonUiActionSelectedInput.value.trim(),
    actionTooltip: guiPythonUiActionTooltipInput.value.trim(),
    actionAlt: guiPythonUiActionAltInput.value.trim(),
    actionPeriodicBody: guiPythonUiActionPeriodicBodyInput.value.trim(),
    barAdjustment: guiPythonUiBarAdjustmentInput.value.trim(),
    barStyle: guiPythonUiBarStyleInput.value.trim(),
    barTooltip: guiPythonUiBarTooltipInput.value.trim(),
    barAlt: guiPythonUiBarAltInput.value.trim(),
    barReplacesBody: guiPythonUiBarReplacesBodyInput.value.trim(),
    barPeriodicBody: guiPythonUiBarPeriodicBodyInput.value.trim(),
    inputDefault: guiPythonUiInputDefaultInput.value,
    inputEditable: guiPythonUiInputEditableInput.value,
    inputReturnable: guiPythonUiInputReturnableInput.value,
    inputGetText: guiPythonUiInputGetTextInput.value.trim(),
    inputSetTextBody: guiPythonUiInputSetTextBodyInput.value.trim(),
    inputEnterBody: guiPythonUiInputEnterBodyInput.value.trim(),
    displayableInitBody: guiPythonUiDisplayableInitBodyInput.value.trim(),
    displayableRenderBody: guiPythonUiDisplayableRenderBodyInput.value.trim(),
    displayableEventBody: guiPythonUiDisplayableEventBodyInput.value.trim(),
    displayablePerInteractBody: guiPythonUiDisplayablePerInteractBodyInput.value.trim(),
    displayableVisitBody: guiPythonUiDisplayableVisitBodyInput.value.trim(),
    displayablePlaceBody: guiPythonUiDisplayablePlaceBodyInput.value.trim(),
    statementBlock: guiPythonUiStatementBlockInput.value,
    statementInit: guiPythonUiStatementInitInput.value,
    statementTranslatable: guiPythonUiStatementTranslatableInput.value,
    statementPredictAll: guiPythonUiStatementPredictAllInput.value,
    statementInitPriority: guiPythonUiStatementInitPriorityInput.value.trim(),
    statementParseBody: guiPythonUiStatementParseBodyInput.value.trim(),
    statementExecuteBody: guiPythonUiStatementExecuteBodyInput.value.trim(),
    statementLintBody: guiPythonUiStatementLintBodyInput.value.trim(),
    statementPredictBody: guiPythonUiStatementPredictBodyInput.value.trim(),
    statementNextBody: guiPythonUiStatementNextBodyInput.value.trim(),
    statementExecuteInitBody: guiPythonUiStatementExecuteInitBodyInput.value.trim(),
    statementLabel: guiPythonUiStatementLabelInput.value.trim(),
    statementWarp: guiPythonUiStatementWarpInput.value.trim(),
    statementPostLabel: guiPythonUiStatementPostLabelInput.value.trim(),
    statementPostExecuteBody: guiPythonUiStatementPostExecuteBodyInput.value.trim(),
    statementTranslationStringsBody: guiPythonUiStatementTranslationStringsBodyInput.value.trim(),
    statementExecuteDefaultBody: guiPythonUiStatementExecuteDefaultBodyInput.value.trim(),
    restartTarget: guiPythonUiRestartTargetInput.value.trim(),
    restartValue: guiPythonUiRestartValueInput.value.trim(),
    restartBody: guiPythonUiRestartBodyInput.value.trim(),
    defineScreenName: guiPythonUiDefineScreenNameInput.value.trim(),
    defineModal: guiPythonUiDefineModalInput.value,
    defineZorder: guiPythonUiDefineZorderInput.value.trim(),
    defineTag: guiPythonUiDefineTagInput.value.trim(),
    defineVariant: guiPythonUiDefineVariantInput.value.trim(),
    defineBody: guiPythonUiDefineBodyInput.value.trim(),
  });
});

guiDeletePythonUiButton.addEventListener("click", () => {
  const entry = getActivePythonUiEntry();
  if (!entry) {
    return;
  }
  if (!window.confirm(t("gui.confirm.python_helper_delete", { name: entry.name }))) {
    setStatus(t("gui.status.python_helper_kept", { name: entry.name }));
    return;
  }
  deleteActivePythonUiEntry();
});

guiCursorListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-cursor-id]");
  if (!card) {
    return;
  }
  activeCursorId = card.getAttribute("data-cursor-id");
  render();
  setStatus(t("gui.status.cursor_opened", { name: getActiveCursor()?.name || "" }));
});

newHardwareCursorButton.addEventListener("click", () => {
  const entry = createBlankCursorEntry("hardware");
  projectState.gui.cursors.push(entry);
  activeCursorId = entry.id;
  render();
  saveProjectState(t("gui.status.cursor_created", { kind: getCursorKindLabel(entry.kind), name: entry.name }));
});

newDisplayableCursorButton.addEventListener("click", () => {
  const entry = createBlankCursorEntry("displayable");
  projectState.gui.cursors.push(entry);
  activeCursorId = entry.id;
  render();
  saveProjectState(t("gui.status.cursor_created", { kind: getCursorKindLabel(entry.kind), name: entry.name }));
});

newCursorUsageButton.addEventListener("click", () => {
  const entry = createBlankCursorEntry("usage");
  projectState.gui.cursors.push(entry);
  activeCursorId = entry.id;
  render();
  saveProjectState(t("gui.status.cursor_created", { kind: getCursorKindLabel(entry.kind), name: entry.name }));
});

guiCursorFormEl.addEventListener("change", () => {
  const cursor = getActiveCursor();
  if (!cursor) {
    return;
  }

  updateActiveCursor({
    kind: guiCursorKindInput.value,
    name: guiCursorNameInput.value.trim() || cursor.name,
    styleTarget: guiCursorStyleTargetInput.value.trim(),
    targetCursor: guiCursorTargetCursorInput.value.trim(),
    image: guiCursorImageInput.value.trim(),
    hotspotX: guiCursorHotspotXInput.value.trim(),
    hotspotY: guiCursorHotspotYInput.value.trim(),
    framesExpression: guiCursorFramesInput.value.trim(),
    note: guiCursorNoteInput.value.trim(),
  });
});

guiDeleteCursorButton.addEventListener("click", () => {
  const cursor = getActiveCursor();
  if (!cursor) {
    return;
  }
  if (!window.confirm(t("gui.confirm.cursor_delete", { name: cursor.name }))) {
    setStatus(t("gui.status.cursor_kept", { name: cursor.name }));
    return;
  }
  deleteActiveCursor();
});

guiShaderListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-shader-id]");
  if (!card) {
    return;
  }
  activeShaderId = card.getAttribute("data-shader-id");
  render();
  setStatus(t("gui.status.shader_opened", { name: getActiveShader()?.name || "" }));
});

newGuiShaderButton.addEventListener("click", () => {
  const entry = createBlankShaderEntry("default");
  projectState.gui.textShaders.push(entry);
  activeShaderId = entry.id;
  render();
  saveProjectState(t("gui.status.shader_created", { name: entry.name }));
});

guiShaderFormEl.addEventListener("change", () => {
  const shader = getActiveShader();
  if (!shader) {
    return;
  }

  updateActiveShader({
    mode: guiShaderModeInput.value,
    name: guiShaderNameInput.value.trim() || shader.name,
    shaderSpec: guiShaderShaderSpecInput.value.trim(),
    targetName: guiShaderTargetNameInput.value.trim(),
    callbackKey: guiShaderCallbackKeyInput.value.trim(),
    callbackFunction: guiShaderCallbackFunctionInput.value.trim(),
    customShaders: guiShaderCustomShadersInput.value.trim(),
    includeDefault: guiShaderIncludeDefaultInput.value === "true",
    redraw: guiShaderRedrawInput.value.trim(),
  });
});

guiDeleteShaderButton.addEventListener("click", () => {
  const shader = getActiveShader();
  if (!shader) {
    return;
  }
  if (!window.confirm(t("gui.confirm.shader_delete", { name: shader.name }))) {
    setStatus(t("gui.status.shader_kept", { name: shader.name }));
    return;
  }
  deleteActiveShader();
});

guiReplayFormEl.addEventListener("change", () => {
  updateReplayMenu({
    screenName: guiReplayScreenNameInput.value.trim() || defaultGuiState.replayMenu.screenName,
    menuLabel: guiReplayMenuLabelInput.value.trim() || defaultGuiState.replayMenu.menuLabel,
    title: guiReplayTitleInput.value.trim() || defaultGuiState.replayMenu.title,
    returnAction: guiReplayReturnActionInput.value.trim() || defaultGuiState.replayMenu.returnAction,
    tagMenu: guiReplayTagMenuInput.checked,
    emptyText: guiReplayEmptyTextInput.value.trim() || defaultGuiState.replayMenu.emptyText,
  });
});

guiMusicRoomListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-music-room-id]");
  if (!card) {
    return;
  }
  activeMusicRoomId = card.getAttribute("data-music-room-id");
  render();
  setStatus(t("gui.status.music_room_opened", { name: getActiveMusicRoom()?.name || "" }));
});

newGuiMusicRoomButton.addEventListener("click", () => {
  const room = createBlankMusicRoom();
  projectState.gui.musicRooms.push(room);
  activeMusicRoomId = room.id;
  render();
  saveProjectState(t("gui.status.music_room_created", { name: room.name }));
});

guiMusicRoomFormEl.addEventListener("change", (event) => {
  if (event.target.closest("[data-music-track-id]")) {
    return;
  }

  const room = getActiveMusicRoom();
  if (!room) {
    return;
  }

  updateActiveMusicRoom({
    name: guiMusicRoomNameInput.value.trim() || room.name,
    instanceName: guiMusicRoomInstanceInput.value.trim() || room.instanceName,
    screenName: guiMusicRoomScreenInput.value.trim() || room.screenName,
    menuLabel: guiMusicRoomMenuLabelInput.value.trim() || room.menuLabel,
    channel: guiMusicRoomChannelInput.value.trim() || "music",
    fadeout: guiMusicRoomFadeoutInput.value.trim(),
    fadein: guiMusicRoomFadeinInput.value.trim(),
    stopAction: guiMusicRoomRestoreActionInput.value.trim(),
    loop: guiMusicRoomLoopInput.checked,
    singleTrack: guiMusicRoomSingleTrackInput.checked,
    shuffle: guiMusicRoomShuffleInput.checked,
    showVolumeSlider: guiMusicRoomShowVolumeInput.checked,
    autoPlay: guiMusicRoomAutoPlayInput.checked,
  });
});

guiMusicRoomAddTrackButton.addEventListener("click", () => {
  const room = getActiveMusicRoom();
  if (!room) {
    return;
  }
  room.tracks.push(createBlankMusicRoomTrack());
  render();
  saveProjectState(t("gui.status.music_track_added", { name: room.name }));
});

guiMusicRoomTrackListEl.addEventListener("change", (event) => {
  const trackCard = event.target.closest("[data-music-track-id]");
  if (!trackCard) {
    return;
  }

  const trackId = trackCard.getAttribute("data-music-track-id");
  const field = event.target.dataset.musicTrackField;

  if (!trackId || !field) {
    return;
  }

  const patch = field === "alwaysUnlocked"
    ? { [field]: event.target.checked }
    : { [field]: `${event.target.value || ""}`.trim() };

  updateMusicRoomTrack(trackId, patch);
});

guiMusicRoomTrackListEl.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-music-track-action='delete']");
  if (!deleteButton) {
    return;
  }

  const trackCard = event.target.closest("[data-music-track-id]");
  const trackId = trackCard?.getAttribute("data-music-track-id");
  const room = getActiveMusicRoom();
  const track = room?.tracks.find((entry) => entry.id === trackId);

  if (!trackId || !track) {
    return;
  }

  if (!window.confirm(t("gui.confirm.music_track_delete", { name: getMusicRoomTrackDisplayLabel(track) }))) {
    setStatus(t("gui.status.music_track_kept", { name: getMusicRoomTrackDisplayLabel(track) }));
    return;
  }

  deleteMusicRoomTrack(trackId);
});

guiDeleteMusicRoomButton.addEventListener("click", () => {
  const room = getActiveMusicRoom();
  if (!room) {
    return;
  }
  if (!window.confirm(t("gui.confirm.music_room_delete", { name: room.name }))) {
    setStatus(t("gui.status.music_room_kept", { name: room.name }));
    return;
  }
  deleteActiveMusicRoom();
});

guiGalleryListEl.addEventListener("click", (event) => {
  const card = event.target.closest("[data-gallery-id]");
  if (!card) {
    return;
  }
  activeGalleryId = card.getAttribute("data-gallery-id");
  render();
  setStatus(t("gui.status.gallery_opened", { name: getActiveGallery()?.name || "" }));
});

newGuiGalleryButton.addEventListener("click", () => {
  const gallery = createBlankGallery();
  projectState.gui.galleries.push(gallery);
  activeGalleryId = gallery.id;
  render();
  saveProjectState(t("gui.status.gallery_created", { name: gallery.name }));
});

guiGalleryFormEl.addEventListener("change", (event) => {
  if (event.target.closest("[data-gallery-button-id]")) {
    return;
  }

  const gallery = getActiveGallery();
  if (!gallery) {
    return;
  }

  updateActiveGallery({
    name: guiGalleryNameInput.value.trim() || gallery.name,
    instanceName: guiGalleryInstanceInput.value.trim() || gallery.instanceName,
    screenName: guiGalleryScreenInput.value.trim() || gallery.screenName,
    menuLabel: guiGalleryMenuLabelInput.value.trim() || gallery.menuLabel,
    background: guiGalleryBackgroundInput.value.trim(),
    columns: guiGalleryColumnsInput.value.trim() || "3",
    transition: guiGalleryTransitionInput.value.trim(),
    slideshowDelay: guiGallerySlideshowDelayInput.value.trim(),
    tagMenu: guiGalleryTagMenuInput.checked,
    navigation: guiGalleryNavigationInput.checked,
    spanButtons: guiGallerySpanButtonsInput.checked,
    unlockedAdvance: guiGalleryUnlockedAdvanceInput.checked,
    lockedButton: guiGalleryLockedButtonInput.value.trim(),
    hoverBorder: guiGalleryHoverBorderInput.value.trim(),
    idleBorder: guiGalleryIdleBorderInput.value.trim(),
  });
});

guiGalleryAddButtonButton.addEventListener("click", () => {
  const gallery = getActiveGallery();
  if (!gallery) {
    return;
  }
  gallery.buttons.push(createBlankGalleryButton());
  render();
  saveProjectState(t("gui.status.gallery_button_added", { name: gallery.name }));
});

guiGalleryButtonListEl.addEventListener("change", (event) => {
  const buttonCard = event.target.closest("[data-gallery-button-id]");
  if (!buttonCard) {
    return;
  }

  const buttonId = buttonCard.getAttribute("data-gallery-button-id");
  const field = event.target.dataset.galleryButtonField;

  if (!buttonId || !field) {
    return;
  }

  const patch = field === "autoUnlock"
    ? { [field]: event.target.checked }
    : { [field]: event.target.value };

  updateGalleryButton(buttonId, patch);
});

guiGalleryButtonListEl.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-gallery-button-action='delete']");
  if (!deleteButton) {
    return;
  }

  const buttonCard = event.target.closest("[data-gallery-button-id]");
  const buttonId = buttonCard?.getAttribute("data-gallery-button-id");
  const gallery = getActiveGallery();
  const button = gallery?.buttons.find((entry) => entry.id === buttonId);

  if (!buttonId || !button) {
    return;
  }

  if (!window.confirm(t("gui.confirm.gallery_button_delete", { name: button.name }))) {
    setStatus(t("gui.status.gallery_button_kept", { name: button.name }));
    return;
  }

  deleteGalleryButton(buttonId);
});

guiDeleteGalleryButton.addEventListener("click", () => {
  const gallery = getActiveGallery();
  if (!gallery) {
    return;
  }
  if (!window.confirm(t("gui.confirm.gallery_delete", { name: gallery.name }))) {
    setStatus(t("gui.status.gallery_kept", { name: gallery.name }));
    return;
  }
  deleteActiveGallery();
});

if (guiLocaleSelect) {
  syncLocaleControl();
  guiLocaleSelect.addEventListener("change", (event) => {
    i18n.setLocale(event.target.value);
  });
}

if (guiNavNoteDismissButton) {
  guiNavNoteDismissButton.addEventListener("click", () => {
    window.localStorage.setItem(guiNavNoteDismissedKey, "true");
    syncGuiNavNoteVisibility();
  });
}

window.addEventListener("visual-editor-locale-changed", () => {
  renderScreenTemplateOptions();
  renderScreenNodeTypeOptions();
  render();
});

function formatFullGuiRpyCode() {
  const gui = normalizeGuiState(projectState.gui);
  const formatScope = (entries, scope) => {
    const out = [];
    (Array.isArray(entries) ? entries : []).forEach((entry) => {
      if (!entry || !`${entry.name || ""}`.trim()) return;
      if (entry.description) out.push(`# ${entry.description}`);
      out.push(formatConfigEntryCode(entry, scope));
      out.push("");
    });
    return out.join("\n").trim();
  };

  const metaSize = gui.visualMeta?.screenSize;
  const initW = Number(metaSize?.width) || 0;
  const initH = Number(metaSize?.height) || 0;
  const guiInitBlock = (initW >= 320 && initH >= 240)
    ? [
      "init python:",
      `    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (${initW}, ${initH}):`,
      `        gui.init(${initW}, ${initH})`,
    ].join("\n")
    : "";

  const phaseMinus2 = [
    guiInitBlock,
    formatScope(gui.guiVariables, "guiVariables"),
    formatScope(gui.guiPreferences, "guiPreferences"),
  ].filter(Boolean).join("\n\n");

  const phaseMinus1 = [
    (gui.styles || []).map(formatGuiStyleCode).filter(Boolean).join("\n\n"),
    (gui.screens || []).map(formatGuiScreenCode).filter(Boolean).join("\n\n"),
  ].filter(Boolean).join("\n\n");

  const phaseZero = [
    formatScope(gui.config, "config"),
    formatScope(gui.preferences, "preferences"),
    formatScope(gui.store, "store"),
    formatAllPythonUiCode(),
    formatAllCursorCode(),
    formatAllShaderCode(),
    formatReplayMenuCode(),
    (gui.musicRooms || []).map(formatMusicRoomCode).filter(Boolean).join("\n\n"),
    (gui.galleries || []).map(formatGalleryCode).filter(Boolean).join("\n\n"),
  ].filter(Boolean).join("\n\n");

  const blocks = [
    "# This file was generated by Ren'Py Visual Editor.",
    "# Do not edit this file by hand unless you also update visual_editor/project.json.",
    "",
  ];
  if (phaseMinus2) blocks.push(`init offset = -2\n\n${phaseMinus2}`);
  if (phaseMinus1) blocks.push(`init offset = -1\n\n${phaseMinus1}`);
  if (phaseZero) blocks.push(`init offset = 0\n\n${phaseZero}`);
  return blocks.join("\n\n").trim() + "\n";
}

window.__guiStudio = {
  getState: () => projectState,
  saveProjectState,
  render,
  setStatus,
  formatFullGuiRpyCode,
  formatGuiScreenCode,
  createBlankScreen: () => createBlankScreen(),
  normalizeGuiScreen,
  getActiveSectionId: () => activeSectionId,
  setActiveSection(sectionId) {
    if (!guiSectionLabelById[sectionId]) return;
    activeSectionId = sectionId;
    storeGuiSectionId(activeSectionId);
    render();
  },
  openScreenInTree(screenName) {
    const match = (projectState?.gui?.screens || []).find((s) => s.name === screenName);
    if (match) {
      activeScreenId = match.id;
      activeScreenNodeId = getFirstNodeId(match.nodes || []);
    }
    activeSectionId = "screensSection";
    storeGuiSectionId(activeSectionId);
    render();
  },
  getBridgeConfig: () => ({ bridgeUrl, bridgeToken, projectPath, hasBridge }),
  callBridge,
};

applyCurrentLocale();
syncGuiNavNoteVisibility();
render();
setStatus(t("gui.status.ready"));
hydrateProjectStateFromBridge();
