"use client";

import { useState } from "react";

export function useSelectedTab<T extends string>(initialTab: T) {
  return useState<T>(initialTab);
}
