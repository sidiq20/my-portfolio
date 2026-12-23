"use client";

import { Hero } from "@/components/sections/Hero";
import { Signal } from "@/components/sections/Signal";
import { Projects } from "@/components/sections/Projects";
import { Stack } from "@/components/sections/Stack";
import { Proof } from "@/components/sections/Proof";
import { Contact } from "@/components/sections/Contact";
import { ScrollFootball } from "@/components/ScrollFootball";

export default function Home() {
  return (
    <>
      <Hero />
      <Signal />
      <Projects />
      <Stack />
      <Proof />
      <Contact />
      <ScrollFootball />
    </>
  );
}
