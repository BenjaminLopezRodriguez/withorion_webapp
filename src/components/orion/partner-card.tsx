import {
  Bookmark,
  CalendarPlus,
  MapPin,
  MoreHorizontal,
  UserPlus,
} from "lucide-react";

import { StatusBadge, type StatusTone } from "@/components/orion/status-badge";
import { TrustProgress } from "@/components/orion/trust-progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PARTNER_STATUS_LABELS,
  type PartnerProfile,
  type PartnerStatus,
  type TrustStage,
} from "@/lib/types";
import { cn, initials, lowerFirst } from "@/lib/utils";

const statusTone: Record<PartnerStatus, StatusTone> = {
  available_this_week: "success",
  open_to_introductions: "primary",
  connected: "neutral",
  currently_assigned: "warning",
};

interface PartnerCardProps {
  partner: PartnerProfile;
  stage: TrustStage;
  saved: boolean;
  connected: boolean;
  onView: () => void;
  onConnect: () => void;
  onSave: () => void;
  onInvite: () => void;
  className?: string;
}

/**
 * One primary action, everything else in an overflow menu (ruleset §28, Hick's
 * Law). The card previously offered four co-equal buttons that wrapped onto a
 * second line — see docs/ui-ux-audit.md A5.
 */
export function PartnerCard({
  partner,
  stage,
  saved,
  connected,
  onView,
  onConnect,
  onSave,
  onInvite,
  className,
}: PartnerCardProps) {
  const shownSkills = partner.verifiedSkills.slice(0, 3);
  const extraSkills = partner.verifiedSkills.length - shownSkills.length;

  return (
    <Card className={cn("shadow-xs", className)}>
      <CardContent className="flex h-full flex-col gap-4 px-5">
        <div className="flex items-start gap-3">
          <Avatar className="size-10">
            <AvatarFallback className="text-xs">
              {initials(partner.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="text-foreground text-sm font-semibold">
              {partner.name}
            </h3>
            <p className="text-foreground-muted text-sm">
              {partner.currentRole}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-1.5 size-8 shrink-0"
                aria-label={`More actions for ${partner.name}`}
              >
                <MoreHorizontal className="size-4" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onView}>
                View full profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onSave}>
                <Bookmark className={cn(saved && "fill-current")} aria-hidden />
                {saved ? "Remove from saved" : "Save for later"}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onInvite}>
                <CalendarPlus aria-hidden />
                Invite for a trial shift
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={statusTone[partner.status]} dot>
            {PARTNER_STATUS_LABELS[partner.status]}
          </StatusBadge>
          <span className="text-foreground-muted inline-flex items-center gap-1 text-xs">
            <MapPin className="size-3" aria-hidden />
            {partner.proximityMiles} mi away
          </span>
        </div>

        <TrustProgress stage={stage} compact />

        {/* Fit is stated as evidence, not as a bare percentage (§64, §68). */}
        <div className="space-y-1">
          <p className="text-sm">
            <span className="text-foreground font-medium tabular-nums">
              {partner.compatibilityScore}% fit
            </span>{" "}
            <span className="text-foreground-muted">
              — {lowerFirst(partner.compatibilityBasis)}.
            </span>
          </p>
          <p className="text-foreground-muted text-xs">
            Orion does not know: {lowerFirst(partner.compatibilityUnknowns)}.
          </p>
        </div>

        <dl className="text-sm">
          <div className="flex gap-2">
            <dt className="text-foreground-muted">Operating</dt>
            <dd className="text-foreground font-medium">
              {partner.yearsOperating} years
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-foreground-muted">Availability</dt>
            <dd className="text-foreground truncate">{partner.availability}</dd>
          </div>
        </dl>

        {/* "Demonstrated on assignments", never a bare "verified" claim (§61). */}
        <div className="space-y-1.5">
          <p className="text-foreground-muted text-xs">
            Demonstrated across {partner.businessesAssisted} recorded
            assignments
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {shownSkills.map((skill) => (
              <li
                key={skill}
                className="bg-muted text-foreground-muted rounded-md px-2 py-0.5 text-xs"
              >
                {skill}
              </li>
            ))}
            {extraSkills > 0 ? (
              <li className="text-foreground-muted px-1 py-0.5 text-xs">
                +{extraSkills} more
              </li>
            ) : null}
          </ul>
        </div>

        <div className="mt-auto pt-1">
          <Button
            variant={connected ? "outline" : "default"}
            onClick={connected ? onInvite : onConnect}
            className="w-full"
          >
            {connected ? (
              <>
                <CalendarPlus aria-hidden />
                Invite for a trial shift
              </>
            ) : (
              <>
                <UserPlus aria-hidden />
                Connect with {partner.name.split(" ")[0]}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
