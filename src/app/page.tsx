'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  EyeOff,
  Eye,
  Droplets,
  Zap,
  Building2,
  Sparkles,
  CheckCircle2,
  Flag,
  Clock,
  TrendingDown,
  Activity,
  Search,
  Filter,
  AlertTriangle,
  ArrowUpRight,
  GitMerge,
  MapPin,
  FileText,
  UserCheck,
  RefreshCw,
  Layers,
  ChevronRight,
  PhoneCall,
  Languages,
  Lock,
  Check,
  Info,
  ClipboardList,
  Scale,
} from 'lucide-react';
import {
  INITIAL_CLUSTERS,
  INITIAL_COMPLAINTS,
  RootCauseCluster,
  Complaint,
  Department,
  City,
  Language,
  redactPIIValue,
  redactHouseAddress,
} from '@/data/nivaranData';

interface FeedbackLogItem {
  id: string;
  clusterId: string;
  clusterTitle: string;
  actionType: 'ACCEPTED' | 'FLAGGED';
  officer: string;
  timestamp: string;
  note: string;
}

export default function NivaranDashboardPage() {
  // 1. Privacy & PII Redaction Guardrail State (Default ON for Governance Compliance)
  const [piiRedacted, setPiiRedacted] = useState<boolean>(true);

  // 2. Clusters & Complaints State
  const [clusters, setClusters] = useState<RootCauseCluster[]>(INITIAL_CLUSTERS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);

  // 3. Selected Cluster for Explainable AI Card & Officer Feedback Loop
  const [selectedClusterId, setSelectedClusterId] = useState<string>('CLU-IND-01');

  // 4. Officer Feedback Loop Live Metrics State
  // Base calculation: 22 historical accepted out of 25 reviewed = 88.0%
  const [acceptedCount, setAcceptedCount] = useState<number>(22);
  const [totalReviewedCount, setTotalReviewedCount] = useState<number>(25);
  const [scheduledPreventiveCount, setScheduledPreventiveCount] = useState<number>(19);
  const [totalActionItemsCount, setTotalActionItemsCount] = useState<number>(24);
  const [officerNoteInput, setOfficerNoteInput] = useState<string>('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [feedbackLogs, setFeedbackLogs] = useState<FeedbackLogItem[]>([
    {
      id: 'LOG-101',
      clusterId: 'CLU-IND-01',
      clusterTitle: 'Contaminated & Low-Pressure Narmada Supply Line Leak',
      actionType: 'ACCEPTED',
      officer: 'Er. Pradeep Parihar (EE, PHE Indore)',
      timestamp: 'Today, 09:15 AM',
      note: 'Joint inspection with PWD scheduled; 300mm collar replacement kit dispatched.',
    },
    {
      id: 'LOG-102',
      clusterId: 'CLU-BPL-04',
      clusterTitle: 'Kolar Gravity Main Air-Lock & Tail-End Dry Taps',
      actionType: 'ACCEPTED',
      officer: 'Er. Anjali Deshmukh (SE, PHE Bhopal)',
      timestamp: 'Today, 08:40 AM',
      note: 'Air valve replacement approved; pump house feeder relay coordination logged.',
    },
  ]);

  // 5. Filters for Clusters & 60 Citizen Complaints Table
  const [selectedCity, setSelectedCity] = useState<'ALL' | City>('ALL');
  const [selectedDept, setSelectedDept] = useState<'ALL' | Department>('ALL');
  const [selectedWard, setSelectedWard] = useState<string>('ALL');
  const [selectedLang, setSelectedLang] = useState<'ALL' | Language>('ALL');
  const [onlyQualitySignals, setOnlyQualitySignals] = useState<boolean>(false);
  const [filterBySelectedCluster, setFilterBySelectedCluster] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Derived KPI Metrics
  const acceptanceRatePct = useMemo(() => {
    return Math.round((acceptedCount / totalReviewedCount) * 100);
  }, [acceptedCount, totalReviewedCount]);

  const actionClosureRatePct = useMemo(() => {
    return Math.round((scheduledPreventiveCount / totalActionItemsCount) * 100);
  }, [scheduledPreventiveCount, totalActionItemsCount]);

  const selectedCluster = useMemo(() => {
    return clusters.find((c) => c.id === selectedClusterId) || clusters[0];
  }, [clusters, selectedClusterId]);

  const allWards = useMemo(() => {
    return Array.from(new Set(INITIAL_COMPLAINTS.map((c) => c.ward)));
  }, []);

  // Filtered Root-Cause Clusters
  const filteredClusters = useMemo(() => {
    return clusters.filter((clu) => {
      if (selectedCity !== 'ALL' && clu.city !== selectedCity) return false;
      if (selectedDept !== 'ALL' && clu.primaryDepartment !== selectedDept) return false;
      if (selectedWard !== 'ALL' && clu.ward !== selectedWard) return false;
      if (onlyQualitySignals && !clu.hasResolutionQualitySignal) return false;
      return true;
    });
  }, [clusters, selectedCity, selectedDept, selectedWard, onlyQualitySignals]);

  // Filtered 60 Citizen Complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter((cmp) => {
      if (filterBySelectedCluster && cmp.clusterId !== selectedClusterId) return false;
      if (selectedCity !== 'ALL' && cmp.city !== selectedCity) return false;
      if (selectedDept !== 'ALL' && cmp.department !== selectedDept) return false;
      if (selectedWard !== 'ALL' && cmp.ward !== selectedWard) return false;
      if (selectedLang !== 'ALL' && cmp.language !== selectedLang) return false;
      if (onlyQualitySignals && cmp.status !== 'Reopened (<15d)') return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesId = cmp.cmHelplineId.toLowerCase().includes(q) || cmp.id.toLowerCase().includes(q);
        const matchesWard = cmp.ward.toLowerCase().includes(q);
        const matchesText = cmp.complaintText.toLowerCase().includes(q);
        const matchesTaxonomy = cmp.taxonomy.toLowerCase().includes(q);
        const matchesName = !piiRedacted && cmp.citizenName.toLowerCase().includes(q);
        return matchesId || matchesWard || matchesText || matchesTaxonomy || matchesName;
      }
      return true;
    });
  }, [
    complaints,
    filterBySelectedCluster,
    selectedClusterId,
    selectedCity,
    selectedDept,
    selectedWard,
    selectedLang,
    onlyQualitySignals,
    searchQuery,
    piiRedacted,
  ]);

  // Officer Feedback Handlers
  const handleAcceptPreventiveAction = (cluster: RootCauseCluster) => {
    const note =
      officerNoteInput.trim() ||
      `Preventive Playbook accepted & inter-departmental work order dispatched to ${cluster.primaryDepartment} + ${cluster.linkedDepartment}.`;

    setClusters((prev) =>
      prev.map((c) =>
        c.id === cluster.id
          ? {
              ...c,
              reviewStatus: 'Preventive Action Scheduled',
              reviewedBy: 'Nodal Officer (CM Helpline 181 Cell)',
              reviewedAt: 'Just now',
              officerNotes: note,
            }
          : c
      )
    );

    // Update live KPI metrics
    setAcceptedCount((prev) => prev + 1);
    setTotalReviewedCount((prev) => prev + 1);
    setScheduledPreventiveCount((prev) => prev + 1);
    setTotalActionItemsCount((prev) => prev + 1);

    // Also update linked open complaints in that cluster to 'In Progress'
    setComplaints((prev) =>
      prev.map((cmp) =>
        cmp.clusterId === cluster.id && cmp.status === 'Open'
          ? { ...cmp, status: 'In Progress' }
          : cmp
      )
    );

    setFeedbackLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        clusterId: cluster.id,
        clusterTitle: cluster.title,
        actionType: 'ACCEPTED',
        officer: 'Nodal Officer (State 181 Intelligence Desk)',
        timestamp: 'Just now',
        note,
      },
      ...prev,
    ]);

    setOfficerNoteInput('');
    setFeedbackBanner(
      `Preventive Action Playbook scheduled for ${cluster.id} (${cluster.ward}). Root-Cause Review Acceptance updated live!`
    );
    setTimeout(() => setFeedbackBanner(null), 6000);
  };

  const handleFlagRootCauseForReview = (cluster: RootCauseCluster) => {
    const note =
      officerNoteInput.trim() ||
      `Flagged AI Root-Cause inference for manual field verification by Zonal Executive Engineer (${cluster.ward}).`;

    setClusters((prev) =>
      prev.map((c) =>
        c.id === cluster.id
          ? {
              ...c,
              reviewStatus: 'Flagged for Cross-Dept Review',
              reviewedBy: 'Nodal Officer (CM Helpline 181 Cell)',
              reviewedAt: 'Just now',
              officerNotes: note,
            }
          : c
      )
    );

    // Flagging increases total reviewed denominator, recalculating acceptance rate live
    setTotalReviewedCount((prev) => prev + 1);

    setFeedbackLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        clusterId: cluster.id,
        clusterTitle: cluster.title,
        actionType: 'FLAGGED',
        officer: 'Nodal Officer (State 181 Intelligence Desk)',
        timestamp: 'Just now',
        note,
      },
      ...prev,
    ]);

    setOfficerNoteInput('');
    setFeedbackBanner(
      `Cluster ${cluster.id} flagged for manual engineering audit. Root-Cause Review Acceptance recalculated live.`
    );
    setTimeout(() => setFeedbackBanner(null), 6000);
  };

  const getDepartmentBadge = (dept: Department) => {
    switch (dept) {
      case 'PHE (Water)':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            <Droplets className="w-3.5 h-3.5 text-sky-600" />
            PHE (Water)
          </span>
        );
      case 'MPPKVVCL (Electricity)':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
            <Zap className="w-3.5 h-3.5 text-amber-600" />
            MPPKVVCL (Electricity)
          </span>
        );
      case 'Nagar Nigam':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
            Nagar Nigam
          </span>
        );
    }
  };

  const totalReopenedUnder15d = useMemo(
    () => complaints.filter((c) => c.status === 'Reopened (<15d)').length,
    [complaints]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Government Governance Banner */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="font-semibold tracking-wide uppercase text-orange-300">
              मध्यप्रदेश शासन • लोक सेवा प्रबंधन विभाग (Department of Public Service Management, Govt. of MP)
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
              <Scale className="w-3.5 h-3.5" />
              DPDP Act & State AI Governance Guardrails Active
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              CM Helpline 181 • Indore & Bhopal Urban Diagnostics
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-[#0B1E3B] text-white shadow-lg sticky top-0 z-30 border-b border-slate-700/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md shrink-0 border border-orange-300/30">
              <PhoneCall className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Nivaran-360
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-orange-500/20 text-orange-300 border border-orange-400/30">
                  CM Helpline 181 Root-Cause Intelligence
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Multilingual Semantic Clustering, Resolution-Quality Signals (&lt;15d Reopens) & Inter-Departmental Preventive Playbooks
              </p>
            </div>
          </div>

          {/* Privacy & PII Redaction Guardrail Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all ${
                piiRedacted
                  ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-100 shadow-sm'
                  : 'bg-rose-950/90 border-rose-500/70 text-rose-100 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2">
                {piiRedacted ? (
                  <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Eye className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span>Privacy & PII Redaction Guardrail</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                        piiRedacted ? 'bg-emerald-500/30 text-emerald-200' : 'bg-rose-500/30 text-rose-200'
                      }`}
                    >
                      {piiRedacted ? 'MASKED [REDACTED_PII]' : 'UNMASKED (AUTHORIZED)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {piiRedacted
                      ? 'Citizen names, phone numbers & house plots masked for AI analytics'
                      : 'Displaying raw citizen PII for L1/L2 field verification'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                id="pii-redaction-toggle"
                onClick={() => setPiiRedacted((prev) => !prev)}
                aria-pressed={piiRedacted}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  piiRedacted ? 'bg-emerald-500' : 'bg-slate-600'
                }`}
              >
                <span className="sr-only">Toggle PII Redaction</span>
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                    piiRedacted ? 'translate-x-7' : 'translate-x-0'
                  }`}
                >
                  {piiRedacted ? (
                    <EyeOff className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-rose-600" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Advisory Governance Guardrail Strip */}
      <div className="bg-amber-50 border-b border-amber-200/90 px-4 sm:px-8 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Governance Safeguard:</strong> Resolution-Quality Review Signals (&lt;15-day repeat reopens) are{' '}
              <span className="underline decoration-amber-600 font-bold">
                Advisory Only — No Automated Adverse Action Against Officers
              </span>
              . Designed to surface systemic cross-department bottlenecks (e.g., PWD road digging impacting PHE water lines).
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[11px] font-semibold text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-md border border-amber-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
            <span>Human-in-the-Loop Officer Approval Required</span>
          </div>
        </div>
      </div>

      {/* Live Feedback Notification Banner */}
      {feedbackBanner && (
        <div className="bg-emerald-900 text-white px-4 sm:px-8 py-3 shadow-md animate-fade-in">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
              <span className="font-medium">{feedbackBanner}</span>
            </div>
            <button
              onClick={() => setFeedbackBanner(null)}
              className="text-xs font-semibold underline text-emerald-200 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="max-w-[1440px] mx-auto w-full px-4 sm:px-8 py-6 space-y-6 flex-1">
        {/* SECTION 1: CM Helpline Success KPI Cards */}
        <section aria-label="CM Helpline Success Metrics">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Activity className="w-4 h-4 text-orange-600" />
              <span>CM Helpline 181 Root-Cause Intelligence KPIs (Indore & Bhopal Pilot Wards)</span>
            </h2>
            <span className="text-xs text-slate-500">
              Dataset: <strong>60 De-identified Citizen Complaints</strong> grouped into{' '}
              <strong>6 Root-Cause Clusters</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Repeat Complaint Rate */}
            <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Repeat Complaint Rate
                </span>
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900">-34%</span>
                <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  ↓ YoY after Cluster Playbooks
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Currently tracking <strong>{totalReopenedUnder15d} reopened tickets (&lt;15 days)</strong> across 5 flagged clusters for joint root-cause remediation.
              </p>
            </div>

            {/* KPI 2: Time to Identify Emerging Issue */}
            <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Time to Identify Emerging Issue
                </span>
                <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-sky-600" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900">4.2 hrs</span>
                <span className="inline-flex items-center text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                  vs. 72 hrs manual triage
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Cross-lingual Hindi/Hinglish/English semantic clustering detects ward-level surges once ≥5 similar calls arrive.
              </p>
            </div>

            {/* KPI 3: Root-Cause Review Acceptance (LIVE UPDATED BY OFFICER FEEDBACK LOOP) */}
            <div className="bg-white rounded-xl p-5 border-2 border-indigo-500/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-bl-lg uppercase tracking-wider">
                Live Officer Loop
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-900">
                  Root-Cause Review Acceptance
                </span>
                <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center mt-2">
                  <UserCheck className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span
                  id="kpi-acceptance-rate"
                  className="text-3xl font-extrabold text-indigo-950 transition-all"
                >
                  {acceptanceRatePct}%
                </span>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                  {acceptedCount} / {totalReviewedCount} Verified
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Updates live when Nodal Officers click <strong>Accept &amp; Schedule</strong> or <strong>Flag Root-Cause</strong> in the Explainable AI Card.
              </p>
            </div>

            {/* KPI 4: Action Closure Rate */}
            <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Action Closure Rate
                </span>
                <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-amber-600" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span id="kpi-closure-rate" className="text-3xl font-extrabold text-slate-900">
                  {actionClosureRatePct}%
                </span>
                <span className="inline-flex items-center text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  {scheduledPreventiveCount} / {totalActionItemsCount} Playbooks Closed
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Verified permanent closures with zero citizen reopen for 15+ days post inter-departmental preventive action.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: Filter Bar for Wards, Departments & Resolution-Quality Signals */}
        <section
          aria-label="Global Ward and Department Filters"
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Filter className="w-4 h-4 text-orange-600" />
                <span>Filter Intelligence:</span>
              </div>

              {/* City Filter */}
              <select
                aria-label="Filter by City"
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value as 'ALL' | City);
                  setSelectedWard('ALL');
                }}
                className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All Cities (Indore & Bhopal)</option>
                <option value="Indore">Indore (30 Complaints / 3 Wards)</option>
                <option value="Bhopal">Bhopal (30 Complaints / 3 Wards)</option>
              </select>

              {/* Department Filter */}
              <select
                aria-label="Filter by Department"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value as 'ALL' | Department)}
                className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All Departments (PHE, MPPKVVCL, Nagar Nigam)</option>
                <option value="PHE (Water)">PHE (Water) — 20 Complaints</option>
                <option value="MPPKVVCL (Electricity)">MPPKVVCL (Electricity) — 20 Complaints</option>
                <option value="Nagar Nigam">Nagar Nigam — 20 Complaints</option>
              </select>

              {/* Ward Filter */}
              <select
                aria-label="Filter by Ward"
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All 6 Pilot Wards</option>
                {allWards.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </select>

              {/* Resolution-Quality Review Signal Filter */}
              <button
                type="button"
                onClick={() => setOnlyQualitySignals((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                  onlyQualitySignals
                    ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                    : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Only &lt;15d Reopen Quality Signals</span>
              </button>
            </div>

            {(selectedCity !== 'ALL' ||
              selectedDept !== 'ALL' ||
              selectedWard !== 'ALL' ||
              selectedLang !== 'ALL' ||
              onlyQualitySignals ||
              filterBySelectedCluster ||
              searchQuery !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCity('ALL');
                  setSelectedDept('ALL');
                  setSelectedWard('ALL');
                  setSelectedLang('ALL');
                  setOnlyQualitySignals(false);
                  setFilterBySelectedCluster(false);
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </section>

        {/* SECTION 3: Split View — Root-Cause Clusters (Left) + Explainable AI Card & Officer Feedback Loop (Right) */}
        <section
          aria-label="Root-Cause Clusters and Explainable AI Workspace"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* LEFT COLUMN (7 cols): Root-Cause Clusters List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-600" />
                  <span>Root-Cause Clusters (Duplicate & Near-Duplicate Grouping)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any cluster card to inspect its Explainable AI Root Cause, Cross-Department Link & Preventive Playbook
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-800">
                Showing {filteredClusters.length} of {clusters.length} Clusters
              </span>
            </div>

            <div className="space-y-3.5">
              {filteredClusters.map((clu) => {
                const isSelected = clu.id === selectedCluster.id;
                return (
                  <article
                    key={clu.id}
                    onClick={() => setSelectedClusterId(clu.id)}
                    className={`cursor-pointer rounded-xl p-5 transition-all border-2 ${
                      isSelected
                        ? 'bg-white border-indigo-600 shadow-md ring-2 ring-indigo-500/15'
                        : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    {/* Top Row: ID, City/Ward, Department, Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                          {clu.id}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                          <MapPin className="w-3.5 h-3.5 text-orange-600" />
                          {clu.city} • {clu.ward}
                        </span>
                        {getDepartmentBadge(clu.primaryDepartment)}
                      </div>

                      <div className="flex items-center gap-2">
                        {clu.reviewStatus === 'Preventive Action Scheduled' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <Check className="w-3 h-3" />
                            Action Scheduled
                          </span>
                        )}
                        {clu.reviewStatus === 'Flagged for Cross-Dept Review' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <Flag className="w-3 h-3" />
                            Flagged for Audit
                          </span>
                        )}
                        {clu.reviewStatus === 'Pending Officer Review' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                            <Clock className="w-3 h-3" />
                            Pending Review
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Cluster Title & Taxonomy */}
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                          {clu.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          <span className="font-semibold text-slate-700">Taxonomy:</span> {clu.taxonomy} •{' '}
                          <span className="font-semibold text-indigo-700">
                            Cross-Dept Link: {clu.linkedDepartment}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700">
                          Inspect AI Card
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>

                    {/* Metrics Strip inside Cluster Card */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                          <strong>{clu.complaintCount}</strong> Grouped Complaints
                        </span>
                        <span
                          className={`font-semibold px-2.5 py-1 rounded-md ${
                            clu.reopenUnder15DaysCount >= 5
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <strong>{clu.reopenUnder15DaysCount}</strong> Reopened (&lt;15 Days)
                        </span>
                        <span className="text-slate-500">
                          AI Confidence: <strong className="text-slate-800">{clu.aiConfidence}%</strong>
                        </span>
                        <span className="text-slate-500">
                          Detected in: <strong className="text-slate-800">{clu.emergingTimeHours} hrs</strong>
                        </span>
                      </div>
                    </div>

                    {/* Resolution-Quality Review Signal Banner (when repeated reopens <15 days) */}
                    {clu.hasResolutionQualitySignal && (
                      <div className="mt-3 rounded-lg bg-amber-50/90 border border-amber-300 px-3.5 py-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-bold text-amber-950 flex items-center gap-1.5">
                            <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
                            Resolution-Quality Review Signal (Repeated Reopens &lt;15 Days)
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 font-bold text-[10px] uppercase tracking-wide">
                            {clu.advisoryNotice}
                          </span>
                        </div>
                        <p className="text-amber-900 mt-1 leading-relaxed">{clu.resolutionSignalReason}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Explainable AI Card + Preventive Playbook + Officer Feedback Loop */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white rounded-2xl border-2 border-indigo-600/90 shadow-lg overflow-hidden">
              {/* Explainable AI Header */}
              <div className="bg-gradient-to-r from-[#0B1E3B] via-indigo-950 to-slate-900 text-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Explainable AI Root-Cause Card
                  </span>
                  <span className="font-mono text-xs text-slate-300 font-semibold">
                    {selectedCluster.id} • {selectedCluster.aiConfidence}% Match
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mt-2.5 leading-snug">
                  {selectedCluster.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span>
                    📍 {selectedCluster.city} — <strong>{selectedCluster.ward}</strong>
                  </span>
                  <span>•</span>
                  <span>{selectedCluster.primaryDepartment}</span>
                </div>
              </div>

              {/* Explainable AI Body */}
              <div className="p-5 space-y-5">
                {/* Advisory Guardrail Badge inside Card */}
                {selectedCluster.hasResolutionQualitySignal && (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-amber-950">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Resolution-Quality Review Signal Triggered</span>
                    </div>
                    <p className="text-amber-900 mt-1 leading-relaxed">
                      <strong>{selectedCluster.reopenUnder15DaysCount} of {selectedCluster.complaintCount} complaints</strong> in {selectedCluster.ward} reopened within 15 days of prior closure.
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-200/80 text-amber-950 font-bold text-[11px]">
                      <Scale className="w-3.5 h-3.5" />
                      {selectedCluster.advisoryNotice}
                    </div>
                  </div>
                )}

                {/* 1. Likely Root Cause & Cross-Department Link */}
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-indigo-600" />
                      <span>Likely Root Cause (Multilingual NLP Synthesis)</span>
                    </h4>
                    <p className="text-sm text-slate-800 mt-1.5 leading-relaxed font-medium">
                      {selectedCluster.likelyRootCause}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-2 font-mono">
                      Hotspot: {selectedCluster.spatialHotspot}
                    </p>
                  </div>

                  <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                      <GitMerge className="w-4 h-4 text-indigo-600" />
                      <span>Cross-Department Dependency Link</span>
                    </h4>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-indigo-900">
                      <span className="px-2 py-0.5 rounded bg-white border border-indigo-200">
                        {selectedCluster.primaryDepartment}
                      </span>
                      <span>↔</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-indigo-200">
                        {selectedCluster.linkedDepartment}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-950 mt-2 leading-relaxed">
                      {selectedCluster.crossDepartmentLink}
                    </p>
                  </div>
                </div>

                {/* 2. Preventive Action Playbook */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2.5">
                    <ClipboardList className="w-4 h-4 text-emerald-600" />
                    <span>Preventive Action Playbook (Standard Operating Protocol)</span>
                  </h4>
                  <div className="space-y-2.5">
                    {selectedCluster.preventivePlaybook.map((step) => (
                      <div
                        key={step.stepNumber}
                        className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                          <span>
                            Step {step.stepNumber}: {step.role}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                            SLA: {step.slaHours}h
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1 leading-relaxed">{step.action}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Officer Feedback Loop (Updates Root-Cause Review Acceptance Live) */}
                <div className="rounded-xl bg-slate-900 text-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-orange-400" />
                      <span>Officer Feedback Loop (Human-in-the-Loop)</span>
                    </h4>
                    <span className="text-[11px] text-slate-300">
                      Live Acceptance: <strong className="text-emerald-400">{acceptanceRatePct}%</strong>
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Validate AI root-cause diagnosis for <strong>{selectedCluster.id}</strong>. Your action updates the state-level <strong>Root-Cause Review Acceptance</strong> &amp; <strong>Action Closure Rate</strong> metrics in real time.
                  </p>

                  <div>
                    <label htmlFor="officer-note-input" className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Optional Nodal Officer Directive / Inspection Remark:
                    </label>
                    <input
                      id="officer-note-input"
                      type="text"
                      value={officerNoteInput}
                      onChange={(e) => setOfficerNoteInput(e.target.value)}
                      placeholder="e.g., Joint PWD-PHE site inspection scheduled for 11:00 AM..."
                      className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      id="btn-accept-preventive-action"
                      onClick={() => handleAcceptPreventiveAction(selectedCluster)}
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Accept &amp; Schedule Preventive Action</span>
                    </button>

                    <button
                      type="button"
                      id="btn-flag-root-cause"
                      onClick={() => handleFlagRootCauseForReview(selectedCluster)}
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow transition-colors cursor-pointer"
                    >
                      <Flag className="w-4 h-4 shrink-0" />
                      <span>Flag Root-Cause for Review</span>
                    </button>
                  </div>

                  {selectedCluster.reviewedBy && (
                    <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                      <span className="font-semibold text-emerald-300">Latest Action:</span>{' '}
                      {selectedCluster.reviewStatus} by {selectedCluster.reviewedBy} ({selectedCluster.reviewedAt})
                      {selectedCluster.officerNotes && (
                        <p className="italic text-slate-400 mt-0.5">&ldquo;{selectedCluster.officerNotes}&rdquo;</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Filter Button to inspect only this cluster's 10 complaints below */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setFilterBySelectedCluster((prev) => !prev)}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-2 transition-colors ${
                      filterBySelectedCluster
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>
                      {filterBySelectedCluster
                        ? `Showing Only ${selectedCluster.id} Complaints (Click to Show All 60)`
                        : `Filter Table Below to ${selectedCluster.complaintCount} Complaints in ${selectedCluster.id}`}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Officer Audit Trail Mini-Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>Recent Officer Feedback Loop Audit Log</span>
              </h4>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {feedbackLogs.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-800">{item.clusterId}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          item.actionType === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {item.actionType === 'ACCEPTED' ? 'ACCEPTED & SCHEDULED' : 'FLAGGED FOR REVIEW'}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1 text-[11px]">{item.note}</p>
                    <p className="text-slate-400 mt-0.5 text-[10px]">
                      {item.officer} • {item.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* SECTION 4: De-identified Dataset of 60 Citizen Complaints (Hindi, Hinglish, English) */}
        <section
          aria-label="De-identified Citizen Complaints Dataset"
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
        >
          <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-slate-50/60">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Languages className="w-5 h-5 text-indigo-600" />
                  <span>
                    De-Identified Citizen Grievance Stream (60 Multilingual CM Helpline 181 Tickets)
                  </span>
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    piiRedacted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                >
                  {piiRedacted ? 'PII Redaction: ACTIVE ([REDACTED_PII])' : 'PII Redaction: OFF (Raw View)'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Includes Hindi, Hinglish, and English complaints across Indore (Ward 12 Vijay Nagar, Ward 18 Palasia, Ward 64 Rajwada) and Bhopal (Ward 4 MP Nagar, Ward 42 Arera Colony, Ward 80 Kolar Road).
              </p>
            </div>

            {/* Table Search & Language Filter */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 181 ID, ward, keyword..."
                  className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
                />
              </div>

              <select
                aria-label="Filter by Language"
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value as 'ALL' | Language)}
                className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All Languages (Hindi / Hinglish / English)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Hinglish">Hinglish (Romanized Hindi)</option>
                <option value="English">English</option>
              </select>

              <span className="text-xs font-bold px-3 py-2 rounded-lg bg-slate-200/80 text-slate-800">
                Showing {filteredComplaints.length} / {complaints.length} Complaints
              </span>
            </div>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-3 px-4">CM Helpline ID &amp; Cluster</th>
                  <th className="py-3 px-4">Ward &amp; Department</th>
                  <th className="py-3 px-4">Citizen Name &amp; Phone (PII Guardrail)</th>
                  <th className="py-3 px-4">Language</th>
                  <th className="py-3 px-4 min-w-[320px]">Multilingual Grievance Narrative</th>
                  <th className="py-3 px-4">Resolution Quality &amp; Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredComplaints.map((cmp) => {
                  const isReopened = cmp.status === 'Reopened (<15d)';
                  return (
                    <tr
                      key={cmp.id}
                      onClick={() => setSelectedClusterId(cmp.clusterId)}
                      className={`hover:bg-indigo-50/40 transition-colors cursor-pointer ${
                        cmp.clusterId === selectedClusterId ? 'bg-indigo-50/25' : ''
                      }`}
                    >
                      {/* Helpline ID & Cluster */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900">{cmp.cmHelplineId}</div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900 font-semibold">
                            {cmp.clusterId}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Sim: {Math.round(cmp.similarityScore * 100)}%
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{cmp.filedAt}</div>
                      </td>

                      {/* Ward & Department */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-900">
                          {cmp.city} — {cmp.ward}
                        </div>
                        <div className="mt-1">{getDepartmentBadge(cmp.department)}</div>
                        <div className="text-[11px] text-slate-500 mt-1">{cmp.taxonomy}</div>
                      </td>

                      {/* Citizen Name, Phone & Address with PII Redaction Guardrail */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-500 font-medium">Name:</span>
                            <span
                              className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                                piiRedacted
                                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                  : 'bg-rose-50 text-slate-900 border border-rose-200'
                              }`}
                            >
                              {redactPIIValue(cmp.citizenName, piiRedacted)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-500 font-medium">Phone:</span>
                            <span
                              className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                                piiRedacted
                                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                  : 'bg-rose-50 text-slate-900 border border-rose-200'
                              }`}
                            >
                              {redactPIIValue(cmp.phoneNumber, piiRedacted)}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Loc: {redactHouseAddress(cmp.houseAddress, piiRedacted)}
                          </div>
                        </div>
                      </td>

                      {/* Language Badge */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-semibold text-[11px] border ${
                            cmp.language === 'Hindi'
                              ? 'bg-orange-50 text-orange-800 border-orange-200'
                              : cmp.language === 'Hinglish'
                              ? 'bg-purple-50 text-purple-800 border-purple-200'
                              : 'bg-slate-100 text-slate-800 border-slate-300'
                          }`}
                        >
                          {cmp.language}
                        </span>
                      </td>

                      {/* Complaint Text */}
                      <td className="py-3.5 px-4 align-top">
                        <p className="text-slate-800 leading-relaxed font-normal">{cmp.complaintText}</p>
                        <div className="mt-1 text-[11px] text-slate-400">
                          Assigned Escalation Tier: <strong className="text-slate-600">{cmp.assignedLevel}</strong>
                        </div>
                      </td>

                      {/* Status & Resolution Quality Signal */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        {isReopened ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              <RefreshCw className="w-3 h-3 text-amber-700" />
                              Reopened (&lt;15d)
                            </span>
                            <div className="text-[11px] font-semibold text-amber-800">
                              Reopened {cmp.reopenCount}x • {cmp.daysSinceLastClosure}d after closure
                            </div>
                            <div className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded inline-block">
                              Advisory Review Signal
                            </div>
                          </div>
                        ) : cmp.status === 'In Progress' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                            <Clock className="w-3 h-3" />
                            In Progress
                          </span>
                        ) : cmp.status === 'Closed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Closed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
                            Open Ticket
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 px-4 sm:px-8 border-t border-slate-800 mt-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-200">
              Nivaran-360: CM Helpline 181 Root-Cause Intelligence • Madhya Pradesh Public Service Management
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Built with Next.js (App Router), Tailwind CSS &amp; Lucide Icons • Compliant with DPDP De-identification &amp; Non-Punitive Advisory AI Guardrails
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
              60 Multilingual Complaints (Hindi • Hinglish • English)
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-800 text-emerald-300 border border-slate-700">
              PII Guardrail: {piiRedacted ? '[REDACTED_PII]' : 'Unmasked'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
