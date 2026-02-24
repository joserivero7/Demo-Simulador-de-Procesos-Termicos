// Thermodynamic packages for chemical process simulation
// Implements Peng-Robinson, SRK, and ideal gas models

import type { Substance } from './substances'

export type ThermodynamicModel = 'peng-robinson' | 'srk' | 'ideal' | 'wilson' | 'nrtl'

export const thermodynamicModels: { id: ThermodynamicModel; name: string; description: string }[] = [
  {
    id: 'peng-robinson',
    name: 'Peng-Robinson',
    description: 'Ecuacion de estado cubica para hidrocarburos y gases. Buena precision para calculo de propiedades PVT.',
  },
  {
    id: 'srk',
    name: 'Soave-Redlich-Kwong',
    description: 'Ecuacion de estado cubica. Recomendada para sistemas de hidrocarburos a presiones moderadas.',
  },
  {
    id: 'ideal',
    name: 'Gas Ideal / Liquido Ideal',
    description: 'Modelo simplificado. Adecuado para presiones bajas y sistemas diluidos.',
  },
  {
    id: 'wilson',
    name: 'Wilson',
    description: 'Modelo de coeficientes de actividad. Recomendado para mezclas polares y no electroliticas.',
  },
  {
    id: 'nrtl',
    name: 'NRTL',
    description: 'Non-Random Two-Liquid model. Excelente para sistemas parcialmente miscibles.',
  },
]

const R = 8.314 // J/(mol·K)

// Peng-Robinson EOS parameters
function pengRobinsonParams(substance: Substance, T: number) {
  const Tr = T / substance.Tc
  const kappa =
    0.37464 + 1.54226 * substance.omega - 0.26992 * substance.omega ** 2
  const alpha = (1 + kappa * (1 - Math.sqrt(Tr))) ** 2
  const a = (0.45724 * R ** 2 * substance.Tc ** 2) / substance.Pc * alpha
  const b = (0.07780 * R * substance.Tc) / substance.Pc
  return { a, b }
}

// SRK EOS parameters
function srkParams(substance: Substance, T: number) {
  const Tr = T / substance.Tc
  const m = 0.480 + 1.574 * substance.omega - 0.176 * substance.omega ** 2
  const alpha = (1 + m * (1 - Math.sqrt(Tr))) ** 2
  const a = (0.42748 * R ** 2 * substance.Tc ** 2) / substance.Pc * alpha
  const b = (0.08664 * R * substance.Tc) / substance.Pc
  return { a, b }
}

// Compressibility factor via cubic EOS (simplified)
export function compressibilityFactor(
  substance: Substance,
  T: number,
  P: number,
  model: ThermodynamicModel
): number {
  if (model === 'ideal') return 1.0

  const params =
    model === 'peng-robinson'
      ? pengRobinsonParams(substance, T)
      : srkParams(substance, T)

  const { a, b } = params
  const A = (a * P) / (R * T) ** 2
  const B = (b * P) / (R * T)

  // Solve Z^3 + c2*Z^2 + c1*Z + c0 = 0
  let c2: number, c1: number, c0: number
  if (model === 'peng-robinson') {
    c2 = -(1 - B)
    c1 = A - 3 * B ** 2 - 2 * B
    c0 = -(A * B - B ** 2 - B ** 3)
  } else {
    c2 = -1
    c1 = A - B - B ** 2
    c0 = -A * B
  }

  // Newton's method for the largest real root
  let Z = 1.0
  for (let i = 0; i < 50; i++) {
    const f = Z ** 3 + c2 * Z ** 2 + c1 * Z + c0
    const fp = 3 * Z ** 2 + 2 * c2 * Z + c1
    if (Math.abs(fp) < 1e-15) break
    const dZ = f / fp
    Z -= dZ
    if (Math.abs(dZ) < 1e-10) break
  }

  return Math.max(Z, 0.01)
}

// Ideal gas heat capacity (J/(mol·K))
export function cpIdealGas(substance: Substance, T: number): number {
  return (
    substance.cpA +
    substance.cpB * T +
    substance.cpC * T ** 2 +
    substance.cpD * T ** 3
  )
}

// Liquid heat capacity (simplified: adjust from reference value)
export function cpLiquid(substance: Substance, T: number): number {
  // Simple Rowlinson-Bondi correlation adjustment
  const Tref = 298.15
  const ratio = 1 + 0.0005 * (T - Tref)
  return substance.cpLiquid * ratio
}

// Enthalpy change for liquid (J/mol) from T1 to T2
export function enthalpyChangeLiquid(
  substance: Substance,
  T1: number,
  T2: number
): number {
  // Trapezoidal integration
  const n = 100
  const dT = (T2 - T1) / n
  let H = 0
  for (let i = 0; i < n; i++) {
    const Ta = T1 + i * dT
    const Tb = Ta + dT
    H += 0.5 * (cpLiquid(substance, Ta) + cpLiquid(substance, Tb)) * dT
  }
  return H
}

// Antoine equation: vapor pressure in Pa
export function vaporPressure(substance: Substance, T: number): number {
  const Tc = T - 273.15 // convert K to °C
  const logP = substance.antoineA - substance.antoineB / (substance.antoineC + Tc)
  return Math.pow(10, logP) * 133.322 // mmHg to Pa
}

// Liquid density as function of T (simplified Rackett equation)
export function liquidDensity(substance: Substance, T: number): number {
  const Tr = T / substance.Tc
  const rhoRef = substance.densityLiquid
  const TrRef = 298.15 / substance.Tc
  const factor = Math.pow((1 - Tr) / (1 - TrRef), 0.2857)
  return rhoRef * factor
}

// Liquid viscosity as function of T (simplified Andrade correlation)
export function liquidViscosity(substance: Substance, T: number): number {
  const Tref = 298.15
  const muRef = substance.viscosityLiquid
  const B = 1500 // typical activation energy parameter
  return muRef * Math.exp(B * (1 / T - 1 / Tref))
}

// Liquid thermal conductivity as function of T
export function liquidThermalConductivity(
  substance: Substance,
  T: number
): number {
  const Tref = 298.15
  return substance.thermalConductivityLiquid * (1 - 0.0005 * (T - Tref))
}

// Prandtl number for liquid
export function prandtlLiquid(substance: Substance, T: number): number {
  const cp = cpLiquid(substance, T) / substance.molarMass // J/(kg·K)
  const mu = liquidViscosity(substance, T)
  const k = liquidThermalConductivity(substance, T)
  return (cp * mu) / k
}

// Heat of vaporization at temperature T (Watson correlation)
export function heatOfVaporization(substance: Substance, T: number): number {
  const Tr = T / substance.Tc
  const TrRef = substance.Tb / substance.Tc
  if (Tr >= 1.0) return 0
  return substance.hvap * Math.pow((1 - Tr) / (1 - TrRef), 0.38)
}

// Humid air properties
export function wetBulbTemperature(
  Tdb: number, // dry-bulb temperature (K)
  humidity: number // relative humidity (0-1)
): number {
  // Stull's empirical formula (reasonable for atmospheric conditions)
  const Tc = Tdb - 273.15
  const RH = humidity * 100

  const Twb =
    Tc * Math.atan(0.151977 * Math.sqrt(RH + 8.313659)) +
    Math.atan(Tc + RH) -
    Math.atan(RH - 1.676331) +
    0.00391838 * Math.pow(RH, 1.5) * Math.atan(0.023101 * RH) -
    4.686035

  return Twb + 273.15
}

// Air properties at temperature T
export function airDensity(T: number, P: number = 101325): number {
  const Mair = 0.02897 // kg/mol
  return (P * Mair) / (R * T)
}

export function airCp(): number {
  return 1005 // J/(kg·K) approximately constant
}

// Water saturation humidity (kg water / kg dry air) at temperature T
export function saturationHumidity(T: number, P: number = 101325): number {
  const Psat = vaporPressure(
    {
      antoineA: 8.07131,
      antoineB: 1730.63,
      antoineC: 233.426,
    } as Substance,
    T
  )
  return (0.622 * Psat) / (P - Psat)
}

// Humid enthalpy of moist air (J/kg dry air)
export function moistAirEnthalpy(T: number, w: number): number {
  const Tc = T - 273.15
  return 1005 * Tc + w * (2501000 + 1860 * Tc)
}

// Lewis factor for cooling tower calculations
export function lewisFactor(): number {
  return 0.92 // typical value for air-water systems
}
