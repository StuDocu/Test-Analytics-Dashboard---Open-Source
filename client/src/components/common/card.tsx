import * as React from "react"

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={`bg-white shadow-sm rounded-lg border border-gray-200 ${className}`}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: CardProps) {
  return <div className={`p-6 ${className}`} {...props} />
}

export function CardTitle({ className, children, ...props }: CardProps) {
  return (
    <h3
      className={`text-lg font-semibold ${className}`}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardContent({ className, ...props }: CardProps) {
  return <div className={`p-6 pt-0 ${className}`} {...props} />
} 