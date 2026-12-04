import type { ReactNode } from "react";
import type { StepGraphicName } from "@/app/case-studies";
import * as newsletter from "./NewsletterSteps";
import * as sequencer from "./SequencerSteps";

// Which diagram each step shows. To use a product's live graphic for a step instead, point its entry at it here,
// e.g. "write-email": () => <NewsletterViz focus="write" />.
const STEP_GRAPHICS: Record<StepGraphicName, () => ReactNode> = {
  "define-icp": sequencer.DefineIcp,
  "build-plan": sequencer.BuildPlan,
  schedule: sequencer.Schedule,
  "release-within-limits": sequencer.ReleaseWithinLimits,
  "send-on-channels": sequencer.SendOnChannels,
  "signals-return": sequencer.SignalsReturn,
  "classify-reply": sequencer.ClassifyReply,
  "qualified-to-deal": sequencer.QualifiedToDeal,
  "write-email": newsletter.WriteEmail,
  "preview-on-devices": newsletter.PreviewOnDevices,
  "confirm-subscriber": newsletter.ConfirmSubscriber,
  "verify-list": newsletter.VerifyList,
  "schedule-issue": newsletter.ScheduleIssue,
  "send-through-ses": newsletter.SendThroughSes,
  "health-and-suppression": newsletter.HealthAndSuppression,
};

export default function StepGraphic({ name }: { name: StepGraphicName }) {
  const Graphic = STEP_GRAPHICS[name];
  return <Graphic />;
}
