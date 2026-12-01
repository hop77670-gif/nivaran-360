import { NextResponse } from 'next/server';
import { INITIAL_CLUSTERS, INITIAL_COMPLAINTS } from '@/data/nivaranData';

export async function GET() {
  return NextResponse.json({
    application: 'Nivaran-360: CM Helpline 181 Root-Cause Intelligence',
    jurisdiction: 'Madhya Pradesh Public Service Management (Indore & Bhopal)',
    governanceGuardrails: {
      piiRedactionDefault: true,
      redactionToken: '[REDACTED_PII]',
      resolutionQualityAdvisory: 'Advisory Only — No Automated Adverse Action Against Officers',
    },
    kpis: {
      repeatComplaintRateDelta: '-34%',
      timeToIdentifyEmergingIssueHours: 4.2,
      rootCauseReviewAcceptancePct: 88,
      actionClosureRatePct: 79,
    },
    counts: {
      totalComplaints: INITIAL_COMPLAINTS.length,
      totalClusters: INITIAL_CLUSTERS.length,
      reopenedUnder15Days: INITIAL_COMPLAINTS.filter((c) => c.status === 'Reopened (<15d)').length,
    },
    clusters: INITIAL_CLUSTERS,
    complaints: INITIAL_COMPLAINTS,
  });
}
