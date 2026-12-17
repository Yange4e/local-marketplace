import path from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT='C:/Users/ALIBI/Desktop/local-marketplace/local-marketplace';
const SKILL='C:/Users/ALIBI/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const {finalizePresentation}=await import(pathToFileURL(path.join(SKILL,'container_tools','artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({
  workspaceDir:ROOT,
  candidatePath:path.join(ROOT,'.codex-build','Local_Market_Қорғау.draft.pptx'),
  finalPath:path.join(ROOT,'deliverables','Local_Market_Presentation_v2.pptx'),
  pythonExecutable:'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe',
  integrityValidatorPath:path.join(SKILL,'container_tools','inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(SKILL,'container_tools','inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--validate-heading-fit'],
  explicitTotalSlideCount:14,
  requiredNativeTableOwnerSlides:[],
  requiredNativeChartOwnerSlides:[],
  fontPolicy:{basis:'design',families:['Arial']},
  verifyArtifactToolImport:true,
  receiptPath:path.join(ROOT,'.codex-build','Local_Market_Presentation_v2.validation.json'),
});
console.log(JSON.stringify(result,null,2));
