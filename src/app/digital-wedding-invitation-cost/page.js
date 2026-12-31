import TopicPage from "@/components/TopicPage";
import { topicMetadata } from "@/lib/seo";
import { topicContent } from "@/lib/topic-content";

export const metadata = topicMetadata("en", "cost", topicContent.en.cost);

export default function Page() {
  return <TopicPage topic="cost" />;
}
