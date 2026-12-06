import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Layers,
  Play,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "~/components/ui/card"
import { Field, FieldLabel, FieldGroup } from "~/components/ui/field"
import { Slider } from "~/components/ui/slider"
import { cn } from "~/lib/utils"
import { useAuth } from "~/contexts/auth-provider"
import { getResume, getUserProfile } from "~/lib/api/users"
import { getProfileSkillOptions } from "~/lib/profile-skill-options"
import type { ResumeInfo } from "~/lib/profile-types"

type InterviewType = "topic" | "resume"

export default function ConfigureInterviewPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [interviewType, setInterviewType] = useState<InterviewType>("topic")
  const [interviewFocus, setInterviewFocus] = useState("")
  const [technology, setTechnology] = useState("")
  const [difficulty, setDifficulty] = useState("Mid-Level")
  const [numberOfQuestions, setNumberOfQuestions] = useState(5)
  const [resumeNumberOfQuestions, setResumeNumberOfQuestions] = useState(6)
  const [interviewFocusOptions, setInterviewFocusOptions] = useState<string[]>([])
  const [technologyOptions, setTechnologyOptions] = useState<string[]>([])
  const [resume, setResume] = useState<ResumeInfo | null>(null)
  const [loadingOptions, setLoadingOptions] = useState(true)

  useEffect(() => {
    async function loadProfileFocusAreas() {
      if (!user) {
        setInterviewFocusOptions([])
        setTechnologyOptions([])
        setResume(null)
        setLoadingOptions(false)
        return
      }

      try {
        const [profileResult, resumeResult] = await Promise.allSettled([
          getUserProfile(),
          getResume(),
        ])

        if (profileResult.status === "fulfilled") {
          const profile = profileResult.value
          const { interviewFocusOptions, technologyOptions } =
            getProfileSkillOptions(profile)

          setInterviewFocusOptions(interviewFocusOptions)
          setTechnologyOptions(technologyOptions)
          setInterviewFocus((current) =>
            current && interviewFocusOptions.includes(current)
              ? current
              : (interviewFocusOptions[0] ?? "")
          )
          setTechnology((current) =>
            current && technologyOptions.includes(current)
              ? current
              : (technologyOptions[0] ?? "")
          )

          if (
            resumeResult.status === "fulfilled" &&
            resumeResult.value?.resume
          ) {
            setResume(resumeResult.value.resume)
          } else if (profile.resume?.status === "uploaded") {
            setResume(profile.resume)
          } else {
            setResume(null)
          }
        } else {
          console.error(
            "Failed to load profile configuration options:",
            profileResult.reason
          )
          setInterviewFocusOptions([])
          setTechnologyOptions([])
          setInterviewFocus("")
          setTechnology("")
          setResume(
            resumeResult.status === "fulfilled" && resumeResult.value?.resume
              ? resumeResult.value.resume
              : null
          )
        }
      } catch (error) {
        console.error("Failed to load profile configuration options:", error)
        setInterviewFocusOptions([])
        setTechnologyOptions([])
        setInterviewFocus("")
        setTechnology("")
        setResume(null)
      } finally {
        setLoadingOptions(false)
      }
    }

    void loadProfileFocusAreas()
  }, [user])

  const hasInterviewFocusOptions = interviewFocusOptions.length > 0
  const hasTechnologyOptions = technologyOptions.length > 0
  const hasResume = resume?.status === "uploaded"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (interviewType === "resume") {
      if (!hasResume) {
        return
      }
      navigate("/interview", {
        state: {
          interviewType: "resume",
          numberOfQuestions: resumeNumberOfQuestions,
        },
      })
      return
    }
    // Navigate to the live interview and pass configuration via router state
    navigate("/interview", {
      state: {
        interviewType: "topic",
        interviewFocus,
        technology,
        difficulty,
        numberOfQuestions,
      },
    })
  }

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Configure Interview</CardTitle>
          <CardDescription>
            Customize your AI interview session. Tailor the interview focus,
            technology, and difficulty to match your goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="configure-interview-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <FieldGroup>
              <Field>
                <FieldLabel id="interview-type-label">Interview Type</FieldLabel>
                <div
                  role="radiogroup"
                  aria-labelledby="interview-type-label"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
                      interviewType === "topic"
                        ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                        : "border-border bg-input/30 hover:bg-input/50"
                    )}
                  >
                    <input
                      type="radio"
                      name="interviewType"
                      value="topic"
                      checked={interviewType === "topic"}
                      onChange={() => setInterviewType("topic")}
                      className="sr-only"
                    />
                    <div
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                        interviewType === "topic"
                          ? "border-primary"
                          : "border-muted-foreground/50"
                      )}
                    >
                      {interviewType === "topic" && (
                        <div className="size-2 rounded-full bg-primary" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Layers className="size-4 text-primary" />
                        <span>Topic-Based Interview</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Practice interviews based on a selected topic.
                      </p>
                    </div>
                  </label>

                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
                      interviewType === "resume"
                        ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                        : "border-border bg-input/30 hover:bg-input/50"
                    )}
                  >
                    <input
                      type="radio"
                      name="interviewType"
                      value="resume"
                      checked={interviewType === "resume"}
                      onChange={() => setInterviewType("resume")}
                      className="sr-only"
                    />
                    <div
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                        interviewType === "resume"
                          ? "border-primary"
                          : "border-muted-foreground/50"
                      )}
                    >
                      {interviewType === "resume" && (
                        <div className="size-2 rounded-full bg-primary" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <FileText className="size-4 text-primary" />
                        <span>Resume-Based Interview</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Practice interviews based on the resume uploaded to the
                        user&apos;s profile.
                      </p>
                    </div>
                  </label>
                </div>
              </Field>

              {interviewType === "topic" ? (
                <>
                  <Field>
                    <FieldLabel htmlFor="interviewFocus">
                      Interview Focus
                    </FieldLabel>
                    {loadingOptions ? (
                      <p className="text-sm text-muted-foreground">
                        Loading your profile options…
                      </p>
                    ) : (
                      <>
                        {hasInterviewFocusOptions ? (
                          <select
                            id="interviewFocus"
                            value={interviewFocus}
                            onChange={(e) => setInterviewFocus(e.target.value)}
                            className="flex h-9 w-full min-w-0 rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-base transition-[color,box-shadow,background-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
                          >
                            {interviewFocusOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <>
                            <select
                              id="interviewFocus"
                              value=""
                              disabled
                              className="flex h-9 w-full min-w-0 rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-base text-muted-foreground transition-[color,box-shadow,background-color] outline-none md:text-sm"
                            >
                              <option value="">
                                Select an interview focus after adding profile
                                skills
                              </option>
                            </select>
                            <p className="mt-2 text-sm text-muted-foreground">
                              Add skills to your profile to configure interview
                              focus.
                            </p>
                          </>
                        )}
                      </>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="technology">Technology</FieldLabel>
                    {loadingOptions ? (
                      <p className="text-sm text-muted-foreground">
                        Loading your profile options…
                      </p>
                    ) : (
                      <>
                        {hasTechnologyOptions ? (
                          <select
                            id="technology"
                            value={technology}
                            onChange={(e) => setTechnology(e.target.value)}
                            className="flex h-9 w-full min-w-0 rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-base transition-[color,box-shadow,background-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
                          >
                            {technologyOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <>
                            <select
                              id="technology"
                              value=""
                              disabled
                              className="flex h-9 w-full min-w-0 rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-base text-muted-foreground transition-[color,box-shadow,background-color] outline-none md:text-sm"
                            >
                              <option value="">
                                Select a technology after adding profile tools
                              </option>
                            </select>
                            <p className="mt-2 text-sm text-muted-foreground">
                              Add tools to your profile to configure interview
                              technology.
                            </p>
                          </>
                        )}
                      </>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="difficulty">Difficulty</FieldLabel>
                    <select
                      id="difficulty"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="flex h-9 w-full min-w-0 rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-base transition-[color,box-shadow,background-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
                    >
                      <option value="Junior">Junior</option>
                      <option value="Mid-Level">Mid-Level</option>
                      <option value="Senior">Senior</option>
                      <option value="Lead/Staff">Lead / Staff</option>
                    </select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="numberOfQuestions">
                      Number of questions
                    </FieldLabel>
                    <div className="space-y-3">
                      <Slider
                        id="numberOfQuestions"
                        min={2}
                        max={10}
                        step={1}
                        value={[numberOfQuestions]}
                        onValueChange={(value) => {
                          setNumberOfQuestions(value[0] ?? 5)
                        }}
                        className="py-2"
                      />
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>2</span>
                        <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-foreground">
                          {numberOfQuestions} questions
                        </span>
                        <span>10</span>
                      </div>
                    </div>
                  </Field>
                </>
              ) : (
                <>
                  <Field>
                    <FieldLabel>Profile Resume</FieldLabel>
                    {loadingOptions ? (
                      <p className="text-sm text-muted-foreground">
                        Checking your profile resume…
                      </p>
                    ) : hasResume ? (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-sm font-medium text-foreground">
                            Uploaded resume available
                          </p>
                          {resume?.fileName && (
                            <p className="truncate text-sm text-muted-foreground">
                              {resume.fileName}
                            </p>
                          )}
                          {resume?.uploadedAt && (
                            <p className="text-xs text-muted-foreground">
                              Uploaded on {resume.uploadedAt}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-foreground">
                              No resume uploaded
                            </p>
                            <p className="text-xs text-muted-foreground">
                              You need to upload a resume in your profile before
                              starting a resume-based interview.
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="shrink-0"
                          onClick={() => navigate("/profile")}
                        >
                          Go to Profile
                        </Button>
                      </div>
                    )}
                  </Field>
                  {hasResume && !loadingOptions && (
                    <Field>
                      <FieldLabel htmlFor="resumeNumberOfQuestions">
                        Number of questions
                      </FieldLabel>
                      <div className="space-y-3">
                        <Slider
                          id="resumeNumberOfQuestions"
                          min={2}
                          max={10}
                          step={1}
                          value={[resumeNumberOfQuestions]}
                          onValueChange={(value) => {
                            setResumeNumberOfQuestions(value[0] ?? 6)
                          }}
                          className="py-2"
                        />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>2</span>
                          <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-foreground">
                            {resumeNumberOfQuestions} questions
                          </span>
                          <span>10</span>
                        </div>
                      </div>
                    </Field>
                  )}
                </>
              )}
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="configure-interview-form"
            className="gap-1.5"
            disabled={
              interviewType === "resume" && (loadingOptions || !hasResume)
            }
          >
            <Play className="size-4" />
            Start now
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
