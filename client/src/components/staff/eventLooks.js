import {
  ArrowUUpLeftIcon,
  CalendarDotsIcon,
  CarProfileIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  FileTextIcon,
  HandCoinsIcon,
  KeyIcon,
  ListChecksIcon,
  PackageIcon,
  PaperPlaneTiltIcon,
  PlayIcon,
  SealCheckIcon,
  StorefrontIcon,
  TagIcon,
  UserIcon,
  WrenchIcon,
  XCircleIcon,
} from '@phosphor-icons/react';

const RECORD_ICONS = {
  vehicle: CarProfileIcon,
  inspection: ClipboardTextIcon,
  sellRequest: HandCoinsIcon,
  appointment: CalendarDotsIcon,
  user: UserIcon,
  branch: StorefrontIcon,
  checklistItem: ListChecksIcon,
};

const STEP_ICONS = {
  received: PackageIcon,
  under_inspection: ClipboardTextIcon,
  reconditioning: WrenchIcon,
  ready_for_sale: SealCheckIcon,
  booked: CalendarDotsIcon,
  sold: HandCoinsIcon,
  delivered: KeyIcon,
  started: PlayIcon,
  submitted: PaperPlaneTiltIcon,
  returned: ArrowUUpLeftIcon,
  approved: CheckCircleIcon,
  rejected: XCircleIcon,
  price: TagIcon,
};

// The first line that fits gives the colour, so "not accepted" comes before "accepted".
const TONES = [
  ['fail', /reject|not accepted|cancel|delete|remove|deactivat/],
  ['warn', /return|recondition/],
  ['pass', /approv|accepted|ready|complete|verif|reactivat/],
  ['info', /inspection|submit|start|request|arriv|record|creat|add|upload|book|confirm|new/],
];

export function toneOf(words) {
  return TONES.find(([, pattern]) => pattern.test(words.toLowerCase()))?.[0] ?? 'neutral';
}

export function stepLook(step) {
  return { Icon: STEP_ICONS[step] ?? FileTextIcon, tone: toneOf(step) };
}

export function entryLook({ action, entityType, newValue }) {
  return {
    Icon: RECORD_ICONS[entityType] ?? FileTextIcon,
    tone: toneOf(newValue?.status ?? action),
  };
}

export function notificationLook({ title, link }) {
  let Icon = CarProfileIcon;
  if (link?.includes('inspection')) Icon = RECORD_ICONS.inspection;
  if (link?.includes('appointment')) Icon = RECORD_ICONS.appointment;
  if (link?.includes('sell-request')) Icon = RECORD_ICONS.sellRequest;
  return { Icon, tone: toneOf(title) };
}
