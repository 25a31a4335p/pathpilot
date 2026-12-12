import { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { careerService } from '@/services/careerService';
import type { LearningCourse } from '@/types';

export function LearningHubPage() {
  useDocumentTitle('Learning & Skill Development');
  const { user, pushToast } = useApp();
  const [courses, setCourses] = useState<LearningCourse[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      careerService.listLearningCourses(),
      user ? careerService.getEnrolledCourseIds(user.id) : Promise.resolve([]),
    ])
      .then(([crs, enrolled]) => {
        if (active) {
          setCourses(crs);
          setEnrolledIds(enrolled);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const categories = useMemo(
    () => Array.from(new Set(courses.map((c) => c.skillCategory))),
    [courses],
  );

  const filtered = useMemo(
    () => courses.filter((c) => categoryFilter === 'all' || c.skillCategory === categoryFilter),
    [courses, categoryFilter],
  );

  const handleToggleEnroll = async (courseId: string) => {
    if (!user) return;
    const next = await careerService.toggleCourseEnrollment(user.id, courseId);
    setEnrolledIds(next);
    pushToast(
      next.includes(courseId) ? 'Added to your learning roadmap.' : 'Removed from learning roadmap.',
      'success',
    );
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Upskilling & Certification Roadmap (Demo)"
        title="Learning & Skill Development"
        description="Close skill gaps with practical workshops, cohort programs, and trackable certifications."
        actions={
          <Select
            aria-label="Filter courses by skill category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-56"
          >
            <option value="all">All Skill Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        }
      />

      {/* Certification & Roadmap Summary */}
      <div className="mb-6 grid gap-5 lg:grid-cols-12">
        <Card padding="md" className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-charcoal-900">
              Your Skill Development Roadmap
            </h2>
            <Badge tone="teal">{enrolledIds.length} active tracks</Badge>
          </div>
          <p className="mt-1 text-xs text-charcoal-600">
            Enroll in courses below to add them to your active learning plan alongside your profile
            certifications.
          </p>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span>Roadmap Completion Target</span>
              <span className="tabular-nums">
                {user?.certifications.filter((c) => c.status === 'completed').length || 0} completed
                certs
              </span>
            </div>
            <ProgressBar
              value={Math.min(100, (enrolledIds.length + (user?.certifications.length || 0)) * 25)}
              tone="plum"
            />
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-gold-700" />
            <h2 className="text-base font-semibold text-charcoal-900">Certification Tracker</h2>
          </div>
          {user?.certifications.length ? (
            <ul className="mt-3 space-y-2">
              {user.certifications.map((cert) => (
                <li
                  key={cert.id}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">{cert.name}</p>
                    <p className="text-charcoal-600">
                      {cert.issuer} · {cert.credentialYear}
                    </p>
                  </div>
                  <Badge tone={cert.status === 'completed' ? 'teal' : 'gold'}>
                    {cert.status === 'completed' ? 'Completed' : 'In Progress'}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-charcoal-600">
              No certifications logged yet. Add them in your Profile & Resume section.
            </p>
          )}
        </Card>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => {
            const enrolled = enrolledIds.includes(course.id);
            const recommendedForMode = user ? course.targetModes.includes(user.mode) : false;
            return (
              <Card key={course.id} padding="md" className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="plum">{course.skillCategory}</Badge>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={course.hostingType === 'PathPilot' ? 'neutral' : 'teal'}>
                        {course.hostingType === 'PathPilot' ? 'PathPilot Guide' : 'External Platform'}
                      </Badge>
                      <Badge tone={course.costType === 'Free / Public' ? 'teal' : 'gold'}>
                        {course.costType}
                      </Badge>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-charcoal-900">{course.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-charcoal-600">{course.provider}</p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-charcoal-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {course.durationLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      {course.format} · {course.level}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {course.skillsCovered.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-cream-300 bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-charcoal-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium text-teal-800">
                      {recommendedForMode ? 'Recommended for your mode' : course.sector}
                    </span>
                    {course.externalUrl && (
                      <a
                        href={course.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-plum-800 hover:underline"
                      >
                        Visit external course link
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <Button
                    variant={enrolled ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => void handleToggleEnroll(course.id)}
                  >
                    {enrolled ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                        In Roadmap
                      </>
                    ) : (
                      'Add to Roadmap'
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
