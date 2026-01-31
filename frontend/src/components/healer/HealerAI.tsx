"use client";

import React, { lazy, Suspense } from "react";
import { useHealer } from "@/contexts/HealerContext";
import HealerFAB from "./HealerFAB";

// Lazy load the chat interface to minimize bundle impact
const HealerChatInterface = lazy(() => import("./HealerChatInterface"));

export default function HealerAI() {
  const { isOpen } = useHealer();

  return (
    <>
      {/* FAB is always rendered (lightweight) */}
      <HealerFAB />

      {/* Chat interface is lazy loaded on first open */}
      {isOpen && (
        <Suspense fallback={null}>
          <HealerChatInterface />
        </Suspense>
      )}
    </>
  );
}
