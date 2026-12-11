import type { Metadata } from "next";
import { RoomExperience } from "@/components/room/room-experience";

export const metadata: Metadata = { title: "A room of my own", description: "Come in. A small interactive room, a few favorite things, and Julio, head of security." };

export default function RoomPage() { return <RoomExperience />; }
