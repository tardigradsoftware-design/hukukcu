// Opus Motion Library (MIT, vendor/opus) bileşenlerinden seçilenler
import { stampSlam } from "../../vendor/opus/src/motions/text/stamp-slam";
import { redactionBars } from "../../vendor/opus/src/motions/document/redaction-bars";
import { evidenceBoard } from "../../vendor/opus/src/motions/document/evidence-board";
import { docHighlightEvidence } from "../../vendor/opus/src/motions/document/doc-highlight-evidence";
import { documentMarkerHighlight } from "../../vendor/opus/src/motions/document/document-marker-highlight";
import { mythVsFact } from "../../vendor/opus/src/motions/text/myth-vs-fact";
import { newsStrap } from "../../vendor/opus/src/motions/text/news-strap";
import { splitFlapBoard } from "../../vendor/opus/src/motions/text/split-flap-board";
import { quizQuestionReveal } from "../../vendor/opus/src/motions/text/quiz-question-reveal";
import { kineticTypeSlam } from "../../vendor/opus/src/motions/text/kinetic-type-slam";
import { textScrambleDecode } from "../../vendor/opus/src/motions/text/text-scramble-decode";
import { impactFrame } from "../../vendor/opus/src/motions/fx/impact-frame";
import { bigStatSlide } from "../../vendor/opus/src/motions/text/big-stat-slide";
import { keyTakeawayHighlight } from "../../vendor/opus/src/motions/text/key-takeaway-highlight";
import { certificateSeal } from "../../vendor/opus/src/motions/document/certificate-seal";
import { markerRingArrow } from "../../vendor/opus/src/motions/fx/marker-ring-arrow";

export const MOTIONS = {
  stampSlam, redactionBars, evidenceBoard, docHighlightEvidence, documentMarkerHighlight, mythVsFact, newsStrap,
  splitFlapBoard, quizQuestionReveal, kineticTypeSlam, textScrambleDecode, impactFrame, bigStatSlide,
  keyTakeawayHighlight, certificateSeal, markerRingArrow,
} as const;
export type MotionKey = keyof typeof MOTIONS;
