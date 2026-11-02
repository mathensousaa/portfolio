import { cn } from '@/lib/utils'
import gsap from 'gsap'
import type React from 'react'
import { useEffect, useRef } from 'react'
import { useLocale } from 'next-intl'

interface NumberTickerProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number
  startValue?: number
  direction?: 'up' | 'down'
  delay?: number
  decimalPlaces?: number
  duration?: number
  /**
   * Fires once the count has reached its destination. The entrance hand-off uses it to gate the
   * curtain on the percentage having actually been seen at 100, so this is a completion signal, not
   * a render callback.
   */
  onComplete?: VoidFunction
}

export const NumberTicker = ({
  className,
  startValue = 0,
  value,
  direction = 'up',
  delay = 0,
  decimalPlaces = 0,
  duration = 1,
  onComplete,
  ...props
}: NumberTickerProps) => {
  const numberRef = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)
  const onCompleteRef = useRef(onComplete)
  const locale = useLocale()

  // The callback is read through a ref so a parent's inline handler cannot restart the count: it is
  // not part of the tween's dependency list, and the ref is updated on every render that changes it.
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!numberRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true
            observer.disconnect()

            const obj = { val: direction === 'down' ? value : startValue }
            const toValue = direction === 'down' ? startValue : value

            gsap.to(obj, {
              val: toValue,
              duration,
              delay,
              ease: 'power2.inOut',
              onUpdate: () => {
                if (!numberRef.current) return

                numberRef.current.textContent = Intl.NumberFormat(locale, {
                  minimumFractionDigits: decimalPlaces,
                  maximumFractionDigits: decimalPlaces,
                }).format(Number(obj.val.toFixed(decimalPlaces)))
              },
              onComplete: () => onCompleteRef.current?.(),
            })
          }
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(numberRef.current)
    return () => observer.disconnect()
  }, [value, decimalPlaces, delay, direction, startValue, duration, locale])

  return (
    <span
      ref={numberRef}
      className={cn('inline-block tracking-wider tabular-nums', className)}
      {...props}
    >
      {startValue}
    </span>
  )
}
