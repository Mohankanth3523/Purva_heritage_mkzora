import { HttpError } from './http'

type Errors = Record<string, string>

/** Small field validator: collects every error, then throws one 422 with all of them. */
export class V {
  errors: Errors = {}
  constructor(private body: Record<string, unknown>) {}

  private raw(key: string): unknown {
    return this.body[key]
  }

  has(key: string): boolean {
    return key in this.body
  }

  str(key: string, opts: { required?: boolean; max?: number; min?: number; label?: string } = {}): string | null {
    const label = opts.label ?? key
    const v = this.raw(key)
    if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) {
      if (opts.required) this.errors[key] = `${label} is required`
      return null
    }
    if (typeof v !== 'string') {
      this.errors[key] = `${label} must be text`
      return null
    }
    const s = v.trim().replace(/\u0000/g, '')
    if (opts.max && s.length > opts.max) this.errors[key] = `${label} must be at most ${opts.max} characters`
    if (opts.min && s.length < opts.min) this.errors[key] = `${label} must be at least ${opts.min} characters`
    return s
  }

  oneOf<T extends string>(key: string, allowed: readonly T[], opts: { required?: boolean; label?: string } = {}): T | null {
    const s = this.str(key, opts)
    if (s === null) return null
    if (!allowed.includes(s as T)) {
      this.errors[key] = `${opts.label ?? key} is not a valid option`
      return null
    }
    return s as T
  }

  email(key: string, opts: { required?: boolean } = {}): string | null {
    const s = this.str(key, { ...opts, max: 254, label: 'Email' })
    if (s === null) return null
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) {
      this.errors[key] = 'Enter a valid email address'
      return null
    }
    return s.toLowerCase()
  }

  phone(key: string, opts: { required?: boolean } = {}): string | null {
    const s = this.str(key, { ...opts, max: 24, label: 'Phone' })
    if (s === null) return null
    const p = normalisePhone(s)
    if (!p) this.errors[key] = 'Enter a valid phone number'
    return p
  }

  /** ISO date-time, or null to clear. */
  date(key: string): string | null {
    const v = this.raw(key)
    if (v === null || v === '' || v === undefined) return null
    if (typeof v !== 'string' || Number.isNaN(Date.parse(v))) {
      this.errors[key] = 'Invalid date'
      return null
    }
    return new Date(v).toISOString()
  }

  bool(key: string): boolean | null {
    const v = this.raw(key)
    if (v === undefined || v === null) return null
    if (typeof v !== 'boolean') {
      this.errors[key] = `${key} must be true or false`
      return null
    }
    return v
  }

  int(key: string): number | null {
    const v = this.raw(key)
    if (v === undefined || v === null || v === '') return null
    const n = typeof v === 'number' ? v : Number(v)
    if (!Number.isInteger(n) || n < 0) {
      this.errors[key] = `${key} must be a whole number`
      return null
    }
    return n
  }

  password(key: string, opts: { required?: boolean } = { required: true }): string | null {
    const v = this.raw(key)
    if (typeof v !== 'string' || v.length === 0) {
      if (opts.required) this.errors[key] = 'Password is required'
      return null
    }
    if (v.length < 10) this.errors[key] = 'Use at least 10 characters'
    else if (v.length > 200) this.errors[key] = 'Password is too long'
    return v
  }

  done(): void {
    if (Object.keys(this.errors).length) throw new HttpError(422, Object.values(this.errors)[0], this.errors)
  }
}

/**
 * Normalise to +<country><number>. Ten-digit Indian mobiles get +91;
 * anything else must include its country code (8–15 digits, E.164).
 */
export function normalisePhone(input: string): string | null {
  const hasPlus = input.trim().startsWith('+')
  let d = input.replace(/\D/g, '')
  if (!hasPlus) {
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
    if (d.length === 10 && /^[6-9]/.test(d)) d = '91' + d
    else if (d.length === 12 && d.startsWith('91')) {
      /* already has country code */
    } else if (d.startsWith('00')) d = d.slice(2)
    else return null
  }
  if (d.length < 8 || d.length > 15) return null
  return '+' + d
}
