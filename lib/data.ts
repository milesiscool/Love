import { milestones } from '@/lib/milestones';
import { relationshipState } from '@/lib/relationship-config';
import type { AdminAction, Milestone, RelationshipState } from '@/lib/types';

export async function getNormalizedState() {
  const state: RelationshipState = relationshipState;
  const now = Date.now();

  const normalizedMilestones: Milestone[] = milestones
    .map((milestone) => {
      const kind: Milestone['kind'] = new Date(milestone.date_utc).getTime() <= now ? 'past' : 'future';
      return {
        ...milestone,
        kind
      };
    })
    .sort((a, b) => +new Date(a.date_utc) - +new Date(b.date_utc));

  return {
    state,
    milestones: normalizedMilestones
  };
}

/**
 * The relationship decision is set once and lives in version control
 * (lib/relationship-config.ts). It is intentionally read-only at runtime so it can
 * never be changed by accident. To update it, edit lib/relationship-config.ts and
 * redeploy.
 */
export async function setDecision(
  _status: 'YES' | 'NO',
  _override = false,
  _resetClock = false,
  _action?: AdminAction
) {
  return {
    ok: false as const,
    reason: 'Relationship state is locked in version control (lib/relationship-config.ts). Edit it there and redeploy to change it.'
  };
}
