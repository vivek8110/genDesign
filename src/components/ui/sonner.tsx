"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "hsl(0 0% 98%)",
          "--normal-text": "hsl(240 5% 45%)",
          "--normal-border": "hsl(240 5% 88%)",
          "--success-bg": "hsl(120 60% 96%)",
          "--success-text": "hsl(120 40% 35%)",
          "--success-border": "hsl(120 40% 90%)",
          "--error-bg": "hsl(0 60% 96%)",
          "--error-text": "hsl(0 40% 35%)",
          "--error-border": "hsl(0 40% 90%)",
          "--warning-bg": "hsl(45 60% 96%)",
          "--warning-text": "hsl(45 40% 35%)",
          "--warning-border": "hsl(45 40% 90%)",
          "--info-bg": "hsl(210 60% 96%)",
          "--info-text": "hsl(210 40% 35%)",
          "--info-border": "hsl(210 40% 90%)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
