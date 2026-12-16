import { ArrowRight, Bot, ClipboardCheck, Sparkles, Upload, type LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { GoogleLoginButton } from "@/features/authentication/components/GoogleLoginButton"

// The steps shown under "How Finzi works", in the order the user goes through them.
const STEPS: { title: string; icon: LucideIcon }[] = [
  { title: "Upload Receipt", icon: Upload },
  { title: "AI Processing", icon: Sparkles },
  { title: "Review and Edit", icon: ClipboardCheck },
  { title: "Ask AI Agent", icon: Bot },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/logo-mark.svg" alt="" aria-hidden className="size-10" />
      <span className="text-2xl font-extrabold tracking-tight">Finzi</span>
    </div>
  )
}

// The left side: what the app does and how it works.
function Hero() {
  return (
    <section className="flex flex-col gap-10">
      <div className="space-y-4">
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance text-emerald-950 lg:text-5xl">
          Transform receipt photos into financial insights
        </h1>
        <p className="max-w-xl text-base text-muted-foreground lg:text-lg">
          Snap a photo of a receipt. Finzi reads it, you check it, and you can ask your AI agent
          where your money goes.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold tracking-wide text-emerald-900 uppercase">
          How Finzi works
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2 xl:flex xl:items-stretch xl:gap-2">
          {STEPS.map(({ title, icon: Icon }, index) => (
            <li key={title} className="flex items-center gap-2 xl:flex-1">
              <div className="flex w-full items-center gap-3 rounded-xl bg-white/70 p-3 shadow-sm ring-1 ring-emerald-900/5 backdrop-blur-sm">
                <span className="flex size-10 flex-none items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm leading-tight font-semibold">
                  <span className="block text-xs font-medium text-muted-foreground">
                    Step {index + 1}
                  </span>
                  {title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <ArrowRight
                  className="hidden size-4 flex-none text-emerald-700/60 xl:block"
                  aria-hidden
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// The sign-in page. It is shown without the app's menu and top bar, because there is no
// signed-in user yet.
export function LoginPage() {
  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-[#f7f9fd] to-sky-100 px-4 py-10 lg:px-12">
      {/* Decoration only: soft colour blobs and a faint dot grid behind the content */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-emerald-300/40 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-sky-300/40 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-200/40 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle,#04785726_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        {/* On small screens the sign-in card comes first, so it is visible without scrolling */}
        <div className="order-2 lg:order-1">
          <Hero />
        </div>

        <Card className="order-1 w-full max-w-sm justify-self-center bg-white/80 p-3 shadow-xl ring-1 ring-emerald-900/5 backdrop-blur-md lg:order-2">
          <CardContent className="flex flex-col items-center gap-6 px-3 py-6 text-center">
            <Logo />

            <div className="space-y-1.5">
              <h2 className="text-xl font-bold tracking-tight">Welcome to Finzi</h2>
              <p className="text-sm text-muted-foreground">
                Sign in to add receipts and see where your money goes.
              </p>
            </div>

            <GoogleLoginButton className="h-10 w-full gap-3 text-sm font-semibold" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
