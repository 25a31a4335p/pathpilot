import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { FormField } from '@/components/forms/FormField';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { COMMON_SKILLS, INDIA_SECTORS, INDIA_STATES_DISTRICTS, USER_MODE_LIST } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  onboardingProfileSchema,
  type OnboardingProfileFormValues,
} from '@/schemas/profileSchemas';
import type { UserMode } from '@/types';
import { QUALIFICATION_LABELS } from '@/utils/format';

export function OnboardingPage() {
  useDocumentTitle('Onboarding & Mode Setup');
  const { user, updateProfile, pushToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMode, setSelectedMode] = useState<UserMode>(user?.mode || 'job_seeker');
  const [selectedSectors, setSelectedSectors] = useState<string[]>(
    user?.preferredSectors?.length ? user.preferredSectors : ['Manufacturing & Engineering'],
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(user?.skills || []);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingProfileFormValues>({
    resolver: zodResolver(onboardingProfileSchema),
    defaultValues: {
      highestQualification: user?.highestQualification || 'graduate',
      yearsOfExperience: user?.yearsOfExperience ?? 0,
      state: user?.state || 'Maharashtra',
      district: user?.district || 'Pune',
      city: user?.city || 'Pune',
      headline: user?.headline || 'Exploring verified opportunities across India',
    },
  });

  const currentState = watch('state');
  const districtSuggestions = INDIA_STATES_DISTRICTS[currentState] || ['District HQ'];

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const onComplete = async (values: OnboardingProfileFormValues) => {
    await updateProfile({
      mode: selectedMode,
      highestQualification: values.highestQualification,
      yearsOfExperience: values.yearsOfExperience,
      state: values.state,
      district: values.district,
      city: values.city,
      headline: values.headline,
      preferredSectors: selectedSectors,
      skills: selectedSkills,
      preferredLocations: [values.state],
      onboardingCompleted: true,
    });
    pushToast('Onboarding saved! Your personalized workspace is ready.', 'success');
    navigate('/app/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandLogo to="/" />
          <Badge tone="plum">Step {step} of 2 · Mode & Profile Setup</Badge>
        </div>

        {step === 1 ? (
          <Card padding="lg">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Personalization Mode (Not an Admin Permission)
              </p>
              <h1 className="mt-1 text-3xl font-semibold text-charcoal-900">
                How will you primarily use PathPilot?
              </h1>
              <p className="mt-1.5 text-sm text-charcoal-600">
                Your selection tailors your dashboard, recommendations, and quick actions. You can
                switch modes anytime from the sidebar or Settings.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {USER_MODE_LIST.map((mode) => {
                const active = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setSelectedMode(mode.id)}
                    className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-plum-800 bg-plum-100/70 ring-2 ring-plum-800/20'
                        : 'border-cream-300 bg-cream-50 hover:border-plum-700/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold text-charcoal-900">{mode.label}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-plum-800" />}
                    </div>
                    <span className="mt-0.5 text-xs font-medium text-teal-700">{mode.tagline}</span>
                    <span className="mt-2 text-xs leading-relaxed text-charcoal-600">
                      {mode.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                Continue to Profile Baseline
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ) : (
          <Card padding="lg">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-3xl font-semibold text-charcoal-900">
                  Set your eligibility baseline
                </h1>
                <p className="mt-1 text-sm text-charcoal-600">
                  Used to separate hard eligibility checks from skill-relevance scores.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                Change Mode
              </Button>
            </div>

            <form onSubmit={handleSubmit(onComplete)} className="space-y-5" noValidate>
              <FormField
                label="Professional headline or goal"
                htmlFor="ob-headline"
                error={errors.headline?.message}
                required
              >
                <Input id="ob-headline" {...register('headline')} />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Highest qualification"
                  htmlFor="ob-qual"
                  error={errors.highestQualification?.message}
                  required
                >
                  <Select id="ob-qual" {...register('highestQualification')}>
                    {Object.entries(QUALIFICATION_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  label="Years of experience"
                  htmlFor="ob-exp"
                  error={errors.yearsOfExperience?.message}
                  required
                >
                  <Input id="ob-exp" type="number" min={0} max={50} {...register('yearsOfExperience')} />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="State / UT" htmlFor="ob-state" error={errors.state?.message} required>
                  <Select id="ob-state" {...register('state')}>
                    {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  label="District"
                  htmlFor="ob-district"
                  error={errors.district?.message}
                  required
                >
                  <Input id="ob-district" list="ob-district-list" {...register('district')} />
                  <datalist id="ob-district-list">
                    {districtSuggestions.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </FormField>

                <FormField label="City / Town" htmlFor="ob-city" error={errors.city?.message} required>
                  <Input id="ob-city" {...register('city')} />
                </FormField>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-charcoal-900">Preferred sectors</p>
                <div className="flex flex-wrap gap-2">
                  {INDIA_SECTORS.map((sector) => {
                    const active = selectedSectors.includes(sector);
                    return (
                      <button
                        key={sector}
                        type="button"
                        onClick={() => toggleItem(selectedSectors, sector, setSelectedSectors)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-teal-700 bg-teal-100 text-teal-800'
                            : 'border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
                        }`}
                      >
                        {sector}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-charcoal-900">Current skills</p>
                <div className="flex flex-wrap gap-2">
                  {COMMON_SKILLS.slice(0, 12).map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleItem(selectedSkills, skill, setSelectedSkills)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-plum-800 bg-plum-100 text-plum-800'
                            : 'border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
                  Launch My Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
