// Decorative converging-highway graphic for the menu (react-native-svg).
import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Polygon, Line, Rect } from 'react-native-svg';
import { COLORS } from '../theme';

export default function HighwayLogo({ width = 240, height = 160 }) {
  const w = width;
  const h = height;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Defs>
        <LinearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={COLORS.roadDark} />
          <Stop offset="1" stopColor={COLORS.road} />
        </LinearGradient>
      </Defs>
      {/* perspective road */}
      <Polygon
        points={`${w * 0.42},0 ${w * 0.58},0 ${w},${h} 0,${h}`}
        fill="url(#road)"
      />
      {/* dashed center line */}
      {[0.15, 0.32, 0.52, 0.76].map((t, i) => (
        <Line
          key={i}
          x1={w / 2}
          y1={h * t}
          x2={w / 2}
          y2={h * (t + 0.07)}
          stroke={COLORS.laneMark}
          strokeWidth={2 + i * 1.6}
        />
      ))}
      {/* edges */}
      <Line x1={w * 0.42} y1={0} x2={0} y2={h} stroke={COLORS.roadEdge} strokeWidth={2} opacity={0.8} />
      <Line x1={w * 0.58} y1={0} x2={w} y2={h} stroke={COLORS.roadEdge} strokeWidth={2} opacity={0.8} />
      {/* hero car */}
      <Rect
        x={w / 2 - 14}
        y={h - 46}
        width={28}
        height={40}
        rx={6}
        fill={COLORS.player}
        stroke={COLORS.playerDark}
        strokeWidth={2}
      />
    </Svg>
  );
}
