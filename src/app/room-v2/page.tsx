import { Suspense } from "react";
import Preview from "./Preview";

export const metadata = { title: "Seattle bedroom", robots: { index: false } };

export default function RoomPreview() {
  return <Suspense fallback={<p role="status">Loading bedroom…</p>}><Preview /></Suspense>;
}
