import * as React from "react";
import { SpotIllustration } from "./SpotIllustration";
import { HUES } from "./tokens";
import { useHueGradients } from "./useHueGradients";

/**
 * No friends yet: one solid person with an empty (dashed) seat beside them
 * and a "+" badge, i.e. "a split needs someone else, add a friend first".
 *
 * Solid-gradient style, multi-hue: blue people (the subject), green badge
 * (add = positive), amber + violet sparkles. No outline; the front person
 * gets a white ring so it sits cleanly in front of the dashed seat.
 */
export function NoFriendsSpot({ className, title }: { className?: string; title?: string }) {
  const g = useHueGradients(["blue", "green", "amber"] as const);

  return (
    <SpotIllustration className={className} title={title} iconId="sb-spot-no-friends">
      {g.defs}

      {/* Sparkles: amber star, violet dot */}
      <path d="M98 18 Q99 23 104 24 Q99 25 98 30 Q97 25 92 24 Q97 23 98 18 Z" fill={g.fill("amber")} />
      <circle cx="17" cy="30" r="3" fill={HUES.violet.from} />

      {/* Empty seat (behind): dashed = nobody here yet */}
      <g fill="none" stroke={g.fill("blue")} strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round">
        <circle cx="74" cy="40" r="11.5" />
        <path d="M55 84 V76 Q55 58 74 58 Q93 58 93 76 V84 Z" strokeLinejoin="round" />
      </g>

      {/* Front person: solid blue, white ring separates it from the seat */}
      <g stroke="#FFFFFF" strokeWidth="4">
        <circle cx="44" cy="44" r="15" fill={g.fill("blue")} />
        <path
          d="M20 92 V84 Q20 64 44 64 Q68 64 68 84 V92 Q68 96 64 96 H24 Q20 96 20 92 Z"
          fill={g.fill("blue")}
          strokeLinejoin="round"
        />
      </g>
      {/* Highlights on the head and shoulder */}
      <path d="M37 38 Q40 34 45 33.5" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M27 80 Q29 72 36 69.5" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* Badge: white ring, green face, white plus */}
      <circle cx="86" cy="86" r="16" fill="#FFFFFF" />
      <circle cx="86" cy="86" r="13" fill={g.fill("green")} />
      <path d="M86 80.5 V91.5 M80.5 86 H91.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </SpotIllustration>
  );
}
