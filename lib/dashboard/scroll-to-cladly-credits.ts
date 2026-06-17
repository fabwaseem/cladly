import { CLADLY_CREDITS_SECTION_ID } from "@/lib/dashboard/nav";

export function scrollToCladlyCreditsSection(
  behavior: ScrollBehavior = "smooth",
) {
  document.getElementById(CLADLY_CREDITS_SECTION_ID)?.scrollIntoView({
    behavior,
    block: "start",
  });
}
