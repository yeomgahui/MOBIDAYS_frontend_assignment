"use client";

import { type ReactNode } from "react";
import {
  ResponsiveContainer,
  type ResponsiveContainerProps,
} from "recharts";

export interface ChartShellProps
  extends Omit<ResponsiveContainerProps, "children"> {
  children: ReactNode;
}

const DEFAULT_HEIGHT = 300;

export function ChartShell({
  children,
  width = "100%",
  height = DEFAULT_HEIGHT,
  ...rest
}: ChartShellProps) {
  return (
    <ResponsiveContainer width={width} height={height} {...rest}>
      {children}
    </ResponsiveContainer>
  );
}
