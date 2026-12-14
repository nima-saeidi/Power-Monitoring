import { ToastProvider as HeroUiToastProvider, addToast } from "@heroui/toast"
import type { IToastProps } from "./interface"

const ToastProvider = () => {
  return <HeroUiToastProvider placement='top-left' />
}

const AddToast = ({ title, color, description, endContent, timeout }: IToastProps) => {
  return addToast({ title, color, description, endContent, timeout })
}

export { ToastProvider, AddToast }
