import { NextResponse } from 'next/server';
import { setDecision } from '@/lib/data';
import type { AdminAction } from '@/lib/types';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const rawAction = body?.action;
  let action: AdminAction | undefined;
  if (rawAction !== undefined) {
    if (rawAction === 'accept_primary' || rawAction === 'accept_secondary' || rawAction === 'override_reset') {
      action = rawAction;
    } else {
      return NextResponse.json({ error: 'Invalid admin action.' }, { status: 400 });
    }
  }

  const legacyStatus = body?.status;
  const legacyOverride = body?.override === true;
  const legacyResetClock = body?.resetClock === true;

  const status = action ? 'YES' : legacyStatus;
  const override = action ? action === 'override_reset' : legacyOverride;
  const resetClock = action ? action === 'override_reset' : legacyResetClock;

  if (status !== 'YES' && status !== 'NO') {
    return NextResponse.json({ error: 'Status must be YES or NO.' }, { status: 400 });
  }

  try {
    // The relationship state is locked in version control (lib/relationship-config.ts),
    // so setDecision always reports that it cannot be changed at runtime.
    const result = await setDecision(status, override, resetClock, action);
    return NextResponse.json({ error: result.reason }, { status: 423 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to set decision', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
