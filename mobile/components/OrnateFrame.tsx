import React from 'react'
import { View, StyleSheet } from 'react-native'
import Svg, { Path, Circle, Rect, Line, G } from 'react-native-svg'
import { COLORS } from '../theme'

interface OrnateFrameProps {
  width: number
  height: number
  borderColor?: string
  accentColor?: string
  thickness?: number
}

export function OrnateFrame({
  width,
  height,
  borderColor = COLORS.electricBlue,
  accentColor = COLORS.frameGold,
  thickness = 2,
}: OrnateFrameProps) {
  const cornerSize = 60
  
  // Ensure width and height are valid numbers
  const validWidth = Math.max(width || 100, 100)
  const validHeight = Math.max(height || 100, 100)

  return (
    <Svg
      width={validWidth}
      height={validHeight}
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${validWidth} ${validHeight}`}
    >
      {/* Main border rectangle */}
      <Rect
        x={thickness}
        y={thickness}
        width={validWidth - thickness * 2}
        height={validHeight - thickness * 2}
        stroke={borderColor}
        strokeWidth={thickness}
        fill="none"
        opacity="0.7"
      />

      {/* Top-left corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${cornerSize} ${thickness} L ${thickness} ${thickness} L ${thickness} ${cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 2}
          fill="none"
        />
        <Circle
          cx={cornerSize}
          cy={thickness}
          r={5}
          fill={accentColor}
        />
        <Circle
          cx={thickness}
          cy={cornerSize}
          r={5}
          fill={accentColor}
        />
        {/* Decorative curves */}
        <Path
          d={`M ${thickness + 10} ${thickness + 10} Q ${thickness + 5} ${thickness + 5} ${thickness + 15} ${thickness + 5}`}
          stroke={borderColor}
          strokeWidth={1.5}
          fill="none"
        />
      </G>

      {/* Top-right corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${validWidth - cornerSize} ${thickness} L ${validWidth - thickness} ${thickness} L ${validWidth - thickness} ${cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 2}
          fill="none"
        />
        <Circle
          cx={validWidth - cornerSize}
          cy={thickness}
          r={5}
          fill={accentColor}
        />
        <Circle
          cx={validWidth - thickness}
          cy={cornerSize}
          r={5}
          fill={accentColor}
        />
        <Path
          d={`M ${validWidth - thickness - 10} ${thickness + 10} Q ${validWidth - thickness - 5} ${thickness + 5} ${validWidth - thickness - 15} ${thickness + 5}`}
          stroke={borderColor}
          strokeWidth={1.5}
          fill="none"
        />
      </G>

      {/* Bottom-left corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${cornerSize} ${validHeight - thickness} L ${thickness} ${validHeight - thickness} L ${thickness} ${validHeight - cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 2}
          fill="none"
        />
        <Circle
          cx={cornerSize}
          cy={validHeight - thickness}
          r={5}
          fill={accentColor}
        />
        <Circle
          cx={thickness}
          cy={validHeight - cornerSize}
          r={5}
          fill={accentColor}
        />
        <Path
          d={`M ${thickness + 10} ${validHeight - thickness - 10} Q ${thickness + 5} ${validHeight - thickness - 5} ${thickness + 15} ${validHeight - thickness - 5}`}
          stroke={borderColor}
          strokeWidth={1.5}
          fill="none"
        />
      </G>

      {/* Bottom-right corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${validWidth - cornerSize} ${validHeight - thickness} L ${validWidth - thickness} ${validHeight - thickness} L ${validWidth - thickness} ${validHeight - cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 2}
          fill="none"
        />
        <Circle
          cx={validWidth - cornerSize}
          cy={validHeight - thickness}
          r={5}
          fill={accentColor}
        />
        <Circle
          cx={validWidth - thickness}
          cy={validHeight - cornerSize}
          r={5}
          fill={accentColor}
        />
        <Path
          d={`M ${validWidth - thickness - 10} ${validHeight - thickness - 10} Q ${validWidth - thickness - 5} ${validHeight - thickness - 5} ${validWidth - thickness - 15} ${validHeight - thickness - 5}`}
          stroke={borderColor}
          strokeWidth={1.5}
          fill="none"
        />
      </G>

      {/* Top center ornament */}
      <Path
        d={`M ${validWidth / 2 - 30} ${thickness} Q ${validWidth / 2} ${thickness - 5} ${validWidth / 2 + 30} ${thickness}`}
        stroke={borderColor}
        strokeWidth={2}
        fill="none"
        opacity="0.8"
      />
      <Circle
        cx={validWidth / 2}
        cy={thickness}
        r={6}
        fill={accentColor}
        opacity="0.9"
      />

      {/* Bottom center ornament */}
      <Path
        d={`M ${validWidth / 2 - 30} ${validHeight - thickness} Q ${validWidth / 2} ${validHeight - thickness + 5} ${validWidth / 2 + 30} ${validHeight - thickness}`}
        stroke={borderColor}
        strokeWidth={2}
        fill="none"
        opacity="0.8"
      />
      <Circle
        cx={validWidth / 2}
        cy={validHeight - thickness}
        r={6}
        fill={accentColor}
        opacity="0.9"
      />

      {/* Side decorative lines */}
      <Line
        x1={thickness}
        y1={validHeight / 2 - 20}
        x2={thickness}
        y2={validHeight / 2 + 20}
        stroke={accentColor}
        strokeWidth={3}
        opacity="0.6"
      />
      <Line
        x1={validWidth - thickness}
        y1={validHeight / 2 - 20}
        x2={validWidth - thickness}
        y2={validHeight / 2 + 20}
        stroke={accentColor}
        strokeWidth={3}
        opacity="0.6"
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
