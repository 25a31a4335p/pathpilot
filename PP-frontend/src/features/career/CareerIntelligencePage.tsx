import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { INDIA_SECTORS } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { careerService } from '@/services/careerService';
import type { CareerPathway } from '@/types';
import { QUALIFICATION_LABELS, QUALIFICATION_RANK, USER_MODE_LABELS } from '@/utils/format';

export function CareerIntelligencePage() {
  useDocumentTitle('Career Intelligence');
  const { user } = useApp();
  const [pathways, setPathways] = useState<CareerPathway[]>([]);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState('');
  const [selectedPathId, setSelectedPathId] = useState<string>('');

  useEffect(() => {
    let active = true;
    careerService
      .listCareerPathways()
      .then((res) => {
        if (active) {
          setPathways(res);
          if (res[0]) setSelectedPathId(res[0].id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const userSkillsLower = useMemo(
    () => new Set((user?.skills || []).map((s) => s.toLowerCase())),
    [user],
  );

  const enrichedPathways = useMemo(() => {
    const userQualRank = QUALIFICATION_RANK[user?.highestQualification || 'graduate'];
    return pathways
      .filter((p) => !sectorFilter || p.sector === sectorFilter)
      .map((p) => {
        const entryRank = QUALIFICATION_RANK[p.entryQualification];
        const meetsQualification = userQualRank >= entryRank;
        const matchedSkills = p.coreSkills.filter((sk) => userSkillsLower.has(sk.toLowerCase()));
        const missingSkills = p.coreSkills.filter((sk) => !userSkillsLower.has(sk.toLowerCase()));
        const skillMatchPct = Math.round((matchedSkills.length / p.coreSkills.length) * 100);
        const modeAligned = user ? p.targetModes.includes(user.mode) : false;
        const relevanceScore = Math.min(
          98,
          Math.round(skillMatchPct * 0.65 + (modeAligned ? 20 : 5) + (user?.preferredSectors.includes(p.sector) ? 15 : 0)),
        );
        return {
          pathway: p,
          meetsQualification,
          matchedSkills,
          missingSkills,
          skillMatchPct,
          relevanceScore,
          modeAligned,
        };
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }, [pathways, sectorFilter, user, userSkillsLower]);

  const activeDetail =
    enrichedPathways.find((item) => item.pathway.id === selectedPathId) || enrichedPathways[0];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Qualification & Skill-Gap Engine"
        title="Career Intelligence"
        description="Explore multi-stage pathways across Indian industries. Hard entry qualification eligibility is always separated from skill relevance."
        actions={
          <Select
            aria-label="Filter career pathways by sector"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-60"
          >
            <option value="">All Sectors</option>
            {INDIA_SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Pathway Selector List */}
          <div className="space-y-3 lg:col-span-5">
            {enrichedPathways.map((item) => {
              const isSelected = activeDetail?.pathway.id === item.pathway.id;
              return (
                <button
                  key={item.pathway.id}
                  type="button"
                  onClick={() => setSelectedPathId(item.pathway.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-plum-800 bg-cream-50 shadow-elevated ring-2 ring-plum-800/15'
                      : 'border-cream-300 bg-cream-50 hover:border-plum-700/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral">{item.pathway.sector}</Badge>
                    <Badge tone={item.meetsQualification ? 'teal' : 'orange'}>
                      {item.meetsQualification ? 'Qualification Eligible' : 'Upskill Qualification'}
                    </Badge>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-charcoal-900">
                    {item.pathway.title}
                  </h2>
                  <p className="mt-1 text-xs text-charcoal-600">{item.pathway.typicalSalaryRangeINR}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-medium text-charcoal-700">
                      Skill Alignment: {item.skillMatchPct}%
                    </span>
                    <span className="font-semibold text-gold-700">
                      Relevance: {item.relevanceScore}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Pathway Deep-Dive */}
          {activeDetail && (
            <div className="space-y-5 lg:col-span-7">
              <Card padding="lg">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="plum">{activeDetail.pathway.demandOutlook}</Badge>
                  {activeDetail.modeAligned && user && (
                    <Badge tone="teal">Aligned with {USER_MODE_LABELS[user.mode]}</Badge>
                  )}
                  <Badge tone="gold">Demo Pathway Model</Badge>
                </div>

                <h2 className="mt-3 text-2xl font-semibold text-charcoal-900">
                  {activeDetail.pathway.title}
                </h2>
                <p className="mt-2 text-sm text-charcoal-700">{activeDetail.pathway.description}</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-cream-300 bg-cream-100 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      Actual Eligibility Baseline
                    </p>
                    <p className="mt-1 text-sm font-semibold text-charcoal-900">
                      Entry: {QUALIFICATION_LABELS[activeDetail.pathway.entryQualification]}
                    </p>
                    <p className="mt-1 text-xs text-charcoal-600">
                      {activeDetail.meetsQualification
                        ? `Your qualification (${QUALIFICATION_LABELS[user?.highestQualification || 'graduate']}) meets the entry requirement.`
                        : 'You may need an intermediate diploma/degree or RPL certification first.'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-cream-300 bg-cream-100 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                        Recommendation Relevance
                      </p>
                      <span className="text-sm font-bold text-charcoal-900 tabular-nums">
                        {activeDetail.relevanceScore}%
                      </span>
                    </div>
                    <ProgressBar value={activeDetail.relevanceScore} tone="gold" className="my-2" />
                    <p className="text-xs text-charcoal-600">
                      Reflects overlap between your skills, mode, and target sector.
                    </p>
                  </div>
                </div>
              </Card>

              {/* Skill-Gap Analysis */}
              <Card padding="lg">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-plum-800" />
                  <h3 className="text-lg font-semibold text-charcoal-900">Skill-Gap Analysis</h3>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                      Skills You Already Have ({activeDetail.matchedSkills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeDetail.matchedSkills.length > 0 ? (
                        activeDetail.matchedSkills.map((sk) => (
                          <Badge key={sk} tone="teal">
                            <CheckCircle2 className="h-3 w-3" />
                            {sk}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-xs text-charcoal-500">
                          No core pathway skills matched in your profile yet.
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                      Priority Skills to Build ({activeDetail.missingSkills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeDetail.missingSkills.length > 0 ? (
                        activeDetail.missingSkills.map((sk) => (
                          <Badge key={sk} tone="orange">
                            {sk}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-xs text-teal-800">All core pathway skills covered!</p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Progression Stages & Next Steps */}
              <Card padding="lg">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-plum-800" />
                  <h3 className="text-lg font-semibold text-charcoal-900">
                    Career Pathway Stages
                  </h3>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {activeDetail.pathway.stages.map((st) => (
                    <div
                      key={st.stage}
                      className="rounded-xl border border-cream-300 bg-cream-100 p-3.5"
                    >
                      <p className="text-xs font-semibold text-plum-800">{st.duration}</p>
                      <p className="mt-1 text-sm font-semibold text-charcoal-900">{st.stage}</p>
                      <p className="mt-1.5 text-xs text-charcoal-600">{st.focus}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 border-t border-cream-200 pt-4">
                  <h4 className="text-sm font-semibold text-charcoal-900">Suggested Next Steps</h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-charcoal-700">
                    {activeDetail.pathway.nextSteps.map((stepText) => (
                      <li key={stepText} className="flex items-start gap-2">
                        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link to="/app/learning">
                      <Button variant="primary" size="sm">
                        Explore Skill Courses
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to="/app/opportunities">
                      <Button variant="outline" size="sm">
                        View Related Roles
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
