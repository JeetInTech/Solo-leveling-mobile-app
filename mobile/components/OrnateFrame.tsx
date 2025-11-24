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
  const cornerSize = 40

  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${width} ${height}`}
    >
      {/* Main border rectangle */}
      <Rect
        x={thickness}
        y={thickness}
        width={width - thickness * 2}
        height={height - thickness * 2}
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
          strokeWidth={thickness + 1}
          fill="none"
        />
        <Circle
          cx={cornerSize}
          cy={thickness}
          r={3}
          fill={accentColor}
        />
        <Circle
          cx={thickness}
          cy={cornerSize}
          r={3}
          fill={accentColor}
        />
        {/* Decorative curves */}
        <Path
          d={`M ${thickness + 10} ${thickness + 10} Q ${thickness + 5} ${thickness + 5} ${thickness + 15} ${thickness + 5}`}
          stroke={borderColor}
          strokeWidth={1}
          fill="none"
        />
      </G>

      {/* Top-right corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${width - cornerSize} ${thickness} L ${width - thickness} ${thickness} L ${width - thickness} ${cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 1}
          fill="none"
        />
        <Circle
          cx={width - cornerSize}
          cy={thickness}
          r={3}
          fill={accentColor}
        />
        <Circle
          cx={width - thickness}
          cy={cornerSize}
          r={3}
          fill={accentColor}
        />
        <Path
          d={`M ${width - thickness - 10} ${thickness + 10} Q ${width - thickness - 5} ${thickness + 5} ${width - thickness - 15} ${thickness + 5}`}
          stroke={borderColor}
          strokeWidth={1}
          fill="none"
        />
      </G>

      {/* Bottom-left corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${cornerSize} ${height - thickness} L ${thickness} ${height - thickness} L ${thickness} ${height - cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 1}
          fill="none"
        />
        <Circle
          cx={cornerSize}
          cy={height - thickness}
          r={3}
          fill={accentColor}
        />
        <Circle
          cx={thickness}
          cy={height - cornerSize}
          r={3}
          fill={accentColor}
        />
        <Path
          d={`M ${thickness + 10} ${height - thickness - 10} Q ${thickness + 5} ${height - thickness - 5} ${thickness + 15} ${height - thickness - 5}`}
          stroke={borderColor}
          strokeWidth={1}
          fill="none"
        />
      </G>

      {/* Bottom-right corner ornament */}
      <G opacity="0.9">
        <Path
          d={`M ${width - cornerSize} ${height - thickness} L ${width - thickness} ${height - thickness} L ${width - thickness} ${height - cornerSize}`}
          stroke={accentColor}
          strokeWidth={thickness + 1}
          fill="none"
        />
        <Circle
          cx={width - cornerSize}
          cy={height - thickness}
          r={3}
          fill={accentColor}
        />
        <Circle
          cx={width - thickness}
          cy={height - cornerSize}
          r={3}
          fill={accentColor}
        />
        <Path
          d={`M ${width - thickness - 10} ${height - thickness - 10} Q ${width - thickness - 5} ${height - thickness - 5} ${width - thickness - 15} ${height - thickness - 5}`}
          stroke={borderColor}
          strokeWidth={1}
          fill="none"
        />
      </G>

      {/* Top center ornament */}
      <Path
        d={`M ${width / 2 - 30} ${thickness} Q ${width / 2} ${thickness - 5} ${width / 2 + 30} ${thickness}`}
        stroke={borderColor}
        strokeWidth={1.5}
        fill="none"
        opacity="0.8"
      />
      <Circle
        cx={width / 2}
        cy={thickness}
        r={4}
        fill={accentColor}
        opacity="0.9"
      />

      {/* Bottom center ornament */}
      <Path
        d={`M ${width / 2 - 30} ${height - thickness} Q ${width / 2} ${height - thickness + 5} ${width / 2 + 30} ${height - thickness}`}
        stroke={borderColor}
        strokeWidth={1.5}
        fill="none"
        opacity="0.8"
      />
      <Circle
        cx={width / 2}
        cy={height - thickness}
        r={4}
        fill={accentColor}
        opacity="0.9"
      />

      {/* Side decorative lines */}
      <Line
        x1={thickness}
        y1={height / 2 - 20}
        x2={thickness}
        y2={height / 2 + 20}
        stroke={accentColor}
        strokeWidth={2}
        opacity="0.6"
      />
      <Line
        x1={width - thickness}
        y1={height / 2 - 20}
        x2={width - thickness}
        y2={height / 2 + 20}
        stroke={accentColor}
        strokeWidth={2}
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
