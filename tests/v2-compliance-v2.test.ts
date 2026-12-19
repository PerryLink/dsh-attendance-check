import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runAttendanceComplianceV2 } from '../lib/v2-compliance-v2.js';

describe('dsh-attendance-check v2 compliance', () => {
  it('flags overtime exceeding 36h and enforces HR offlineOnly guard', () => {
    const res = runAttendanceComplianceV2(
      { docId: 'EMP-1', text: 'May timesheet', fields: { monthlyOvertimeHours: 42 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    assert.equal(res.offlineOnlyEnforced, true);
    assert.equal(res.passedDeterministicGate, false);
    assert.equal(res.deterministicFindings[0]?.ruleId, 'ATT-OT-CAP-01');
  });
});
