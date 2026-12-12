import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Plus, Trash2, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { API_CONFIG } from '@/api/client';
import { useApp } from '@/app/AppProviders';
import { PageHeader } from '@/components/common/PageHeader';
import { FormField } from '@/components/forms/FormField';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { COMMON_SKILLS, INDIA_SECTORS, INDIA_STATES_DISTRICTS } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { profileBasicSchema, type ProfileBasicFormValues } from '@/schemas/profileSchemas';
import { profileService } from '@/services/profileService';
import type { CertificationEntry, EducationEntry, ExperienceEntry, QualificationLevel } from '@/types';
import { calculateProfileCompletion, QUALIFICATION_LABELS } from '@/utils/format';

export function ProfilePage() {
  useDocumentTitle('Profile & Resume');
  const { user, updateProfile, pushToast } = useApp();

  const [newSkill, setNewSkill] = useState('');
  const [eduCourse, setEduCourse] = useState('');
  const [eduInst, setEduInst] = useState('');
  const [eduYear, setEduYear] = useState('2024');
  const [expTitle, setExpTitle] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expYears, setExpYears] = useState('2024 – Present');
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileBasicFormValues>({
    resolver: zodResolver(profileBasicSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      headline: user?.headline || '',
      phone: user?.phone || '',
      highestQualification: user?.highestQualification || 'graduate',
      yearsOfExperience: user?.yearsOfExperience ?? 0,
      careerBreakYears: user?.careerBreakYears ?? 0,
      state: user?.state || 'Maharashtra',
      district: user?.district || 'Pune',
      city: user?.city || 'Pune',
      resumeSummary: user?.resumeSummary || '',
    },
  });

  if (!user) return null;

  const currentState = watch('state');
  const districtSuggestions = INDIA_STATES_DISTRICTS[currentState] || ['District HQ'];
  const completionPct = calculateProfileCompletion(user);

  const onSaveBasics = async (values: ProfileBasicFormValues) => {
    await updateProfile({
      fullName: values.fullName,
      headline: values.headline,
      phone: values.phone || undefined,
      highestQualification: values.highestQualification,
      yearsOfExperience: values.yearsOfExperience,
      careerBreakYears: values.careerBreakYears,
      state: values.state,
      district: values.district,
      city: values.city,
      resumeSummary: values.resumeSummary,
    });
    pushToast('Profile details saved.', 'success');
  };

  const toggleSector = async (sector: string) => {
    const next = user.preferredSectors.includes(sector)
      ? user.preferredSectors.filter((s) => s !== sector)
      : [...user.preferredSectors, sector];
    await updateProfile({ preferredSectors: next });
  };

  const togglePreferredLocation = async (stateName: string) => {
    const next = user.preferredLocations.includes(stateName)
      ? user.preferredLocations.filter((s) => s !== stateName)
      : [...user.preferredLocations, stateName];
    await updateProfile({ preferredLocations: next });
  };

  const addSkill = async (skillLabel: string) => {
    const cleaned = skillLabel.trim();
    if (!cleaned || user.skills.includes(cleaned)) return;
    await updateProfile({ skills: [...user.skills, cleaned] });
    setNewSkill('');
    pushToast(`Added skill: ${cleaned}`, 'success');
  };

  const removeSkill = async (skillLabel: string) => {
    await updateProfile({ skills: user.skills.filter((s) => s !== skillLabel) });
  };

  const handleAddEducation = async () => {
    if (!eduCourse.trim() || !eduInst.trim()) return;
    const entry: EducationEntry = {
      id: `edu-${Date.now()}`,
      level: user.highestQualification as QualificationLevel,
      degreeOrCourse: eduCourse.trim(),
      institution: eduInst.trim(),
      fieldOfStudy: 'General',
      completionYear: eduYear.trim() || '2024',
    };
    await updateProfile({ education: [...user.education, entry] });
    setEduCourse('');
    setEduInst('');
    pushToast('Education record added.', 'success');
  };

  const handleAddExperience = async () => {
    if (!expTitle.trim() || !expOrg.trim()) return;
    const entry: ExperienceEntry = {
      id: `exp-${Date.now()}`,
      title: expTitle.trim(),
      organization: expOrg.trim(),
      sector: user.preferredSectors[0] || 'Operations',
      startYear: expYears,
      endYear: '',
      isCurrent: expYears.toLowerCase().includes('present'),
      summary: 'Added via PathPilot Profile Editor',
    };
    await updateProfile({ experience: [...user.experience, entry] });
    setExpTitle('');
    setExpOrg('');
    pushToast('Experience entry added.', 'success');
  };

  const handleAddCert = async () => {
    if (!certName.trim() || !certIssuer.trim()) return;
    const entry: CertificationEntry = {
      id: `cert-${Date.now()}`,
      name: certName.trim(),
      issuer: certIssuer.trim(),
      credentialYear: '2026',
      status: 'completed',
    };
    await updateProfile({ certifications: [...user.certifications, entry] });
    setCertName('');
    setCertIssuer('');
    pushToast('Certification added.', 'success');
  };

  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const uploaded = await profileService.uploadResume(user.id, file);
      await updateProfile({
        resumeFileName: uploaded.fileName,
        resumeUpdatedAt: uploaded.uploadedAt,
      });
      pushToast(`Resume uploaded: ${uploaded.fileName}`, 'success');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Unable to upload resume file.',
        'error',
      );
    }
  };

  const handleResumeDelete = async () => {
    await profileService.deleteResume(user.id);
    await updateProfile({ resumeFileName: undefined, resumeUpdatedAt: undefined });
    pushToast('Resume removed.', 'info');
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Career Identity & Preferences"
        title="Profile & Resume"
        description="Keep your qualifications, skills, sector preferences, and resume summary up to date. PathPilot avoids collecting sensitive government ID numbers."
      />

      <Card padding="md" className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-charcoal-900">
            Profile Completion: {completionPct}%
          </span>
          <span className="text-xs text-charcoal-600">Last updated: {user.updatedAt}</span>
        </div>
        <ProgressBar value={completionPct} tone="teal" className="mt-2" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Basic Form + Education + Experience */}
        <div className="space-y-6 lg:col-span-7">
          <Card padding="lg">
            <h2 className="mb-4 text-lg font-semibold text-charcoal-900">
              Personal & Location Baseline
            </h2>
            <form onSubmit={handleSubmit(onSaveBasics)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full name" htmlFor="pf-name" error={errors.fullName?.message} required>
                  <Input id="pf-name" {...register('fullName')} />
                </FormField>
                <FormField label="Mobile number (optional)" htmlFor="pf-phone" error={errors.phone?.message}>
                  <Input id="pf-phone" placeholder="10-digit Indian mobile" {...register('phone')} />
                </FormField>
              </div>

              <FormField label="Professional headline" htmlFor="pf-head" error={errors.headline?.message} required>
                <Input id="pf-head" {...register('headline')} />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField
                  label="Highest qualification"
                  htmlFor="pf-qual"
                  error={errors.highestQualification?.message}
                  required
                >
                  <Select id="pf-qual" {...register('highestQualification')}>
                    {Object.entries(QUALIFICATION_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField
                  label="Experience (years)"
                  htmlFor="pf-exp"
                  error={errors.yearsOfExperience?.message}
                  required
                >
                  <Input id="pf-exp" type="number" min={0} max={50} {...register('yearsOfExperience')} />
                </FormField>
                <FormField
                  label="Career break (yrs)"
                  htmlFor="pf-break"
                  error={errors.careerBreakYears?.message}
                >
                  <Input id="pf-break" type="number" min={0} max={30} {...register('careerBreakYears')} />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="State / UT" htmlFor="pf-state" error={errors.state?.message} required>
                  <Select id="pf-state" {...register('state')}>
                    {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="District" htmlFor="pf-dist" error={errors.district?.message} required>
                  <Input id="pf-dist" list="pf-dist-list" {...register('district')} />
                  <datalist id="pf-dist-list">
                    {districtSuggestions.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </FormField>
                <FormField label="City / Town" htmlFor="pf-city" error={errors.city?.message} required>
                  <Input id="pf-city" {...register('city')} />
                </FormField>
              </div>

              <FormField label="Resume summary" htmlFor="pf-sum" error={errors.resumeSummary?.message}>
                <Textarea id="pf-sum" rows={3} {...register('resumeSummary')} />
              </FormField>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" isLoading={isSubmitting}>
                  Save Personal Baseline
                </Button>
              </div>
            </form>
          </Card>

          {/* Education */}
          <Card padding="lg" className="space-y-4">
            <h2 className="text-lg font-semibold text-charcoal-900">Education</h2>
            <ul className="space-y-2">
              {user.education.map((edu) => (
                <li
                  key={edu.id}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">{edu.degreeOrCourse}</p>
                    <p className="text-xs text-charcoal-600">
                      {edu.institution} · {edu.completionYear}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Delete education entry"
                    onClick={() =>
                      void updateProfile({
                        education: user.education.filter((e) => e.id !== edu.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-orange-700" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <Input
                placeholder="Degree / Diploma / ITI"
                value={eduCourse}
                onChange={(e) => setEduCourse(e.target.value)}
              />
              <Input
                placeholder="Institution / Board"
                value={eduInst}
                onChange={(e) => setEduInst(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="Year"
                  value={eduYear}
                  onChange={(e) => setEduYear(e.target.value)}
                />
                <Button type="button" variant="secondary" size="md" onClick={() => void handleAddEducation()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Experience */}
          <Card padding="lg" className="space-y-4">
            <h2 className="text-lg font-semibold text-charcoal-900">Experience & Apprenticeships</h2>
            <ul className="space-y-2">
              {user.experience.map((exp) => (
                <li
                  key={exp.id}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">{exp.title}</p>
                    <p className="text-xs text-charcoal-600">
                      {exp.organization} · {exp.startYear}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Delete experience entry"
                    onClick={() =>
                      void updateProfile({
                        experience: user.experience.filter((e) => e.id !== exp.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-orange-700" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <Input
                placeholder="Role / Trade Title"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
              />
              <Input
                placeholder="Organization"
                value={expOrg}
                onChange={(e) => setExpOrg(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="Years (e.g. 2023-2025)"
                  value={expYears}
                  onChange={(e) => setExpYears(e.target.value)}
                />
                <Button type="button" variant="secondary" size="md" onClick={() => void handleAddExperience()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Resume, Skills, Certifications, Preferences */}
        <div className="space-y-6 lg:col-span-5">
          {/* Resume Management */}
          <Card padding="md" className="space-y-3">
            <h2 className="text-base font-semibold text-charcoal-900">Resume Management</h2>
            {user.resumeFileName ? (
              <div className="flex items-center justify-between rounded-xl border border-teal-700/25 bg-teal-100/50 p-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-teal-800" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-charcoal-900">{user.resumeFileName}</p>
                    <p className="text-charcoal-600">Attached: {user.resumeUpdatedAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {!API_CONFIG.useMock && (
                    <a
                      href={`${API_CONFIG.baseUrl.replace(/\/$/, '')}/resumes/current`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-plum-800 hover:bg-cream-200"
                    >
                      Download
                    </a>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => void handleResumeDelete()}>
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-charcoal-600">No resume attached yet (PDF/DOCX metadata).</p>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:bg-cream-200">
              <Upload className="h-4 w-4 text-plum-800" />
              <span>Attach / Replace Resume File</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                onChange={(e) => void handleResumeUpload(e.target.files?.[0])}
              />
            </label>
          </Card>

          {/* Skills */}
          <Card padding="md" className="space-y-3">
            <h2 className="text-base font-semibold text-charcoal-900">Skills</h2>
            <div className="flex flex-wrap gap-1.5">
              {user.skills.map((skill) => (
                <Badge key={skill} tone="plum">
                  {skill}
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() => void removeSkill(skill)}
                    className="ml-1 text-plum-900 hover:text-orange-700"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add skill..."
                list="common-skills-list"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
              />
              <datalist id="common-skills-list">
                {COMMON_SKILLS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              <Button type="button" variant="secondary" onClick={() => void addSkill(newSkill)}>
                Add
              </Button>
            </div>
          </Card>

          {/* Certifications */}
          <Card padding="md" className="space-y-3">
            <h2 className="text-base font-semibold text-charcoal-900">Certifications</h2>
            <ul className="space-y-2">
              {user.certifications.map((cert) => (
                <li
                  key={cert.id}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">{cert.name}</p>
                    <p className="text-charcoal-600">{cert.issuer}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      void updateProfile({
                        certifications: user.certifications.filter((c) => c.id !== cert.id),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-orange-700" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2">
              <Input
                placeholder="Certification name"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  placeholder="Issuing body"
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                />
                <Button type="button" variant="secondary" onClick={() => void handleAddCert()}>
                  Add
                </Button>
              </div>
            </div>
          </Card>

          {/* Preferred Sectors & Locations */}
          <Card padding="md" className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-charcoal-900">Preferred Sectors</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {INDIA_SECTORS.map((sec) => {
                  const active = user.preferredSectors.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => void toggleSector(sec)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        active
                          ? 'border-teal-700 bg-teal-100 text-teal-800'
                          : 'border-cream-300 bg-cream-50 text-charcoal-700'
                      }`}
                    >
                      {sec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-cream-200 pt-3">
              <h2 className="text-base font-semibold text-charcoal-900">Preferred States / UTs</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.keys(INDIA_STATES_DISTRICTS).map((st) => {
                  const active = user.preferredLocations.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void togglePreferredLocation(st)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        active
                          ? 'border-plum-800 bg-plum-100 text-plum-800'
                          : 'border-cream-300 bg-cream-50 text-charcoal-700'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
