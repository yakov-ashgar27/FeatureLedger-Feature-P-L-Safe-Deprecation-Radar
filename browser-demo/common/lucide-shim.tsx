// Minimal stand-in for lucide-react: the same icon names and props, drawn with
// lucide-style 24x24 stroke paths, so the dashboards build without the package.
import { createElement, type SVGProps } from "react";

type Node = [string, Record<string, string | number>];
export interface LucideProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number | string;
  strokeWidth?: number | string;
}
export type LucideIcon = (props: LucideProps) => JSX.Element;

function make(name: string, nodes: Node[]): LucideIcon {
  const Icon = ({ size = 24, strokeWidth = 2, className, ...rest }: LucideProps) =>
    createElement(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: ["lucide", `lucide-${name}`, className].filter(Boolean).join(" "),
        "aria-hidden": "true",
        ...rest,
      },
      nodes.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
    );
  (Icon as { displayName?: string }).displayName = name;
  return Icon;
}
const p = (d: string): Node => ["path", { d }];
const c = (cx: number, cy: number, r: number): Node => ["circle", { cx, cy, r }];
const l = (x1: number, y1: number, x2: number, y2: number): Node => ["line", { x1, y1, x2, y2 }];
const r = (x: number, y: number, width: number, height: number, rx = 2): Node => ["rect", { x, y, width, height, rx }];

const shield = "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z";

export const Activity = make("activity", [p("M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2")]);
export const BarChart3 = make("bar-chart-3", [p("M3 3v16a2 2 0 0 0 2 2h16"), p("M18 17V9"), p("M13 17V5"), p("M8 17v-3")]);
export const Check = make("check", [p("M20 6 9 17l-5-5")]);
export const ChevronDown = make("chevron-down", [p("m6 9 6 6 6-6")]);
export const ChevronRight = make("chevron-right", [p("m9 18 6-6-6-6")]);
export const ChevronLeft = make("chevron-left", [p("m15 18-6-6 6-6")]);
export const Gauge = make("gauge", [p("m12 14 4-4"), p("M3.34 19a10 10 0 1 1 17.32 0")]);
export const Inbox = make("inbox", [p("M22 12h-6l-2 3h-4l-2-3H2"), p("M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z")]);
export const Loader2 = make("loader-circle", [p("M21 12a9 9 0 1 1-6.219-8.56")]);
export const LoaderCircle = Loader2;
export const Pause = make("pause", [r(14, 4, 4, 16, 1), r(6, 4, 4, 16, 1)]);
export const Play = make("play", [p("M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z")]);
export const Radio = make("radio", [p("M4.9 19.1C1 15.2 1 8.8 4.9 4.9"), p("M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"), c(12, 12, 2), p("M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"), p("M19.1 4.9C23 8.8 23 15.1 19.1 19")]);
export const ShieldAlert = make("shield-alert", [p(shield), p("M12 8v4"), p("M12 16h.01")]);
export const ShieldCheck = make("shield-check", [p(shield), p("m9 12 2 2 4-4")]);
export const ShieldHalf = make("shield-half", [p(shield), p("M12 22V2")]);
export const ShieldX = make("shield-x", [p(shield), p("m14.5 9.5-5 5"), p("m9.5 9.5 5 5")]);
export const TrendingUp = make("trending-up", [p("M16 7h6v6"), p("m22 7-8.5 8.5-5-5L2 17")]);
export const UserSearch = make("user-search", [c(10, 7, 4), p("M10.3 15H7a4 4 0 0 0-4 4v2"), c(17, 17, 3), p("m21 21-1.9-1.9")]);
export const Wifi = make("wifi", [p("M12 20h.01"), p("M2 8.82a15 15 0 0 1 20 0"), p("M5 12.859a10 10 0 0 1 14 0"), p("M8.5 16.429a5 5 0 0 1 7 0")]);
export const WifiOff = make("wifi-off", [p("M12 20h.01"), p("M8.5 16.429a5 5 0 0 1 7 0"), p("M5 12.859a10 10 0 0 1 5.17-2.69"), p("M19 12.859a10 10 0 0 0-2.007-1.523"), p("M2 8.82a15 15 0 0 1 4.177-2.643"), p("M22 8.82a15 15 0 0 0-11.288-3.764"), p("m2 2 20 20")]);
export const Zap = make("zap", [p("M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z")]);
export const OctagonAlert = make("octagon-alert", [p("M12 16h.01"), p("M12 8v4"), p("M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z")]);
export const TriangleAlert = make("triangle-alert", [p("m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"), p("M12 9v4"), p("M12 17h.01")]);
export const CircleCheckBig = make("circle-check-big", [p("M21.801 10A10 10 0 1 1 17 3.335"), p("m9 11 3 3L22 4")]);
export const CircleCheck = make("circle-check", [c(12, 12, 10), p("m9 12 2 2 4-4")]);
export const FlaskConical = make("flask-conical", [p("M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"), p("M6.453 15h11.094"), p("M8.5 2h7")]);
export const Wrench = make("wrench", [p("M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z")]);
export const X = make("x", [p("M18 6 6 18"), p("m6 6 12 12")]);
export const ArrowDownUp = make("arrow-down-up", [p("m3 16 4 4 4-4"), p("M7 20V4"), p("m21 8-4-4-4 4"), p("M17 4v16")]);
export const Timer = make("timer", [l(10, 2, 14, 2), l(12, 14, 15, 11), c(12, 14, 8)]);
export const Cpu = make("cpu", [r(4, 4, 16, 16), r(9, 9, 6, 6, 1), p("M15 2v2"), p("M15 20v2"), p("M2 15h2"), p("M2 9h2"), p("M20 15h2"), p("M20 9h2"), p("M9 2v2"), p("M9 20v2")]);
export const RefreshCw = make("refresh-cw", [p("M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"), p("M21 3v5h-5"), p("M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"), p("M8 16H3v5")]);
export const Stethoscope = make("stethoscope", [p("M11 2v2"), p("M5 2v2"), p("M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"), p("M8 15a6 6 0 0 0 12 0v-3"), c(20, 10, 2)]);
export const Download = make("download", [p("M12 15V3"), p("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"), p("m7 10 5 5 5-5")]);
export const FileWarning = make("file-warning", [p("M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"), p("M12 9v4"), p("M12 17h.01")]);
export const History = make("history", [p("M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"), p("M3 3v5h5"), p("M12 7v5l4 2")]);
export const Globe = make("globe", [c(12, 12, 10), p("M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"), p("M2 12h20")]);
export const Server = make("server", [r(2, 2, 20, 8), r(2, 14, 20, 8), l(6, 6, 6.01, 6), l(6, 18, 6.01, 18)]);
export const Laptop = make("laptop", [p("M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"), p("M20.054 15.987H3.946")]);
export const Router = make("router", [r(2, 14, 20, 8), p("M6.01 18H6"), p("M10.01 18H10"), p("M15 10v4"), p("M17.84 7.17a4 4 0 0 0-5.66 0"), p("M20.66 4.34a8 8 0 0 0-11.31 0")]);
