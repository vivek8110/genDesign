"use client"

import type React from "react"

interface DrawnElement {
  id: string
  type: "rectangle" | "ellipse" | "pen" | "text"
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  path?: string
  text?: string
  color: string
}

interface ResizeHandle {
  x: number
  y: number
  cursor: string
  position: string
}

interface DrawingElementProps {
  element: DrawnElement
  isSelected: boolean
  resizeHandles: ResizeHandle[]
  onElementClick: (id: string, e: React.MouseEvent) => void
  onResizeMouseDown: (e: React.MouseEvent, id: string, position: string) => void
}

export function DrawingElement({
  element,
  isSelected,
  resizeHandles,
  onElementClick,
  onResizeMouseDown,
}: DrawingElementProps) {
  if (element.type === "rectangle") {
    return (
      <g>
        <rect
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          fill="rgba(156, 163, 175, 0.8)"
          stroke={isSelected ? "#3b82f6" : element.color}
          strokeWidth={isSelected ? "3" : "2"}
          className="pointer-events-auto cursor-pointer"
          onClick={(e) => onElementClick(element.id, e)}
        />
        {isSelected &&
          resizeHandles.map((handle, index) => (
            <circle
              key={index}
              cx={handle.x}
              cy={handle.y}
              r="4"
              fill="#3b82f6"
              stroke="white"
              strokeWidth="2"
              className="pointer-events-auto cursor-pointer"
              style={{ cursor: handle.cursor }}
              onMouseDown={(e) => onResizeMouseDown(e, element.id, handle.position)}
            />
          ))}
      </g>
    )
  } else if (element.type === "ellipse") {
    return (
      <g>
        <ellipse
          cx={element.x + (element.width || 0) / 2}
          cy={element.y + (element.height || 0) / 2}
          rx={(element.width || 0) / 2}
          ry={(element.height || 0) / 2}
          fill="rgba(156, 163, 175, 0.8)"
          stroke={isSelected ? "#3b82f6" : element.color}
          strokeWidth={isSelected ? "3" : "2"}
          className="pointer-events-auto cursor-pointer"
          onClick={(e) => onElementClick(element.id, e)}
        />
        {isSelected &&
          resizeHandles.map((handle, index) => (
            <circle
              key={index}
              cx={handle.x}
              cy={handle.y}
              r="4"
              fill="#3b82f6"
              stroke="white"
              strokeWidth="2"
              className="pointer-events-auto cursor-pointer"
              style={{ cursor: handle.cursor }}
              onMouseDown={(e) => onResizeMouseDown(e, element.id, handle.position)}
            />
          ))}
      </g>
    )
  } else if (element.type === "pen") {
    return (
      <path
        d={element.path}
        fill="none"
        stroke={isSelected ? "#3b82f6" : element.color}
        strokeWidth={isSelected ? "3" : "2"}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-auto cursor-pointer"
        onClick={(e) => onElementClick(element.id, e)}
      />
    )
  }

  return null
}
