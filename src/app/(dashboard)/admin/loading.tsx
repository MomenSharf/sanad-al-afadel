import { AppLoader } from "@/components/shared/app-loader"

export default function Loading() {
  return (
    <div className="bg-background flex py-8 items-center justify-center">
      <AppLoader />
    </div>
  )
}