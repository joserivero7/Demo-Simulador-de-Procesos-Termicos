// Cooling Tower rigorous calculations
// Based on Merkel method and Poppe method

import {
  saturationHumidity,
  moistAirEnthalpy,
  wetBulbTemperature,
  airDensity,
  cpLiquid,
  liquidDensity,
  vaporPressure,
} from './thermodynamics'
import { getSubstanceById, type Substance } from './substances'

export type CoolingTowerType = 'counter-current' | 'cross-flow'
export type DraftType = 'mechanical-induced' | 'mechanical-forced' | 'natural'
export type FillType = 'splash' | 'film' | 'trickle'

export interface CoolingTowerInput {
  // Water conditions
  waterFlowRate: number // kg/s
  waterTin: number // K (hot water in)
  waterTout: number // K (cold water out, target)

  // Air conditions
  airTdb: number // K (dry-bulb temperature)
  airRH: number // relative humidity (0-1)
  airPressure: number // Pa (atmospheric)

  // Design parameters
  towerType: CoolingTowerType
  draftType: DraftType
  fillType: FillType
  fillHeight: number // m
  towerCrossSection: number // m² (cross-sectional area)

  // Performance characteristics
  KaV_L: number // Merkel number (characteristic of fill, typically 0.5-2.5)

  // Fan parameters (for mechanical draft)
  fanPower: number // kW (0 for natural draft)
}

export interface CoolingTowerResult {
  // Thermal performance
  Q: number // Heat duty (W)
  coolingRange: number // K (Tw_in - Tw_out)
  approach: number // K (Tw_out - Twb)
  wetBulbTemp: number // K
  effectiveMerkelNumber: number
  requiredMerkelNumber: number

  // Air conditions
  airFlowRate: number // kg/s
  airTout: number // K
  airHumidityOut: number // kg/kg
  airLG: number // L/G ratio

  // Water losses
  evaporationRate: number // kg/s
  driftLoss: number // kg/s
  blowdownRate: number // kg/s
  makeupWater: number // kg/s

  // Dimensions
  fillHeight: number // m
  towerCrossSection: number // m²
  towerHeight: number // m (total including basin)

  // Performance metrics
  efficiency: number // thermal efficiency %
  COP: number // coefficient of performance
  NTU: number // Number of Transfer Units
  waterLoadingRate: number // kg/(s·m²)
  airVelocity: number // m/s

  // Temperature profile (for charts)
  temperatureProfile: Array<{
    height: number
    waterTemp: number
    airEnthalpy: number
    satEnthalpy: number
  }>
}

// Merkel method integration (numerical)
function merkelIntegral(
  waterTin: number,
  waterTout: number,
  airTdb: number,
  airHumidity: number,
  LG: number,
  P: number,
  steps: number = 50
): {
  merkelNumber: number
  airTout: number
  humidityOut: number
  profile: Array<{
    height: number
    waterTemp: number
    airEnthalpy: number
    satEnthalpy: number
  }>
} {
  const dTw = (waterTin - waterTout) / steps
  const waterSubst = getSubstanceById('water')!
  const cpW = cpLiquid(waterSubst, (waterTin + waterTout) / 2) / waterSubst.molarMass

  // Initial air enthalpy
  const wIn = airHumidity
  let ha = moistAirEnthalpy(airTdb, wIn)
  let w = wIn

  let merkel = 0
  const profile: Array<{
    height: number
    waterTemp: number
    airEnthalpy: number
    satEnthalpy: number
  }> = []

  for (let i = 0; i <= steps; i++) {
    const Tw = waterTout + (i * dTw)
    const wSat = saturationHumidity(Tw, P)
    const hSat = moistAirEnthalpy(Tw, wSat)

    profile.push({
      height: i / steps,
      waterTemp: Tw - 273.15,
      airEnthalpy: ha / 1000,
      satEnthalpy: hSat / 1000,
    })

    if (i < steps) {
      const diff = hSat - ha
      if (diff > 0) {
        merkel += (cpW * dTw) / diff
      }
      // Update air enthalpy
      ha += (cpW * dTw) / LG
      // Update humidity ratio (approximate)
      w += (cpW * dTw) / (LG * 2501000)
    }
  }

  // Estimate air outlet temperature from enthalpy
  const airTout = (ha - w * 2501000) / (1005 + 1860 * w) + 273.15

  return { merkelNumber: merkel, airTout, humidityOut: w, profile }
}

export function calculateCoolingTower(
  input: CoolingTowerInput
): CoolingTowerResult {
  const {
    waterFlowRate,
    waterTin,
    waterTout,
    airTdb,
    airRH,
    airPressure,
    fillHeight,
    towerCrossSection,
    KaV_L,
    fanPower,
  } = input

  const waterSubst = getSubstanceById('water')!
  const cpW = cpLiquid(waterSubst, (waterTin + waterTout) / 2) / waterSubst.molarMass

  // Heat duty
  const Q = waterFlowRate * cpW * (waterTin - waterTout)

  // Wet-bulb temperature
  const Twb = wetBulbTemperature(airTdb, airRH)

  // Cooling range and approach
  const coolingRange = waterTin - waterTout
  const approach = waterTout - Twb

  // Initial humidity
  const wIn = saturationHumidity(airTdb, airPressure) * airRH

  // Determine L/G ratio (liquid to gas ratio)
  // Typical L/G ratios: 0.75 to 1.5 for mechanical draft
  // Start with energy balance approach
  const wSatOut = saturationHumidity(waterTin, airPressure)
  const haIn = moistAirEnthalpy(airTdb, wIn)
  const haOutEstimate = moistAirEnthalpy(waterTin - 5, wSatOut * 0.95)
  const deltaHa = haOutEstimate - haIn

  let airFlowRate: number
  let LG: number

  if (deltaHa > 0) {
    airFlowRate = Q / deltaHa
    LG = waterFlowRate / airFlowRate
  } else {
    LG = 1.0
    airFlowRate = waterFlowRate / LG
  }

  // Clamp L/G to reasonable range
  LG = Math.max(0.5, Math.min(LG, 3.0))
  airFlowRate = waterFlowRate / LG

  // Merkel integration
  const merkelResult = merkelIntegral(
    waterTin,
    waterTout,
    airTdb,
    wIn,
    LG,
    airPressure,
    50
  )

  const requiredMerkelNumber = merkelResult.merkelNumber
  const effectiveMerkelNumber = KaV_L

  // Water losses
  const evaporationRate = waterFlowRate * cpW * coolingRange / 2414000
  const driftLoss = waterFlowRate * 0.0005 // 0.05% drift loss
  const cyclesOfConcentration = 5 // typical
  const blowdownRate = evaporationRate / (cyclesOfConcentration - 1)
  const makeupWater = evaporationRate + driftLoss + blowdownRate

  // Air velocity through tower
  const rhoAir = airDensity(airTdb, airPressure)
  const airVelocity = airFlowRate / (rhoAir * towerCrossSection)

  // Water loading rate
  const waterLoadingRate = waterFlowRate / towerCrossSection

  // Thermal efficiency
  const maxCooling = waterTin - Twb
  const efficiency = maxCooling > 0 ? (coolingRange / maxCooling) * 100 : 0

  // COP (heat removed / fan power)
  const COP = fanPower > 0 ? Q / (fanPower * 1000) : 0

  // NTU
  const NTU = requiredMerkelNumber

  // Total tower height (fill + basin + distribution)
  const towerHeight = fillHeight + 2.5 // basin + plenum

  return {
    Q,
    coolingRange,
    approach,
    wetBulbTemp: Twb,
    effectiveMerkelNumber,
    requiredMerkelNumber,
    airFlowRate,
    airTout: merkelResult.airTout,
    airHumidityOut: merkelResult.humidityOut,
    airLG: LG,
    evaporationRate,
    driftLoss,
    blowdownRate,
    makeupWater,
    fillHeight,
    towerCrossSection,
    towerHeight,
    efficiency,
    COP,
    NTU,
    waterLoadingRate,
    airVelocity,
    temperatureProfile: merkelResult.profile,
  }
}
