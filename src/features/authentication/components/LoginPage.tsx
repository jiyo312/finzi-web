import { Card, CardContent } from "@/components/ui/card"
import { GoogleLoginButton } from "@/features/authentication/components/GoogleLoginButton"

// The sign-in page. It is shown without the app's menu and top bar, because there is no
// signed-in user yet.
export function LoginPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[#f7f9fd] px-4 py-10">
      <Card className="w-full max-w-sm p-3">
        <CardContent className="flex flex-col items-center gap-6 px-3 py-6 text-center">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#27bd91] to-[#087bba] text-xl font-black text-white"
            >
              F
            </span>
            <span className="text-2xl font-extrabold tracking-tight">Finzi</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight">Welcome to Finzi</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to add receipts and see where your money goes.
            </p>
          </div>

          <GoogleLoginButton className="h-10 w-full gap-3 text-sm font-semibold" />
        </CardContent>
      </Card>
    </div>
  )
}
