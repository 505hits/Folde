import TopicPage from "@/components/TopicPage";
import { topicMetadata } from "@/lib/seo";
import { topicContent } from "@/lib/topic-content";

export const metadata = topicMetadata("en", "landing", topicContent.en.landing);

export default function Page() {
  return <TopicPage topic="landing" />;
}
