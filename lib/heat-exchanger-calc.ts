// Shell-and-Tube Heat Exchanger rigorous calculations
// Based on Kern method and Bell-Delaware method correlations

import type { Substance } from './substances'
import {
  cpLiquid,
  liquidDensity,
  liquidViscosity,
  liquidThermalConductivity,
  prandtlLiquid,
} from './thermodynamics'

export interface HeatExchangerInput {
  // Hot fluid
  hotFluid: Substance
  hotFlowRate: number // kg/s
  hotTin: number // K
  hotTout: number // K (target)
  hotPressure: number // Pa

  // Cold fluid
  coldFluid: Substance
  coldFlowRate: number // kg/s
  coldTin: number // K
  coldTout: number // K (target or calculated)
  coldPressure: number // Pa

  // Geometry
  tubeOD: number // m (outer diameter)
  tubeID: number // m (inner diameter)
  tubeLength: number // m
  tubePitch: number // m
  pitchLayout: '30' | '45' | '60' | '90' // degrees
  nPasses: number // tube passes
  shellID: number // m
  baffleSpacing: number // m
  baffleCut: number // % (typically 25%)
  foulingHot: number // m²·K/W
  foulingCold: number // m²·K/W
  tubeMaterial: string
  tubeWallConductivity: number // W/(m·K)
}

export interface HeatExchangerResult {
  // Thermal results
  Q: number // Heat duty (W)
  LMTD: number // Log mean temperature difference (K)
  F: number // LMTD correction factor
  Uo: number // Overall heat transfer coefficient (W/(m²·K))
  Uc: number // Clean overall HTC (W/(m²·K))
  hi: number // Tube-side HTC (W/(m²·K))
  ho: number // Shell-side HTC (W/(m²·K))
  Ao: number // Required area (m²)

  // Geometry results
  nTubes: number
  tubeLength: number // m
  shellID: number // m
  nBaffles: number
  effectiveArea: number // m² (actual area)

  // Pressure drops
  deltaPTube: number // Pa
  deltaPShell: number // Pa

  // Performance
  effectiveness: number
  overDesignFactor: number // %
  Re_tube: number
  Re_shell: number

  // Velocities
  velocityTube: number // m/s
  velocityShell: number // m/s

  // Temperatures
  hotTin: number
  hotTout: number
  coldTin: number
  coldTout: number
}

// LMTD for counter-current flow
function calculateLMTD(
  ThIn: number,
  ThOut: number,
  TcIn: number,
  TcOut: number
): number {
  const dT1 = ThIn - TcOut
  const dT2 = ThOut - TcIn

  if (Math.abs(dT1 - dT2) < 0.01) return dT1

  if (dT1 <= 0 || dT2 <= 0) return Math.abs(dT1 + dT2) / 2

  return (dT1 - dT2) / Math.log(dT1 / dT2)
}

// LMTD correction factor (Bowman-Mueller-Nagle)
function lmtdCorrectionFactor(
  ThIn: number,
  ThOut: number,
  TcIn: number,
  TcOut: number,
  nShellPasses: number = 1,
  _nTubePasses: number = 2
): number {
  const Rval = (ThIn - ThOut) / (TcOut - TcIn)
  const Pval = (TcOut - TcIn) / (ThIn - TcIn)

  if (Math.abs(Rval - 1.0) < 0.01) {
    // Special case R=1
    const F =
      (Pval * Math.sqrt(2)) /
      ((1 - Pval) *
        Math.log(
          (2 - Pval * (2 - Math.sqrt(2))) /
            (2 - Pval * (2 + Math.sqrt(2)))
        ))
    return Math.min(Math.max(F, 0.5), 1.0)
  }

  const S = Math.sqrt(Rval ** 2 + 1) / (Rval - 1)
  const W =
    ((1 - Pval * Rval) / (1 - Pval)) ** (1 / nShellPasses)

  const F =
    (S * Math.log(W)) /
    Math.log((1 + W - S + S * W) / (1 + W + S - S * W))

  return Math.min(Math.max(F, 0.5), 1.0)
}

// Tube-side heat transfer coefficient (Dittus-Boelter / Sieder-Tate)
function tubeSideHTC(
  fluid: Substance,
  flowRate: number,
  nTubes: number,
  nPasses: number,
  tubeID: number,
  T: number
): { hi: number; Re: number; velocity: number } {
  const Tavg = T
  const rho = liquidDensity(fluid, Tavg)
  const mu = liquidViscosity(fluid, Tavg)
  const k = liquidThermalConductivity(fluid, Tavg)
  const Pr = prandtlLiquid(fluid, Tavg)

  const tubesPerPass = Math.max(nTubes / nPasses, 1)
  const Atube = (Math.PI / 4) * tubeID ** 2 * tubesPerPass
  const velocity = flowRate / (rho * Atube)
  const Re = (rho * velocity * tubeID) / mu

  let Nu: number
  if (Re > 10000) {
    // Dittus-Boelter (turbulent)
    Nu = 0.023 * Re ** 0.8 * Pr ** 0.4
  } else if (Re > 2300) {
    // Transition zone - Gnielinski
    const f = (0.790 * Math.log(Re) - 1.64) ** -2
    Nu = (f / 8) * (Re - 1000) * Pr / (1 + 12.7 * Math.sqrt(f / 8) * (Pr ** (2/3) - 1))
  } else {
    // Laminar
    Nu = 3.66
  }

  const hi = (Nu * k) / tubeID
  return { hi, Re, velocity }
}

// Shell-side heat transfer coefficient (Kern method)
function shellSideHTC(
  fluid: Substance,
  flowRate: number,
  shellID: number,
  tubeOD: number,
  tubePitch: number,
  baffleSpacing: number,
  T: number
): { ho: number; Re: number; velocity: number } {
  const Tavg = T
  const rho = liquidDensity(fluid, Tavg)
  const mu = liquidViscosity(fluid, Tavg)
  const k = liquidThermalConductivity(fluid, Tavg)
  const Pr = prandtlLiquid(fluid, Tavg)

  // Shell-side cross flow area
  const clearance = tubePitch - tubeOD
  const As = (shellID * clearance * baffleSpacing) / tubePitch

  const velocity = flowRate / (rho * As)

  // Equivalent diameter (Kern method for triangular pitch)
  const De =
    (4 * (0.5 * tubePitch * 0.866 * tubePitch - (Math.PI / 8) * tubeOD ** 2)) /
    (0.5 * Math.PI * tubeOD)

  const Re = (rho * velocity * De) / mu

  // Kern correlation
  const jH = 0.36 * Re ** -0.55
  const Nu = jH * Re * Pr ** (1 / 3)

  const ho = (Nu * k) / De

  return { ho, Re, velocity }
}

// Estimate number of tubes
function estimateTubeCount(
  shellID: number,
  tubeOD: number,
  tubePitch: number,
  nPasses: number
): number {
  const CTP = nPasses === 1 ? 0.93 : nPasses === 2 ? 0.90 : 0.85
  const CL = 1.0 // for triangular pitch
  const Nt = (CTP * CL * Math.PI * shellID ** 2) / (4 * tubePitch ** 2)
  return Math.max(Math.floor(Nt), 4)
}

// Shell-side pressure drop (Kern method)
function shellPressureDrop(
  fluid: Substance,
  flowRate: number,
  shellID: number,
  tubeOD: number,
  tubePitch: number,
  baffleSpacing: number,
  tubeLength: number,
  T: number
): number {
  const rho = liquidDensity(fluid, T)
  const mu = liquidViscosity(fluid, T)

  const clearance = tubePitch - tubeOD
  const As = (shellID * clearance * baffleSpacing) / tubePitch
  const velocity = flowRate / (rho * As)

  const De =
    (4 * (0.5 * tubePitch * 0.866 * tubePitch - (Math.PI / 8) * tubeOD ** 2)) /
    (0.5 * Math.PI * tubeOD)

  const Re = (rho * velocity * De) / mu
  const f = Math.exp(0.576 - 0.19 * Math.log(Re))
  const Nb = Math.floor(tubeLength / baffleSpacing) - 1

  return f * (Nb + 1) * rho * velocity ** 2 / 2
}

// Tube-side pressure drop
function tubePressureDrop(
  fluid: Substance,
  flowRate: number,
  nTubes: number,
  nPasses: number,
  tubeID: number,
  tubeLength: number,
  T: number
): number {
  const rho = liquidDensity(fluid, T)
  const mu = liquidViscosity(fluid, T)

  const tubesPerPass = Math.max(nTubes / nPasses, 1)
  const Atube = (Math.PI / 4) * tubeID ** 2 * tubesPerPass
  const velocity = flowRate / (rho * Atube)
  const Re = (rho * velocity * tubeID) / mu

  let f: number
  if (Re > 2100) {
    f = 0.046 * Re ** -0.2
  } else {
    f = 16 / Re
  }

  const dPFriction = 4 * f * (tubeLength / tubeID) * nPasses * (rho * velocity ** 2) / 2
  const dPReturn = 4 * nPasses * (rho * velocity ** 2) / 2

  return dPFriction + dPReturn
}

export function calculateHeatExchanger(
  input: HeatExchangerInput
): HeatExchangerResult {
  const {
    hotFluid,
    hotFlowRate,
    hotTin,
    hotTout,
    coldFluid,
    coldFlowRate,
    coldTin,
    tubeOD,
    tubeID,
    tubeLength,
    tubePitch,
    nPasses,
    shellID,
    baffleSpacing,
    foulingHot,
    foulingCold,
    tubeWallConductivity,
  } = input

  // Heat duty
  const cpHotAvg = cpLiquid(hotFluid, (hotTin + hotTout) / 2) / hotFluid.molarMass
  const Q = hotFlowRate * cpHotAvg * (hotTin - hotTout)

  // Cold side outlet temperature
  const cpColdAvg = cpLiquid(coldFluid, (coldTin + coldTin + 30) / 2) / coldFluid.molarMass
  const coldTout = coldTin + Q / (coldFlowRate * cpColdAvg)

  // LMTD and correction factor
  const LMTD = calculateLMTD(hotTin, hotTout, coldTin, coldTout)
  const F = lmtdCorrectionFactor(hotTin, hotTout, coldTin, coldTout, 1, nPasses)

  // Number of tubes
  const nTubes = estimateTubeCount(shellID, tubeOD, tubePitch, nPasses)

  // Average temperatures
  const Thavg = (hotTin + hotTout) / 2
  const Tcavg = (coldTin + coldTout) / 2

  // Heat transfer coefficients
  const tubeResult = tubeSideHTC(coldFluid, coldFlowRate, nTubes, nPasses, tubeID, Tcavg)
  const shellResult = shellSideHTC(hotFluid, hotFlowRate, shellID, tubeOD, tubePitch, baffleSpacing, Thavg)

  const { hi, Re: Re_tube, velocity: velocityTube } = tubeResult
  const { ho, Re: Re_shell, velocity: velocityShell } = shellResult

  // Overall heat transfer coefficient (dirty)
  const Rw = (tubeOD * Math.log(tubeOD / tubeID)) / (2 * tubeWallConductivity)
  const Uo =
    1 /
    (1 / ho + foulingHot + Rw + (foulingCold * tubeOD) / tubeID + (tubeOD / tubeID) / hi)

  // Clean overall HTC
  const Uc = 1 / (1 / ho + Rw + (tubeOD / tubeID) / hi)

  // Required area
  const Ao = Q / (Uo * F * LMTD)

  // Actual area
  const effectiveArea = nTubes * Math.PI * tubeOD * tubeLength

  // Pressure drops
  const deltaPTube = tubePressureDrop(
    coldFluid, coldFlowRate, nTubes, nPasses, tubeID, tubeLength, Tcavg
  )
  const deltaPShell = shellPressureDrop(
    hotFluid, hotFlowRate, shellID, tubeOD, tubePitch, baffleSpacing, tubeLength, Thavg
  )

  // Number of baffles
  const nBaffles = Math.max(Math.floor(tubeLength / baffleSpacing) - 1, 1)

  // Effectiveness
  const Cmin = Math.min(
    hotFlowRate * cpHotAvg,
    coldFlowRate * cpColdAvg
  )
  const Cmax = Math.max(
    hotFlowRate * cpHotAvg,
    coldFlowRate * cpColdAvg
  )
  const effectiveness = Q / (Cmin * (hotTin - coldTin))

  // Over-design factor
  const overDesignFactor = ((effectiveArea - Ao) / Ao) * 100

  return {
    Q,
    LMTD,
    F,
    Uo,
    Uc,
    hi,
    ho,
    Ao,
    nTubes,
    tubeLength,
    shellID,
    nBaffles,
    effectiveArea,
    deltaPTube,
    deltaPShell,
    effectiveness,
    overDesignFactor,
    Re_tube,
    Re_shell,
    velocityTube,
    velocityShell,
    hotTin,
    hotTout,
    coldTin,
    coldTout,
  }
}
