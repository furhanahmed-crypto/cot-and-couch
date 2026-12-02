import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

const { originalLogo: LOGO } = BRAND;
/** Shrinks with window height on large screens so the form always fits one screen. */
const IMAGE_CLASS = "h-28 w-auto sm:h-32 lg:h-[clamp(3.5rem,10svh,7rem)]";

/** The client's original logo above the sign-in form: brown in light mode, light tone in dark mode. */
export function AuthLogo() {
  return (
    <Link href={ROUTES.home} aria-label={`${BRAND.name} home`} className="mx-auto mb-8 block w-fit rounded-lg lg:mb-[clamp(1rem,3svh,2rem)]">
      <Image src={LOGO.light} alt={BRAND.name} width={LOGO.width} height={LOGO.height} priority className={`${IMAGE_CLASS} dark:hidden`} />
      <Image src={LOGO.dark} alt={BRAND.name} width={LOGO.width} height={LOGO.height} priority className={`${IMAGE_CLASS} hidden dark:block`} />
    </Link>
  );
}
