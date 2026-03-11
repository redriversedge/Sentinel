// Prompt Registry - manages all 10 Wall Street analysis modes
import basePhilosophy from './basePhilosophy';
import goldmanScreener from './goldmanScreener';
import morganStanleyDCF from './morganStanleyDCF';
import bridgewaterRisk from './bridgewaterRisk';
import jpmorganEarnings from './jpmorganEarnings';
import blackrockPortfolio from './blackrockPortfolio';
import citadelTechnical from './citadelTechnical';
import harvardDividend from './harvardDividend';
import bainCompetitive from './bainCompetitive';
import renTechPatterns from './renTechPatterns';
import mckinseyMacro from './mckinseyMacro';

export const MODES = [
  goldmanScreener,
  morganStanleyDCF,
  bridgewaterRisk,
  jpmorganEarnings,
  blackrockPortfolio,
  citadelTechnical,
  harvardDividend,
  bainCompetitive,
  renTechPatterns,
  mckinseyMacro
];

export const BASE_PROMPT = basePhilosophy;

export function getModeById(id) {
  return MODES.find((m) => m.id === id) || null;
}

// Get modes relevant to current context
export function getModesForContext(context) {
  if (context === 'stock') {
    return MODES.filter((m) => ['goldman-screener', 'morgan-dcf', 'jpmorgan-earnings', 'citadel-technical', 'bain-competitive', 'rentech-patterns'].includes(m.id));
  }
  if (context === 'portfolio') {
    return MODES.filter((m) => ['bridgewater-risk', 'blackrock-portfolio', 'harvard-dividend'].includes(m.id));
  }
  if (context === 'macro') {
    return MODES.filter((m) => m.id === 'mckinsey-macro');
  }
  return MODES;
}

// Build the complete prompt for a mode
export function buildPrompt(modeId, userContext = {}) {
  const mode = getModeById(modeId);
  if (!mode) return basePhilosophy.buildSystemPrompt(userContext);
  return mode.buildSystemPrompt(userContext);
}

// Build the user message with auto-filled context
export function buildUserMessage(modeId, inputs = {}) {
  const mode = getModeById(modeId);
  if (!mode || !mode.buildUserMessage) return '';
  return mode.buildUserMessage(inputs);
}

// Get required inputs for a mode
export function getRequiredInputs(modeId) {
  const mode = getModeById(modeId);
  return mode?.requiredInputs || [];
}
