import { AppLoader } from "@/components/shared/app-loader"

export default function Loading() {
  return (
    <div className="bg-background flex min-h-svh items-center justify-center">
      <AppLoader />
    </div>
  )
}