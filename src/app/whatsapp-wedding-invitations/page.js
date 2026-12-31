import TopicPage from "@/components/TopicPage";
import { topicMetadata } from "@/lib/seo";
import { topicContent } from "@/lib/topic-content";

export const metadata = topicMetadata("en", "whatsapp", topicContent.en.whatsapp);

export default function Page() {
  return <TopicPage topic="whatsapp" />;
}
