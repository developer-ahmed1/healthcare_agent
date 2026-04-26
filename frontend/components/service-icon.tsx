import {
  Activity,
  Ambulance,
  BedDouble,
  Brain,
  Droplets,
  Eye,
  Heart,
  HeartPulse,
  Microscope,
  Pill,
  Scissors,
  Stethoscope,
  Syringe,
  Wind,
  type LucideIcon,
} from "lucide-react";

const MAP: Array<[RegExp, LucideIcon]> = [
  [/icu|ventilator/i, BedDouble],
  [/oxygen/i, Wind],
  [/surgery|operation|appendectomy|theater|ot\b/i, Scissors],
  [/oncology|cancer|chemo|tumor|onco/i, Microscope],
  [/dialysis|nephro|kidney|hemodialysis/i, Droplets],
  [/trauma|emergency|24\/7|24x7/i, Ambulance],
  [/cardiac|cardio|heart/i, HeartPulse],
  [/neuro|brain/i, Brain],
  [/eye|ophthal/i, Eye],
  [/anesth/i, Syringe],
  [/pharma|drug|medic/i, Pill],
  [/lab|pathology/i, Microscope],
  [/doctor|physician|staff/i, Stethoscope],
];

export function pickServiceIcon(label: string): LucideIcon {
  for (const [re, icon] of MAP) {
    if (re.test(label)) return icon;
  }
  return Activity;
}

export function ServiceIcon({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const Icon = pickServiceIcon(label);
  return <Icon className={className ?? "h-3.5 w-3.5"} aria-hidden />;
}

export function HeartLogo({ className }: { className?: string }) {
  return <Heart className={className ?? "h-4 w-4"} />;
}
