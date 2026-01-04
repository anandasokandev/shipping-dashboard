import { Label } from "@/components/ui/label"
import type { ReactNode } from "react"

interface FormFieldWrapperProps {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  children: ReactNode
}

export function FormFieldWrapper({ label, htmlFor, required, error, children }: FormFieldWrapperProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
