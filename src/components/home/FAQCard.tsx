import { HelpMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { SectionNavRow } from "@/components/ui/SectionNavRow";

export const FAQCard = () => (
  <SectionNavRow
    href="/faq"
    icon={<HelpMiniIcon className="h-9 w-9" />}
    title="Ada pertanyaan?"
    description="Lihat FAQ atau hubungi tim support"
  />
);
