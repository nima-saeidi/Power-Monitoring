import { HeroUIProvider as ReactHeroUiProvider } from "@heroui/system"
import { I18nProvider } from "@react-aria/i18n"

const HeroUiProvider = ({
  children,
}: Readonly<{
  children: React.ReactNode
}>) => {
  return (
    <I18nProvider locale='fa-IR'>
      <ReactHeroUiProvider locale='fa-IR'>{children}</ReactHeroUiProvider>
    </I18nProvider>
  )
}

export { HeroUiProvider }
