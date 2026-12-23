import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'text'

const base =
  'group inline-flex items-center justify-center gap-3 font-sans text-button font-medium uppercase tracking-button transition-colors duration-[250ms] ease-out disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'min-h-12 bg-gold-400 px-7 text-charcoal-900 hover:bg-ivory-50',
  secondary:
    'min-h-12 border border-current px-7 hover:bg-charcoal-900 hover:text-ivory-50 [[data-tone=dark]_&]:hover:bg-ivory-50 [[data-tone=dark]_&]:hover:text-charcoal-900',
  text: 'min-h-11 px-0',
}

/** Gold rule under text buttons that grows on hover/focus. */
function TextRule() {
  return (
    <span
      aria-hidden
      className="h-px w-6 bg-gold-400 transition-[width] duration-[250ms] ease-out group-hover:w-10 group-focus-visible:w-10"
    />
  )
}

interface CommonProps {
  variant?: Variant
  icon?: ReactNode
  className?: string
  children: ReactNode
}

type ButtonAsButton = CommonProps & ComponentPropsWithoutRef<'button'> & { to?: never; href?: never }
type ButtonAsLink = CommonProps & { to: string; href?: never } & Omit<ComponentPropsWithoutRef<'a'>, 'href'>
type ButtonAsAnchor = CommonProps & { href: string; to?: never } & ComponentPropsWithoutRef<'a'>

export type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsAnchor

/** Square-cornered button. Renders <Link>, <a> or <button> by props. */
export function Button(props: ButtonProps) {
  const { variant = 'primary', icon, className, children } = props
  const classes = cn(base, variants[variant], className)
  const content = (
    <>
      <span>{children}</span>
      {variant === 'text' ? <TextRule /> : icon}
    </>
  )

  if ('to' in props && props.to !== undefined) {
    const { to, variant: _v, icon: _i, className: _c, children: _ch, ...rest } = props
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }
  if ('href' in props && props.href !== undefined) {
    const { variant: _v, icon: _i, className: _c, children: _ch, ...rest } = props
    return (
      <a className={classes} {...rest}>
        {content}
      </a>
    )
  }
  const { variant: _v, icon: _i, className: _c, children: _ch, type = 'button', ...rest } =
    props as ButtonAsButton
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  )
}
